"""
ICMR-INDIAB Study Epidemiological Data & Reference Models
=========================================================
Based on:
- Anjana RM, Pradeepa R, Deepa M, et al. The Indian Council of Medical Research-India
  Diabetes (ICMR–INDIAB) study: methodological details. J Diabetes Sci Technol. 2011; 5: 906–14.
- Anjana RM et al. Metabolic non-communicable disease prevalence in India (ICMR-INDIAB Phase I-V).
  Lancet Diabetes Endocrinol. 2023.

Covers 113,043 individuals across 31 States & Union Territories of India.
"""

from typing import Dict, Any, Tuple, Optional

# State-wise Diabetes Prevalence from ICMR-INDIAB Survey (%)
ICMR_STATE_PREVALENCE: Dict[str, Dict[str, float]] = {
    "Tamil Nadu": {"urban": 22.8, "rural": 13.5, "overall": 16.9},
    "Chandigarh": {"urban": 24.6, "rural": 14.2, "overall": 20.4},
    "Jharkhand": {"urban": 13.5, "rural": 4.8, "overall": 7.2},
    "Maharashtra": {"urban": 18.2, "rural": 9.4, "overall": 12.8},
    "Andhra Pradesh": {"urban": 21.4, "rural": 11.2, "overall": 14.5},
    "Telangana": {"urban": 20.8, "rural": 10.9, "overall": 14.1},
    "Bihar": {"urban": 12.6, "rural": 5.2, "overall": 6.8},
    "Gujarat": {"urban": 19.1, "rural": 8.7, "overall": 13.2},
    "Karnataka": {"urban": 18.9, "rural": 9.8, "overall": 13.5},
    "Punjab": {"urban": 21.2, "rural": 12.4, "overall": 15.5},
    "Delhi": {"urban": 25.4, "rural": 15.1, "overall": 24.2},
    "Rajasthan": {"urban": 14.8, "rural": 7.3, "overall": 9.2},
    "Uttar Pradesh": {"urban": 14.5, "rural": 6.8, "overall": 8.4},
    "Kerala": {"urban": 28.2, "rural": 23.4, "overall": 25.5},
    "Goa": {"urban": 26.1, "rural": 18.6, "overall": 22.4},
    "Haryana": {"urban": 19.8, "rural": 11.6, "overall": 14.2},
    "Himachal Pradesh": {"urban": 17.5, "rural": 14.2, "overall": 14.66},
    "West Bengal": {"urban": 20.1, "rural": 10.4, "overall": 13.9},
    "Assam": {"urban": 14.2, "rural": 6.1, "overall": 8.1},
    "Tripura": {"urban": 16.8, "rural": 8.3, "overall": 10.5},
    "All-India": {"urban": 20.2, "rural": 8.9, "overall": 11.4}
}

# 10-year Age Group Relative Prevalence Multipliers (derived from Table 1.16 & 1.17)
ICMR_AGE_GROUP_PREVALENCE: Dict[str, Dict[str, Dict[str, float]]] = {
    "20-29": {"male": {"urban": 1.32, "rural": 1.11}, "female": {"urban": 1.05, "rural": 1.14}},
    "30-39": {"male": {"urban": 5.07, "rural": 3.24}, "female": {"urban": 6.42, "rural": 2.13}},
    "40-49": {"male": {"urban": 17.44, "rural": 9.07}, "female": {"urban": 5.63, "rural": 12.71}},
    "50-59": {"male": {"urban": 23.54, "rural": 18.32}, "female": {"urban": 25.77, "rural": 20.03}},
    "60-69": {"male": {"urban": 34.07, "rural": 21.38}, "female": {"urban": 24.49, "rural": 23.59}},
    "70-79": {"male": {"urban": 33.96, "rural": 17.32}, "female": {"urban": 30.77, "rural": 18.24}},
    "80+":   {"male": {"urban": 8.73, "rural": 7.28}, "female": {"urban": 29.48, "rural": 8.51}}
}

def get_age_bracket(age: float) -> str:
    """Categorizes chronological age into ICMR-INDIAB 10-year demographic strata."""
    if age < 30:
        return "20-29"
    elif age < 40:
        return "30-39"
    elif age < 50:
        return "40-49"
    elif age < 60:
        return "50-59"
    elif age < 70:
        return "60-69"
    elif age < 80:
        return "70-79"
    else:
        return "80+"

