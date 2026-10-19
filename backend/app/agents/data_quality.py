import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
from ..schemas.agent import (
    DataQualityResult,
    DataQualityFlag,
    MealEventInput,
    ICMRDemographicProfile,
    IntakeVerificationResult
)
from ..ml.icmr_data import (
    ICMR_STATE_PREVALENCE,
    COMMON_INDIAN_MEALS,
    calculate_icmr_prior,
    get_asian_bmi_category,
    get_age_bracket
)

class DataQualityAgent:
    """
    Data Quality Agent:
    Validates continuous CGM, wearable telemetry, user meal intake entries,
    and clinical features against ICMR-INDIAB epidemiological stratification standards.
    """
    NAME = "DataQualityAgent"

    def __init__(
        self,
        min_valid_glucose: float = 30.0,
        max_valid_glucose: float = 500.0,
        stale_threshold_minutes: int = 20,
        critical_stale_threshold_minutes: int = 60
    ):
        self.min_valid_glucose = min_valid_glucose
        self.max_valid_glucose = max_valid_glucose
        self.stale_threshold_minutes = stale_threshold_minutes
        self.critical_stale_threshold_minutes = critical_stale_threshold_minutes

    def validate_intake_event(
        self,
        patient_id: str,
        patient_meta: Dict[str, Any],
        meal_event: Optional[MealEventInput] = None
    ) -> IntakeVerificationResult:
        """
        Validates the user-entered meal or planned action, estimates carbohydrate load,
        calculates acute postprandial flux, and cross-references with ICMR-INDIAB categories.
        """
        flags: List[DataQualityFlag] = []
        now_iso = datetime.now().isoformat()

        # 1. Verify ICMR-INDIAB Demographic Stratification
        state = patient_meta.get("state", "Tamil Nadu")
        setting = patient_meta.get("setting", "Urban")
        gender = patient_meta.get("gender", "Female")
        age = float(patient_meta.get("age", 55.0))
        bmi = float(patient_meta.get("bmi", 28.5))
        waist_cm = patient_meta.get("waist_circumference_cm") or patient_meta.get("waist_cm")
        has_htn = bool(patient_meta.get("has_hypertension", True))

        if state not in ICMR_STATE_PREVALENCE:
            flags.append(DataQualityFlag(
                code="ICMR_STATE_FALLBACK",
                severity="info",
                message=f"State '{state}' not explicitly in Phase I-V ICMR-INDIAB tables; mapped to All-India reference.",
                field="state"
            ))

        if setting.lower() not in ["urban", "rural"]:
            flags.append(DataQualityFlag(
                code="ICMR_SETTING_AMBIGUOUS",
                severity="warning",
                message=f"Setting '{setting}' must be classified as Urban or Rural as per ICMR-INDIAB 2-tier design.",
                field="setting"
            ))
            setting = "Urban"

        # Check Asian Indian BMI Threshold (ICMR Guidelines: Overweight >= 23, Obese >= 25)
        bmi_cat, is_elevated = get_asian_bmi_category(bmi)
        if 23.0 <= bmi < 25.0:
            flags.append(DataQualityFlag(
                code="ASIAN_BMI_OVERWEIGHT",
                severity="info",
                message=f"BMI {bmi:.1f} is 'Normal' under Western criteria but classified as 'Overweight' under ICMR Asian Indian guidelines (>=23.0 kg/m²).",
                field="bmi"
            ))

        icmr_prior_data = calculate_icmr_prior(
            state=state,
            setting=setting,
            gender=gender,
            age=age,
            bmi=bmi,
            waist_cm=waist_cm,
            has_hypertension=has_htn
        )

        icmr_profile = ICMRDemographicProfile(
            state=state,
            setting=setting.capitalize(),
            gender=gender.capitalize(),
            age=age,
            age_bracket=get_age_bracket(age),
            state_setting_prevalence_pct=icmr_prior_data["state_setting_prevalence_pct"],
            age_sex_prevalence_pct=icmr_prior_data["age_sex_prevalence_pct"],
            asian_bmi_category=bmi_cat,
            is_asian_bmi_elevated=is_elevated,
            has_abdominal_obesity=icmr_prior_data["has_abdominal_obesity"],
            has_hypertension=has_htn,
            icmr_prior_probability=icmr_prior_data["icmr_prior_probability"],
            source="ICMR-INDIAB Survey & NFHS-5 Calibration"
        )

        # 2. Verify Meal Intake Event
        estimated_carbs = 0.0
        postprandial_flux = 0.0
        meal_verified = False
        meal_summary = None

        if meal_event:
            meal_desc = meal_event.meal_description.strip()
            if not meal_desc:
                flags.append(DataQualityFlag(
                    code="EMPTY_MEAL_DESCRIPTION",
                    severity="warning",
                    message="Meal description is empty. Proceeding without acute meal perturbation.",
                    field="meal_description"
                ))
            else:
                meal_verified = True
                carbs = meal_event.carbs_grams

                # Auto-estimate carbs from meal text if omitted
                if carbs is None or carbs <= 0:
                    matched_key = None
                    desc_lower = meal_desc.lower()
                    for k, item in COMMON_INDIAN_MEALS.items():
                        if any(w in desc_lower for w in k.split("_")):
                            carbs = item["carbs"]
                            matched_key = item["label"]
                            break
                    if carbs is None or carbs <= 0:
                        carbs = 45.0  # Default Indian standard meal carbohydrate baseline
                    flags.append(DataQualityFlag(
                        code="CARBS_AUTO_ESTIMATED",
                        severity="info",
                        message=f"Estimated carbohydrate content: {carbs:.0f}g based on meal intake description '{meal_desc}'.",
                        field="carbs_grams"
                    ))

                # Plausibility checks on carbs
                if carbs > 200.0:
                    flags.append(DataQualityFlag(
                        code="EXTREME_CARBS_INTAKE",
                        severity="warning",
                        message=f"Reported carbohydrate intake of {carbs:.0f}g is exceptionally high (>200g).",
                        field="carbs_grams"
                    ))
                elif carbs < 5.0:
                    flags.append(DataQualityFlag(
                        code="MINIMAL_CARBS_INTAKE",
                        severity="info",
                        message=f"Reported intake of {carbs:.0f}g represents a low-glycemic / ketogenic input.",
                        field="carbs_grams"
                    ))

                # Timing checks
                m_ago = meal_event.minutes_ago
                if m_ago < 0:
                    flags.append(DataQualityFlag(
                        code="NEGATIVE_MEAL_TIME",
                        severity="warning",
                        message="Meal time cannot be in the future. Reset to 0 minutes ago.",
                        field="minutes_ago"
                    ))
                    m_ago = 0
                elif m_ago > 240:
                    flags.append(DataQualityFlag(
                        code="MEAL_ABSORPTION_CONCLUDED",
                        severity="info",
                        message=f"Meal occurred {m_ago} minutes ago; active postprandial glycemic surge has subsided.",
                        field="minutes_ago"
                    ))

                estimated_carbs = carbs
                # Calculate active postprandial glucose flux
                # Peak absorption typically occurs around 45 min, standard deviation ~ 35 min
                flux_factor = np.exp(-((m_ago - 45.0) ** 2) / (2.0 * (35.0 ** 2)))
                postprandial_flux = round(float(carbs * flux_factor), 2)
                meal_summary = f"{meal_desc} ({estimated_carbs:.0f}g carbs consumed {m_ago}m ago, active flux: +{postprandial_flux} mg/dL equivalent)"

        status = "flagged" if any(f.severity == "critical" for f in flags) else "verified"

        return IntakeVerificationResult(
            status=status,
            patient_id=patient_id,
            timestamp=now_iso,
            meal_verified=meal_verified,
            meal_summary=meal_summary,
            estimated_carbs=estimated_carbs,
            postprandial_flux=postprandial_flux,
            icmr_profile=icmr_profile,
            verification_flags=flags
        )

    def validate(
        self,
        patient_id: str,
        as_of_dt: datetime,
        cgm_records: List[Dict[str, Any]],
        hr_records: Optional[List[Dict[str, Any]]] = None,
        steps_records: Optional[List[Dict[str, Any]]] = None,
        patient_meta: Optional[Dict[str, Any]] = None
    ) -> DataQualityResult:
        flags: List[DataQualityFlag] = []
        stale_inputs: List[str] = []
        missing_features: List[str] = []

        # 1. Evaluate CGM Stream
        if not cgm_records:
            missing_features.append("cgm")
            stale_inputs.append("cgm_stream_missing")
            flags.append(DataQualityFlag(
                code="CGM_UNAVAILABLE",
                severity="critical",
                message="Zero CGM readings found in the operational time window.",
                field="cgm"
            ))
            return DataQualityResult(
                patient_id=patient_id,
                timestamp=as_of_dt.isoformat(),
                is_valid=False,
                glucose_available=False,
                wearable_available=bool(hr_records),
                sensor_freshness_minutes=999,
                stale_inputs=stale_inputs,
                missing_features=missing_features,
                flags=flags,
                cgm_readings_count=0,
                hr_readings_count=len(hr_records or []),
                steps_count=len(steps_records or [])
            )

        # Sort and deduplicate CGM readings
        timestamps = []
        values = []
        duplicate_count = 0
        future_timestamp_count = 0
        out_of_range_count = 0

        prev_ts = None
        max_gap_minutes = 0.0

        for r in sorted(cgm_records, key=lambda x: x["timestamp"]):
            ts_str = r["timestamp"]
            ts = datetime.fromisoformat(ts_str) if isinstance(ts_str, str) else ts_str

            if ts > as_of_dt + timedelta(seconds=1):
                future_timestamp_count += 1
                continue

            if prev_ts and ts == prev_ts:
                duplicate_count += 1
                continue

            if prev_ts:
                gap_m = (ts - prev_ts).total_seconds() / 60.0
                if gap_m > max_gap_minutes:
                    max_gap_minutes = gap_m

            val = float(r["value"])
            if val < self.min_valid_glucose or val > self.max_valid_glucose:
                out_of_range_count += 1
            else:
                timestamps.append(ts)
                values.append(val)

            prev_ts = ts

        if duplicate_count > 0:
            flags.append(DataQualityFlag(
                code="DUPLICATE_READINGS",
                severity="warning",
                message=f"Detected and dropped {duplicate_count} duplicate timestamp records in CGM stream.",
                field="cgm"
            ))

        if future_timestamp_count > 0:
            flags.append(DataQualityFlag(
                code="FUTURE_TIMESTAMP_DETECTED",
                severity="warning",
                message=f"Ignored {future_timestamp_count} readings with timestamps ahead of query time {as_of_dt.isoformat()}.",
                field="cgm"
            ))

        if out_of_range_count > 0:
            flags.append(DataQualityFlag(
                code="SENSOR_OUT_OF_BOUNDS",
                severity="warning",
                message=f"Filtered out {out_of_range_count} physiologically implausible glucose readings outside [{self.min_valid_glucose}, {self.max_valid_glucose} mg/dL].",
                field="cgm"
            ))

        if max_gap_minutes > 20.0:
            flags.append(DataQualityFlag(
                code="CGM_STREAM_GAP",
                severity="warning" if max_gap_minutes < 60 else "critical",
                message=f"Observed sensor telemetry gap of {round(max_gap_minutes, 1)} minutes between consecutive readings.",
                field="cgm"
            ))

        latest_ts = timestamps[-1] if timestamps else None
        freshness_minutes = int((as_of_dt - latest_ts).total_seconds() / 60) if latest_ts else 999

        if freshness_minutes > self.critical_stale_threshold_minutes:
            stale_inputs.append(f"cgm_critical_stale_{freshness_minutes}m")
            flags.append(DataQualityFlag(
                code="CGM_CRITICALLY_STALE",
                severity="critical",
                message=f"CGM telemetry is stale by {freshness_minutes} minutes (> {self.critical_stale_threshold_minutes}m limit).",
                field="cgm"
            ))
        elif freshness_minutes > self.stale_threshold_minutes:
            stale_inputs.append(f"cgm_stale_{freshness_minutes}m")
            flags.append(DataQualityFlag(
                code="CGM_STALE",
                severity="warning",
                message=f"CGM telemetry is stale by {freshness_minutes} minutes.",
                field="cgm"
            ))

        # 2. Evaluate Wearables (Heart Rate & Steps)
        hr_count = len(hr_records or [])
        if hr_count == 0:
            missing_features.append("heart_rate")
            flags.append(DataQualityFlag(
                code="HR_MISSING",
                severity="info",
                message="Heart rate telemetry is not available for this patient.",
                field="heart_rate"
            ))

        steps_count = len(steps_records or [])
        if steps_count == 0:
            missing_features.append("steps")
            flags.append(DataQualityFlag(
                code="STEPS_MISSING",
                severity="info",
                message="Physical activity (steps) stream is not active.",
                field="steps"
            ))

        # 3. Check ICMR Demographic Quality if metadata is supplied
        if patient_meta:
            state = patient_meta.get("state")
            setting = patient_meta.get("setting")
            if not state or not setting:
                flags.append(DataQualityFlag(
                    code="ICMR_DEMOGRAPHIC_INCOMPLETE",
                    severity="info",
                    message="Patient record lacks ICMR state or urban/rural setting. Utilizing national reference prior.",
                    field="demographics"
                ))

        has_critical = any(f.severity == "critical" for f in flags)
        is_valid = (len(values) > 0) and not has_critical

        return DataQualityResult(
            patient_id=patient_id,
            timestamp=as_of_dt.isoformat(),
            is_valid=is_valid,
            glucose_available=len(values) > 0,
            wearable_available=(hr_count > 0),
            sensor_freshness_minutes=freshness_minutes,
            stale_inputs=stale_inputs,
            missing_features=missing_features,
            flags=flags,
            cgm_readings_count=len(values),
            hr_readings_count=hr_count,
            steps_count=steps_count
        )
