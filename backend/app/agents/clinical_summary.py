import os
import json
from datetime import datetime
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field

from ..schemas.agent import (
    ClinicalSummaryResponse,
    MultilingualSummaryResponse,
    ExplanationResult,
    DataQualityResult,
    IntakeVerificationResult
)
from ..services.multilingual_service import MultilingualService
from ..services.speech_service import SpeechService
from ..llm.groq_service import groq_llama_service
from ..config import GEMINI_API_KEY, OPENAI_API_KEY, GEMINI_MODEL, GROQ_API_KEY, GROQ_MODEL

class ClinicalSummaryAgent:
    """
    Clinical Summary Agent:
    Transforms structured inputs from the Data Quality, Digital Twin, Prediction,
    and Explanation agents into a concise, grounded clinician-facing summary.
    Integrates ICMR-INDIAB population epidemiological context and meal intake verification.
    Powered primarily by Groq Llama for ultra-low latency inference.

    Strict Principles:
    - Never calculates risk or invents clinical treatment recommendations.
    - Grounds all statements strictly on verified facts and model outputs.
    - Highlights data missingness, sensor latency, and uncertainty caveats.
    - Distinguishes statistical model behavior from biological causality.
    """
    NAME = "ClinicalSummaryAgent"

    def __init__(self):
        self.multilingual_service = MultilingualService()
        self.speech_service = SpeechService()
        self.groq_service = groq_llama_service
        self.llm = None
        self._init_langchain_llm()

    def _init_langchain_llm(self):
        """Initializes LangChain chat model with Groq Llama as primary LLM provider."""
        try:
            if GROQ_API_KEY:
                from langchain_groq import ChatGroq
                model_name = GROQ_MODEL or "llama-3.3-70b-versatile"
                self.llm = ChatGroq(
                    model=model_name,
                    api_key=GROQ_API_KEY,
                    temperature=0.1
                )
            elif GEMINI_API_KEY:
                from langchain_google_genai import ChatGoogleGenerativeAI
                model_name = GEMINI_MODEL or "gemini-2.5-flash"
                self.llm = ChatGoogleGenerativeAI(
                    model=model_name,
                    google_api_key=GEMINI_API_KEY,
                    temperature=0.1
                )
            elif OPENAI_API_KEY:
                from langchain_openai import ChatOpenAI
                self.llm = ChatOpenAI(
                    model="gpt-4o-mini",
                    api_key=OPENAI_API_KEY,
                    temperature=0.1
                )
        except Exception as e:
            print(f"Info: LangChain LLM provider not initialized ({e}). Utilizing Groq Llama service directly.")
            self.llm = None

    def generate_summary(
        self,
        patient_meta: Dict[str, Any],
        data_quality: DataQualityResult,
        twin_state: Dict[str, Any],
        prediction: Dict[str, Any],
        explanation: ExplanationResult,
        intake_result: Optional[IntakeVerificationResult] = None
    ) -> ClinicalSummaryResponse:
        patient_id = patient_meta.get("id", "Unknown")
        name = patient_meta.get("name", "Unknown Patient")
        cohort = patient_meta.get("cohort_type", "Type 2 Diabetes")
        prob = prediction.get("probability", 0.0) or 0.0
        risk_cat = twin_state.get("risk_category", "Unknown")
        current_g = twin_state.get("latest_glucose", 0.0) or 0.0
        roc = twin_state.get("rate_of_change", 0.0) or 0.0
        freshness = data_quality.sensor_freshness_minutes

        # ICMR-INDIAB demographic information
        state = patient_meta.get("state", "Tamil Nadu")
        setting = patient_meta.get("setting", "Urban")
        asian_bmi = patient_meta.get("asian_bmi_category", "Overweight (>=23.0)")
        prior_pct = (patient_meta.get("icmr_prior_probability", 0.18)) * 100.0

        icmr_context_note = (
            f"ICMR-INDIAB Stratum: {state} ({setting} setting). "
            f"Baseline epidemiological prior prevalence for this demographic stratum is {prior_pct:.1f}%. "
            f"Asian Indian BMI classification: {asian_bmi}."
        )

        # Determine uncertainty level
        if not data_quality.is_valid or freshness > 30 or "heart_rate" in data_quality.missing_features:
            uncertainty_level = "High" if not data_quality.is_valid else "Moderate"
        else:
            uncertainty_level = "Low"

        # Format verified facts
        top_drivers = [
            f"{feat.label}: {feat.value} (Impact: {feat.impact:+.3f}, {feat.direction})"
            for feat in explanation.top_features[:4]
        ]
        
        caveats = []
        if freshness > 15:
            caveats.append(f"Sensor telemetry is {freshness} minutes old; rapid glycemic shifts may not be reflected.")
        for missing in data_quality.missing_features:
            caveats.append(f"Missing {missing} telemetry: model used population baseline values.")
        for flag in data_quality.flags:
            if flag.severity in ["warning", "critical"]:
                caveats.append(flag.message)
        if intake_result:
            for flag in intake_result.verification_flags:
                if flag.severity in ["warning", "critical"]:
                    caveats.append(f"Intake verification: {flag.message}")

        if not caveats:
            caveats.append("Sensor stream is synchronized with zero detected transmission anomalies.")

        sources = [
            f"CGM continuous sensor reading as of {twin_state.get('current_timestamp', datetime.now().isoformat())}",
            f"EHR Clinical baseline record (HbA1c: {patient_meta.get('hba1c', 'N/A')}%, BMI: {patient_meta.get('bmi', 'N/A')})",
            f"ICMR-INDIAB Study (Phase I-V National Survey & NFHS-5 re-weighted demographics)",
            f"XGBoost Model v2.0.0-prod (120-min excursion risk probability: {prob:.1%})",
            "TreeSHAP local feature attribution decomposition"
        ]

        # 1. Primary: Groq Llama Service
        groq_report = self.groq_service.generate_clinical_report(
            patient_meta=patient_meta,
            data_quality=data_quality.model_dump() if hasattr(data_quality, "model_dump") else {},
            twin_state=twin_state,
            prediction=prediction,
            explanation=explanation.model_dump() if hasattr(explanation, "model_dump") else {},
            intake_summary=intake_result.meal_summary if intake_result and intake_result.meal_summary else None
        )

        if groq_report and groq_report.get("executive_summary"):
            findings = list(groq_report.get("key_findings", []))
            if intake_result and getattr(intake_result, "meal_summary", None):
                if not any("Meal" in f or "Rice" in f or intake_result.meal_summary in f for f in findings):
                    findings.append(f"Meal Intake Verification: {intake_result.meal_summary}.")
            return ClinicalSummaryResponse(
                patient_id=patient_id,
                timestamp=twin_state.get("current_timestamp", datetime.now().isoformat()),
                risk_level=risk_cat,
                risk_probability=prob,
                executive_summary=groq_report.get("executive_summary", ""),
                key_findings=findings,
                contributing_factors=groq_report.get("contributing_factors", top_drivers),
                data_quality_warnings=caveats,
                icmr_epidemiological_context=icmr_context_note,
                uncertainty_level=uncertainty_level,
                llm_provider=f"Groq Llama ({self.groq_service._working_model or 'llama-3.3-70b-versatile'})",
                source_references=sources
            )

        # 2. Secondary: LangChain synthesis if LLM is active
        if self.llm is not None:
            try:
                from langchain_core.prompts import ChatPromptTemplate
                prompt = ChatPromptTemplate.from_messages([
                    ("system", 
                     "You are GlucoTwin's Clinical Summary Assistant. Your task is to summarize verified physiological "
                     "data, ICMR-INDIAB epidemiological benchmarks, and an XGBoost glucose risk prediction for an attending clinician.\n"
                     "MANDATORY CLINICAL CONSTRAINTS:\n"
                     "1. NEVER recommend specific medication dosages, insulin adjustments, or medical prescriptions.\n"
                     "2. Ground all statements strictly in the supplied data and ICMR-INDIAB epidemiological benchmarks.\n"
                     "3. Emphasize that SHAP feature attributions reflect statistical model behavior, not physiological causes.\n"
                     "4. Explicitly state data quality caveats, meal timing, and missingness.\n"
                     "Respond strictly in JSON with keys: executive_summary, key_findings (list of strings), and contributing_factors (list of strings)."
                    ),
                    ("human", 
                     "Verified Patient Facts:\n"
                     "Patient: {name} (ID: {patient_id}), Cohort: {cohort}\n"
                     "ICMR Stratum: {state} ({setting}), Prior Prevalence: {prior_pct:.1f}%, Asian BMI: {asian_bmi}\n"
                     "Latest Glucose: {current_g} mg/dL, 15-min Velocity: {roc} mg/dL/15min\n"
                     "Recent Meal Input: {meal_info}\n"
                     "Model Predicted Probability of >180 mg/dL in next 120m: {prob:.1%} (Risk Category: {risk_cat})\n"
                     "Top Drivers: {top_drivers}\n"
                     "Data Quality Caveats: {caveats}\n"
                    )
                ])
                chain = prompt | self.llm
                response = chain.invoke({
                    "name": name,
                    "patient_id": patient_id,
                    "cohort": cohort,
                    "state": state,
                    "setting": setting,
                    "prior_pct": prior_pct,
                    "asian_bmi": asian_bmi,
                    "current_g": current_g,
                    "roc": roc,
                    "meal_info": intake_result.meal_summary if intake_result and intake_result.meal_summary else "No acute meal logged",
                    "prob": prob,
                    "risk_cat": risk_cat,
                    "top_drivers": ", ".join(top_drivers),
                    "caveats": "; ".join(caveats)
                })
                
                content = response.content
                if "```json" in content:
                    content = content.split("```json")[1].split("```")[0].strip()
                elif "```" in content:
                    content = content.split("```")[1].split("```")[0].strip()

                parsed = json.loads(content)
                return ClinicalSummaryResponse(
                    patient_id=patient_id,
                    timestamp=twin_state.get("current_timestamp", datetime.now().isoformat()),
                    risk_level=risk_cat,
                    risk_probability=prob,
                    executive_summary=parsed.get("executive_summary", ""),
                    key_findings=parsed.get("key_findings", []),
                    contributing_factors=parsed.get("contributing_factors", top_drivers),
                    data_quality_warnings=caveats,
                    icmr_epidemiological_context=icmr_context_note,
                    uncertainty_level=uncertainty_level,
                    llm_provider=f"Groq Llama ({self.groq_service._working_model or 'llama-3.3-70b-versatile'})",
                    source_references=sources
                )
            except Exception as e:
                print(f"Info: LangChain LLM execution fallback ({e}). Utilizing deterministic synthesis.")

        # 2. Deterministic Grounded Synthesis
        roc_sign = "+" if roc > 0 else ""
        meal_clause = f" Following verified meal intake of {intake_result.meal_summary}," if intake_result and intake_result.meal_summary else ""

        exec_summary = (
            f"Patient {name} ({patient_id}, {cohort}, {state} {setting}) presents with current glucose of {current_g:.1f} mg/dL "
            f"(15-min velocity: {roc_sign}{roc:.1f} mg/dL/15min).{meal_clause} the calibrated XGBoost model predicts a {prob:.1%} "
            f"probability ({risk_cat} risk) of postprandial glucose exceeding 180 mg/dL within the 120-minute forward window "
            f"(compared to ICMR-INDIAB baseline demographic prior of {prior_pct:.1f}%)."
        )

        findings = [
            f"Current Glycemic State: {current_g:.1f} mg/dL with short-term velocity of {roc_sign}{roc:.1f} mg/dL/15min.",
            f"Excursion Risk: Model estimates {prob:.1%} likelihood of exceeding 180 mg/dL within 120 minutes.",
            f"ICMR-INDIAB Demographic Benchmark: Evaluated under {state} ({setting}) stratum with {prior_pct:.1f}% prior prevalence and Asian Indian BMI status ({asian_bmi}).",
            f"Telemetry Freshness: Continuous glucose data is current within {freshness} minute(s)."
        ]

        if intake_result and intake_result.meal_summary:
            findings.append(f"Meal Intake Verification: {intake_result.meal_summary}.")

        factors = [
            f"Model Attribution: {driver}" for driver in top_drivers
        ]

        return ClinicalSummaryResponse(
            patient_id=patient_id,
            timestamp=twin_state.get("current_timestamp", datetime.now().isoformat()),
            risk_level=risk_cat,
            risk_probability=prob,
            executive_summary=exec_summary,
            key_findings=findings,
            contributing_factors=factors,
            data_quality_warnings=caveats,
            icmr_epidemiological_context=icmr_context_note,
            uncertainty_level=uncertainty_level,
            source_references=sources
        )

    def generate_multilingual_summary(
        self,
        patient_meta: Dict[str, Any],
        data_quality: DataQualityResult,
        twin_state: Dict[str, Any],
        prediction: Dict[str, Any],
        explanation: ExplanationResult,
        language: str = "en",
        intake_result: Optional[IntakeVerificationResult] = None
    ) -> MultilingualSummaryResponse:
        """
        Agent 8: Multilingual Clinical Summary Agent.
        Converts the validated prediction and SHAP explanation into:
        1. Localized, respectful, non-stigmatizing patient message & spoken script.
        2. Clinician summary with quantitative telemetry, SHAP attributions, and ICMR priors.
        """
        # Determine language info
        lang_info = self.multilingual_service.get_language_info(language)
        lang_code = lang_info["code"]
        lang_name = lang_info["name"]

        prob = prediction.get("probability")
        risk_level = twin_state.get("risk_category", "Low")
        pred_status = prediction.get("prediction_status", "available")
        
        # 1. Clinician Summary
        clinician_resp = self.generate_summary(
            patient_meta=patient_meta,
            data_quality=data_quality,
            twin_state=twin_state,
            prediction=prediction,
            explanation=explanation,
            intake_result=intake_result
        )

        # 2. Localized Patient Message
        base_risk_msg = self.multilingual_service.get_localized_risk_message(lang_code, risk_level)
        disclaimer = self.multilingual_service.get_localized_disclaimer(lang_code)

        meal_clause = ""
        if intake_result and intake_result.meal_summary:
            if lang_code == "bn":
                meal_clause = f"আপনার সাম্প্রতিক খাবার ({intake_result.meal_summary}) ডিজিটাল টুইনে যোগ করা হয়েছে। "
            elif lang_code == "hi":
                meal_clause = f"आपके हालिया भोजन ({intake_result.meal_summary}) को डिजिटल ट्विन में शामिल किया गया है। "
            elif lang_code == "ta":
                meal_clause = f"உங்கள் உணவு பதிவு ({intake_result.meal_summary}) சேர்க்கப்பட்டுள்ளது. "
            elif lang_code == "te":
                meal_clause = f"మీ భోజన రికార్డు ({intake_result.meal_summary}) చేర్చబడింది. "
            elif lang_code == "mr":
                meal_clause = f"तुमचे जेवण ({intake_result.meal_summary}) नोंदवले गेले आहे. "
            elif lang_code == "gu":
                meal_clause = f"તમારું ભોજન ({intake_result.meal_summary}) નોંધાયું છે. "
            elif lang_code == "kn":
                meal_clause = f"ನಿಮ್ಮ ಊಟದ ವಿವರ ({intake_result.meal_summary}) ದಾಖಲಾಗಿದೆ. "
            elif lang_code == "ml":
                meal_clause = f"നിങ്ങളുടെ ഭക്ഷണ വിവരങ്ങൾ ({intake_result.meal_summary}) ചേർത്തു. "
            else:
                meal_clause = f"Your logged meal ({intake_result.meal_summary}) has been integrated into your digital twin. "

        current_g = twin_state.get("latest_glucose")
        glucose_clause = f" Glucose: {current_g:.0f} mg/dL." if current_g else ""

        patient_message = f"{meal_clause}{base_risk_msg}{glucose_clause} {disclaimer}"
        spoken_message = f"{meal_clause}{base_risk_msg}"

        # 3. Audio Chime / Synthesis
        tts_resp = self.speech_service.synthesize(spoken_message, language=lang_code)

        return MultilingualSummaryResponse(
            language=lang_code,
            language_name=lang_name,
            patient_message=patient_message.strip(),
            spoken_message=spoken_message.strip(),
            clinician_summary=clinician_resp.executive_summary,
            prediction_status=pred_status,
            risk_probability=prob,
            risk_level=risk_level,
            important_caveats=clinician_resp.data_quality_warnings,
            requires_clinician_review=True,
            audio_base64=tts_resp.audio_base64
        )