def get_asian_bmi_category(bmi: float) -> Tuple[str, bool]:
    """
    ICMR Consensus Guidelines for Asian Indians:
    - Normal: 18.0 - 22.9 kg/m²
    - Overweight: 23.0 - 24.9 kg/m²
    - Obese: >= 25.0 kg/m²
    Note: Significantly lower than WHO Western criteria (25/30 kg/m²).
    """
    if bmi < 18.5:
        return "Underweight (<18.5)", False
    elif bmi < 23.0:
        return "Normal (18.5 - 22.9)", False
    elif bmi < 25.0:
        return "Overweight (23.0 - 24.9)", True
    else:
        return "Obese (>=25.0)", True

def calculate_icmr_prior(
    state: str = "Tamil Nadu",
    setting: str = "Urban",
    gender: str = "Female",
    age: float = 55.0,
    bmi: float = 28.5,
    waist_cm: Optional[float] = None,
    has_hypertension: bool = True
) -> Dict[str, Any]:
    """
    Calculates the stratified prior prevalence probability for an individual
    using ICMR-INDIAB survey statistics and NFHS-5 weighting rules.
    """
    setting_clean = "urban" if setting.lower() == "urban" else "rural"
    gender_clean = "male" if gender.lower() == "male" else "female"
    age_bracket = get_age_bracket(age)

    # 1. State & Setting baseline
    state_data = ICMR_STATE_PREVALENCE.get(state, ICMR_STATE_PREVALENCE["All-India"])
    state_setting_prev = state_data[setting_clean]

    # 2. Age-Sex Stratum specific rate from ICMR-INDIAB Table 1.17
    age_sex_rate = ICMR_AGE_GROUP_PREVALENCE[age_bracket][gender_clean][setting_clean]

    # Weighted population baseline (percentage converted to 0.0 - 1.0 probability)
    base_prior = (0.5 * (state_setting_prev / 100.0)) + (0.5 * (age_sex_rate / 100.0))

    # 3. Asian Indian Phenotype Modifiers
    bmi_category, is_asian_elevated = get_asian_bmi_category(bmi)
    bmi_multiplier = 1.35 if bmi >= 25.0 else (1.15 if is_asian_elevated else 0.85)

    # Abdominal obesity (waist >= 90 cm in males, >= 80 cm in females)
    waist_risk = False
    if waist_cm is not None:
        threshold = 90.0 if gender_clean == "male" else 80.0
        if waist_cm >= threshold:
            waist_risk = True

    htn_multiplier = 1.25 if has_hypertension else 1.0
    waist_multiplier = 1.20 if waist_risk else 1.0

    adjusted_prior = base_prior * bmi_multiplier * htn_multiplier * waist_multiplier
    final_prior = min(0.85, max(0.02, adjusted_prior))

    return {
        "state": state,
        "setting": setting.capitalize(),
        "gender": gender.capitalize(),
        "age": age,
        "age_bracket": age_bracket,
        "state_setting_prevalence_pct": state_setting_prev,
        "age_sex_prevalence_pct": age_sex_rate,
        "asian_bmi_category": bmi_category,
        "is_asian_bmi_elevated": is_asian_elevated,
        "has_abdominal_obesity": waist_risk,
        "has_hypertension": has_hypertension,
        "icmr_prior_probability": round(final_prior, 3),
        "source": "ICMR-INDIAB National Survey & NFHS-5 Calibration"
    }

# Standard Indian Meal Carbohydrate Estimates for Patient Intake Verification
COMMON_INDIAN_MEALS = {
    "roti_dal_sabzi": {"label": "2 Rotis + Dal + Green Sabzi", "carbs": 45.0, "glycemic_index": "medium"},
    "rice_sambar_curd": {"label": "White Rice + Sambar + Curd", "carbs": 70.0, "glycemic_index": "high"},
    "idli_sambar": {"label": "3 Idlis + Sambar + Chutney", "carbs": 52.0, "glycemic_index": "medium-high"},
    "masala_dosa": {"label": "1 Masala Dosa + Chutney", "carbs": 60.0, "glycemic_index": "high"},
    "paratha_pickle": {"label": "2 Stuffed Aloo/Paneer Parathas", "carbs": 65.0, "glycemic_index": "high"},
    "chai_biscuits": {"label": "Sweetened Chai + 3 Biscuits", "carbs": 30.0, "glycemic_index": "high"},
    "evening_samosa": {"label": "1 Samosa + Sweet Chutney", "carbs": 42.0, "glycemic_index": "high"},
    "salad_paneer_sprouts": {"label": "Sprout Salad + Grilled Paneer", "carbs": 18.0, "glycemic_index": "low"},
    "khichdi": {"label": "1 Bowl Moong Dal Khichdi", "carbs": 48.0, "glycemic_index": "medium"}
}
