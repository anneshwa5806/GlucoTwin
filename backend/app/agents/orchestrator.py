import time
import uuid
import json
from datetime import datetime
from typing import Dict, Any, List, Optional

from .data_quality import DataQualityAgent
from .digital_twin import DigitalTwinAgent
from .prediction import PredictionAgent
from .explanation import ExplanationAgent
from .clinical_summary import ClinicalSummaryAgent
from .multilingual_intake import MultilingualClinicalIntakeAgent
from ..schemas.agent import (
    OrchestratorResult,
    AgentAuditLog,
    MealEventInput,
    IntakeVerificationResult,
    ICMRDemographicProfile,
    MultilingualIntakePayload,
    MultilingualIntakeResult,
    IntakeConfirmationRequest,
    MultilingualSummaryResponse,
    CanonicalMealItem
)
from ..db.database import get_db_connection

class GlucoTwinOrchestrator:
    """
    GlucoTwin Orchestrator:
    Coordinates user meal intake verification, ICMR-INDIAB epidemiological stratification,
    sensor telemetry validation, digital twin synchronization, XGBoost prediction,
    SHAP explanation, clinician summary generation, and audit logging.
    """
    NAME = "GlucoTwinOrchestrator"

    def __init__(self):
        self.data_quality_agent = DataQualityAgent()
        self.digital_twin_agent = DigitalTwinAgent()
        self.prediction_agent = PredictionAgent()
        self.explanation_agent = ExplanationAgent()
        self.clinical_summary_agent = ClinicalSummaryAgent()
        self.multilingual_intake_agent = MultilingualClinicalIntakeAgent()

    def run_pipeline(
        self,
        patient_id: str,
        as_of_dt: datetime,
        meal_event: Optional[MealEventInput] = None,
        include_summary: bool = True,
        language: Optional[str] = None
    ) -> OrchestratorResult:
        event_id = str(uuid.uuid4())
        start_time_all = time.perf_counter()
        audit_trail: List[AgentAuditLog] = []
        as_of_iso = as_of_dt.isoformat()

        def log_step(agent_name: str, action: str, status: str, in_s: str, out_s: str, latency: float, details: Dict = None):
            record = AgentAuditLog(
                event_id=event_id,
                patient_id=patient_id,
                timestamp=datetime.now().isoformat(),
                agent_name=agent_name,
                action=action,
                status=status,
                input_summary=in_s,
                output_summary=out_s,
                details=details or {},
                latency_ms=round(latency * 1000, 2)
            )
            audit_trail.append(record)
            
            try:
                conn = get_db_connection()
                cursor = conn.cursor()
                cursor.execute("""
                    INSERT INTO agent_audit_logs (
                        event_id, patient_id, timestamp, agent_name, action, status,
                        input_summary, output_summary, details_json, latency_ms
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    event_id, patient_id, record.timestamp, agent_name, action, status,
                    in_s, out_s, json.dumps(details or {}), record.latency_ms
                ))
                conn.commit()
                conn.close()
            except Exception as e:
                print(f"Warning: Failed to persist agent audit log: {e}")

        # -------------------------------------------------------------
        # STEP 1: Patient Context & ICMR-INDIAB Stratification Ingestion
        # -------------------------------------------------------------
        patient_meta = self.digital_twin_agent.fetch_patient_meta(patient_id)
        cgm_df, hr_df, steps_df = self.digital_twin_agent.fetch_historical_sensor_data(patient_id, as_of_dt, window_minutes=70)
        
        cgm_records = cgm_df.to_dict(orient="records")
        hr_records = hr_df.to_dict(orient="records")
        steps_records = steps_df.to_dict(orient="records")

        # -------------------------------------------------------------
        # STEP 2: Intake & ICMR Verification Agent Check
        # -------------------------------------------------------------
        t0 = time.perf_counter()
        intake_result = self.data_quality_agent.validate_intake_event(
            patient_id=patient_id,
            patient_meta=patient_meta,
            meal_event=meal_event
        )
        t_intake = time.perf_counter() - t0

        if intake_result.meal_verified and meal_event:
            self.digital_twin_agent.record_patient_intake(
                patient_id=patient_id,
                meal_desc=meal_event.meal_description,
                carbs_grams=intake_result.estimated_carbs,
                minutes_ago=meal_event.minutes_ago,
                meal_type=meal_event.meal_type,
                postprandial_flux=intake_result.postprandial_flux
            )

        log_step(
            DataQualityAgent.NAME, "verify_intake_and_icmr",
            intake_result.status,
            f"Meal: '{meal_event.meal_description if meal_event else 'None'}', Stratum: {intake_result.icmr_profile.state} ({intake_result.icmr_profile.setting})",
            f"Carbs: {intake_result.estimated_carbs}g, Flux: +{intake_result.postprandial_flux} mg/dL, Prior: {intake_result.icmr_profile.icmr_prior_probability:.1%}",
            t_intake,
            {"icmr_profile": intake_result.icmr_profile.model_dump(), "flags": [f.model_dump() for f in intake_result.verification_flags]}
        )

        # -------------------------------------------------------------
        # STEP 3: Telemetry Data Quality Validation
        # -------------------------------------------------------------
        t0 = time.perf_counter()
        data_quality = self.data_quality_agent.validate(
            patient_id=patient_id,
            as_of_dt=as_of_dt,
            cgm_records=cgm_records,
            hr_records=hr_records,
            steps_records=steps_records,
            patient_meta=patient_meta
        )
        t_dq = time.perf_counter() - t0
        log_step(
            DataQualityAgent.NAME, "validate_telemetry",
            "passed" if data_quality.is_valid else "flagged",
            f"{len(cgm_records)} CGM, {len(hr_records)} HR readings",
            f"Valid: {data_quality.is_valid}, Freshness: {data_quality.sensor_freshness_minutes}m, Flags: {len(data_quality.flags)}",
            t_dq,
            {"flags": [f.model_dump() for f in data_quality.flags]}
        )

        # -------------------------------------------------------------
        # STEP 4: Digital Twin Agent (Features & Dynamic Flux)
        # -------------------------------------------------------------
        t0 = time.perf_counter()
        meal_event_dict = {
            "carbs_grams": intake_result.estimated_carbs,
            "minutes_ago": meal_event.minutes_ago if meal_event else 30
        } if intake_result.meal_verified else None

        feature_vec, feature_dict, _ = self.digital_twin_agent.compute_features(
            patient_id=patient_id,
            as_of_dt=as_of_dt,
            patient_meta=patient_meta,
            meal_event=meal_event_dict
        )
        t_twin = time.perf_counter() - t0

        if feature_vec is None:
            twin_state = self.digital_twin_agent.synchronize_twin_state(patient_id, as_of_dt, risk_score=None)
            empty_pred = {
                "patient_id": patient_id,
                "event": "glucose_above_180_mg_dl",
                "horizon_minutes": 120,
                "probability": None,
                "prediction_status": "insufficient_data",
                "as_of": as_of_iso,
                "model_version": None,
                "forecast_trajectory": []
            }
            empty_exp = self.explanation_agent.explain(
                patient_id=patient_id,
                as_of_iso=as_of_iso,
                probability=0.0,
                feature_vector=None,
                feature_dict={},
                model_artifact=None
            )
            total_lat = (time.perf_counter() - start_time_all) * 1000
            return OrchestratorResult(
                event_id=event_id,
                patient_id=patient_id,
                timestamp=as_of_iso,
                data_quality=data_quality,
                twin_state=twin_state,
                prediction=empty_pred,
                explanation=empty_exp,
                clinical_summary=None,
                intake_verification=intake_result,
                icmr_profile=intake_result.icmr_profile,
                audit_trail=audit_trail,
                total_latency_ms=round(total_lat, 2)
            )

        log_step(
            DigitalTwinAgent.NAME, "compute_features", "success",
            f"Telemetry in window [as_of - 65m, as_of] + ICMR Priors",
            f"Extracted {len(feature_dict)} features (latest glucose: {feature_dict.get('glucose_current', 'N/A')}, ICMR Prior: {feature_dict.get('icmr_prior_prevalence', 'N/A')})",
            t_twin,
            feature_dict
        )

        # -------------------------------------------------------------
        # STEP 5: Prediction Agent (XGBoost Classifier)
        # -------------------------------------------------------------
        t0 = time.perf_counter()
        prediction = self.prediction_agent.predict(
            patient_id=patient_id,
            as_of_dt=as_of_dt,
            feature_vector=feature_vec,
            feature_dict=feature_dict,
            persist=True
        )
        t_pred = time.perf_counter() - t0
        prob = prediction.get("probability", 0.0) or 0.0
        log_step(
            PredictionAgent.NAME, "xgb_inference", "success",
            f"{len(feature_dict)} tabular features (including ICMR & Meal)",
            f"120m Risk Probability: {prob:.3f} (Event: future glucose > 180)",
            t_pred,
            {"probability": prob, "model_version": prediction.get("model_version")}
        )

        # Synchronize twin state with computed risk
        twin_state = self.digital_twin_agent.synchronize_twin_state(patient_id, as_of_dt, risk_score=prob)

        # -------------------------------------------------------------
        # STEP 6: Explanation Agent (SHAP Feature Contributions)
        # -------------------------------------------------------------
        t0 = time.perf_counter()
        model_artifact = self.prediction_agent.get_model()
        explanation = self.explanation_agent.explain(
            patient_id=patient_id,
            as_of_iso=as_of_iso,
            probability=prob,
            feature_vector=feature_vec,
            feature_dict=feature_dict,
            model_artifact=model_artifact,
            top_k=5
        )
        t_exp = time.perf_counter() - t0
        log_step(
            ExplanationAgent.NAME, "tree_shap_attribution", "success",
            f"Model prediction {prob:.3f}",
            f"Computed {len(explanation.top_features)} top feature attributions",
            t_exp,
            {"top_features": [f.model_dump() for f in explanation.top_features]}
        )

        # -------------------------------------------------------------
        # STEP 7: Clinical Summary Agent (LangChain + ICMR Synthesis)
        # -------------------------------------------------------------
        clinical_summary = None
        if include_summary:
            t0 = time.perf_counter()
            clinical_summary = self.clinical_summary_agent.generate_summary(
                patient_meta=patient_meta,
                data_quality=data_quality,
                twin_state=twin_state,
                prediction=prediction,
                explanation=explanation,
                intake_result=intake_result
            )
            t_sum = time.perf_counter() - t0
            log_step(
                ClinicalSummaryAgent.NAME, "generate_clinical_summary", "success",
                f"Verified patient context & risk score {prob:.3f}",
                f"Synthesized clinical summary (Uncertainty: {clinical_summary.uncertainty_level})",
                t_sum,
                {"key_findings_count": len(clinical_summary.key_findings)}
            )

        # -------------------------------------------------------------
        # STEP 8: Multilingual Clinical Summary Agent (Agent 8)
        # -------------------------------------------------------------
        multilingual_summary = None
        if include_summary:
            t0 = time.perf_counter()
            chosen_lang = language or patient_meta.get("preferred_language") or "en"
            multilingual_summary = self.clinical_summary_agent.generate_multilingual_summary(
                patient_meta=patient_meta,
                data_quality=data_quality,
                twin_state=twin_state,
                prediction=prediction,
                explanation=explanation,
                language=chosen_lang,
                intake_result=intake_result
            )
            t_multi = time.perf_counter() - t0
            log_step(
                "MultilingualSummaryAgent", "generate_multilingual_summary", "success",
                f"Synthesized patient & clinician summary in language '{chosen_lang}'",
                f"Patient message ready (Risk: {multilingual_summary.risk_level})",
                t_multi,
                {"language": chosen_lang, "patient_message": multilingual_summary.patient_message}
            )

        # Auto-persist generated clinical assessment report for doctor dashboard
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            curr_g = twin_state.get("latest_glucose", 140.0) if isinstance(twin_state, dict) else (getattr(twin_state, "latest_glucose", 140.0) or 140.0)
            roc_val = twin_state.get("rate_of_change", 0.0) if isinstance(twin_state, dict) else (getattr(twin_state, "rate_of_change", 0.0) or 0.0)
            risk_cat = twin_state.get("risk_category", "Moderate Risk") if isinstance(twin_state, dict) else (getattr(twin_state, "risk_category", "Moderate Risk") or "Moderate Risk")
            meal_desc = getattr(intake_result, "meal_description", None) if intake_result else None
            rpt_title = f"AI Model Assessment: {meal_desc}" if meal_desc else "Continuous Model Glycemic Evaluation"
            findings_text = (getattr(clinical_summary, "summary", None)) or f"Calibrated 120-min excursion probability: {prob:.1%}. Rate of change: {roc_val:+.2f} mg/dL/min."
            recs_list = (getattr(clinical_summary, "recommendations", [])) or [
                "Monitor postprandial glucose at 60 and 120 minutes",
                "15-minute post-meal brisk walk to blunt peak",
                "Adequate hydration with water"
            ]
            cursor.execute("""
                INSERT INTO patient_reports (
                    report_id, patient_id, generated_by, title, glucose_level,
                    risk_score, risk_category, hba1c, findings, recommendations_json,
                    doctor_notes, doctor_reviewed, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
            """, (
                f"RPT-{patient_id}-{uuid.uuid4().hex[:6].upper()}",
                patient_id,
                "patient_model",
                rpt_title,
                round(curr_g, 1) if curr_g else None,
                round(prob, 3),
                risk_cat,
                float(patient_meta.get("baseline_hba1c") or 8.6),
                findings_text,
                json.dumps(recs_list),
                None,
                datetime.now().isoformat()
            ))
            conn.commit()
            conn.close()
        except Exception as err:
            print(f"Warning: Failed to auto-persist patient report: {err}")

        total_lat = (time.perf_counter() - start_time_all) * 1000
        return OrchestratorResult(
            event_id=event_id,
            patient_id=patient_id,
            timestamp=as_of_iso,
            ai_engine="Groq Llama 3.3 (LPU Ultra-Fast)",
            data_quality=data_quality,
            twin_state=twin_state,
            prediction=prediction,
            ai_prediction_insights=prediction.get("ai_prediction"),
            explanation=explanation,
            clinical_summary=clinical_summary,
            multilingual_summary=multilingual_summary,
            intake_verification=intake_result,
            icmr_profile=intake_result.icmr_profile,
            audit_trail=audit_trail,
            total_latency_ms=round(total_lat, 2)
        )

    def run_multilingual_intake(
        self,
        patient_id: str,
        payload: MultilingualIntakePayload
    ) -> MultilingualIntakeResult:
        """
        Agent 1 & 2: Language, Speech & Multilingual Clinical Intake Agents.
        Parses speech transcription or native-language typed text into structured
        canonical meal items and unconfirmed intake record.
        """
        patient_meta = self.digital_twin_agent.fetch_patient_meta(patient_id)
        pref_lang = patient_meta.get("preferred_language", "en")
        
        result = self.multilingual_intake_agent.process_intake(
            payload=payload,
            patient_preferred_language=pref_lang
        )

        # Persist unconfirmed intake to database
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            items_desc = ", ".join([f"{int(it.quantity) if it.quantity.is_integer() else it.quantity} {it.canonical_food}" for it in result.meal_items])
            cursor.execute("""
                INSERT INTO patient_intakes (
                    patient_id, timestamp, meal_description, carbs_grams, minutes_ago,
                    meal_type, activity_description, postprandial_flux, created_at,
                    intake_id, original_language, original_text, normalized_items_json,
                    portion_size, is_confirmed, requires_confirmation, uncertain_fields_json
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                patient_id, datetime.now().isoformat(),
                items_desc,
                result.estimated_carbohydrate_grams,
                result.time_since_meal_minutes,
                "meal", "", 0.0, datetime.now().isoformat(),
                result.intake_id,
                result.detected_language,
                result.original_text,
                json.dumps([it.model_dump() for it in result.meal_items]),
                result.portion_size,
                0, 1,
                json.dumps(result.uncertain_fields)
            ))
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"Warning: Failed to persist intake record: {e}")

        return result

    def confirm_patient_intake(
        self,
        patient_id: str,
        confirmation: IntakeConfirmationRequest,
        as_of_dt: datetime
    ) -> OrchestratorResult:
        """
        Agent 2 & 3: Patient Intake Confirmation & Clinical Validation.
        Validates patient confirmation or applies patient corrections, updates
        database record to confirmed, and executes the digital twin update and prediction pipeline.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT * FROM patient_intakes
            WHERE intake_id = ? AND patient_id = ?
        """, (confirmation.intake_id, patient_id))
        row = cursor.fetchone()

        if not row:
            conn.close()
            meal_desc = "Confirmed Meal"
            carbs = confirmation.corrected_carbs_grams or 45.0
            mins = confirmation.corrected_minutes_ago if confirmation.corrected_minutes_ago is not None else 30
            orig_lang = "en"
        else:
            meal_desc = row["meal_description"]
            carbs = row["carbs_grams"]
            mins = row["minutes_ago"]
            orig_lang = row["original_language"] or "en"

            # Apply patient corrections if provided
            if confirmation.corrected_items:
                meal_desc = ", ".join([f"{it.quantity} {it.canonical_food}" for it in confirmation.corrected_items])
                carbs = sum(it.estimated_carbs_grams for it in confirmation.corrected_items)
            if confirmation.corrected_carbs_grams is not None:
                carbs = confirmation.corrected_carbs_grams
            if confirmation.corrected_minutes_ago is not None:
                mins = confirmation.corrected_minutes_ago
            
            # Mark confirmed in database
            cursor.execute("""
                UPDATE patient_intakes
                SET is_confirmed = 1, requires_confirmation = 0, carbs_grams = ?, minutes_ago = ?
                WHERE intake_id = ? AND patient_id = ?
            """, (carbs, mins, confirmation.intake_id, patient_id))
            conn.commit()
            conn.close()

        # Construct verified meal event
        verified_meal = MealEventInput(
            meal_description=meal_desc,
            carbs_grams=carbs,
            minutes_ago=mins,
            meal_type="meal"
        )

        patient_meta = self.digital_twin_agent.fetch_patient_meta(patient_id)
        lang = orig_lang or patient_meta.get("preferred_language", "en")

        return self.run_pipeline(
            patient_id=patient_id,
            as_of_dt=as_of_dt,
            meal_event=verified_meal,
            include_summary=True,
            language=lang
        )

