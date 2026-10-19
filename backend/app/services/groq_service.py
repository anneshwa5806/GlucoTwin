import os
import json
import re
from typing import Dict, Any, List, Optional
from ..config import GROQ_API_KEY, GROQ_MODEL, GROQ_FALLBACK_MODELS

class GroqLlamaService:
    """
    Central Groq Llama AI Service:
    Provides ultra-fast LPU inference using Meta Llama models on Groq for:
    - Clinical AI Reports (executive summary, key findings, contributing factors)
    - Agentic Prediction Generation (excursion likelihood, prospective narrative, early warnings)
    - Feature Attribution & SHAP Physiological Explanations
    - Multilingual Indian Voice Intake parsing & translation
    """
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(GroqLlamaService, cls).__new__(cls)
            cls._instance._init_client()
        return cls._instance

    def _init_client(self):
        self.api_key = GROQ_API_KEY
        self.primary_model = GROQ_MODEL or "llama-3.3-70b-versatile"
        self.fallback_models = GROQ_FALLBACK_MODELS
        self.client = None
        self._working_model = None

        if self.api_key:
            try:
                from groq import Groq
                self.client = Groq(api_key=self.api_key)
            except Exception as e:
                print(f"Warning: Failed to initialize Groq client: {e}")
                self.client = None

    def call_llm(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.2,
        max_tokens: int = 1024,
        response_json: bool = False
    ) -> Optional[str]:
        """
        Executes a chat completion across Groq Llama models with automatic fallback.
        """
        if not self.client:
            return None

        # Build candidate models list prioritizing Llama
        candidates = []
        if self._working_model:
            candidates.append(self._working_model)
        for m in self.fallback_models:
            if m and m not in candidates:
                candidates.append(m)

        last_error = None
        for model in candidates:
            try:
                kwargs = {
                    "model": model,
                    "messages": messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens,
                }
                if response_json:
                    kwargs["response_format"] = {"type": "json_object"}

                response = self.client.chat.completions.create(**kwargs)
                content = response.choices[0].message.content
                if content:
                    self._working_model = model
                    return content
            except Exception as e:
                last_error = e
                # Model not found or deprecated, try next in fallback chain
                continue

        print(f"Info: Groq Llama invocation fallback: {last_error}")
        return None

    # -------------------------------------------------------------------------
    # 1. AI CLINICAL REPORT GENERATION
    # -------------------------------------------------------------------------
    def generate_clinical_report(
        self,
        patient_meta: Dict[str, Any],
        data_quality: Dict[str, Any],
        twin_state: Dict[str, Any],
        prediction: Dict[str, Any],
        explanation: Dict[str, Any],
        intake_summary: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Generates grounded, clinician-facing synthesis using Groq Llama.
        """
        prompt = f"""You are GlucoTwin's Clinical Intelligence Agent powered by Groq Llama.
Analyze the following physiological twin telemetry, XGBoost 120-minute excursion probability, and ICMR-INDIAB epidemiological priors:

Patient: {patient_meta.get('name', 'Patient')} (ID: {patient_meta.get('id', 'Unknown')})
Cohort: {patient_meta.get('cohort_type', 'Type 2 Diabetes')}
State / Setting: {patient_meta.get('state', 'Tamil Nadu')} ({patient_meta.get('setting', 'Urban')})
ICMR Baseline Prevalence Prior: {(patient_meta.get('icmr_prior_probability', 0.18) * 100):.1f}%
Asian Indian BMI Classification: {patient_meta.get('asian_bmi_category', 'Overweight (>=23.0)')}
Current Glucose: {twin_state.get('latest_glucose', 120)} mg/dL
15-min Velocity (Rate of Change): {twin_state.get('rate_of_change', 0.0)} mg/dL/15min
XGBoost 120-min Excursion Risk Probability: {(prediction.get('probability', 0.0) or 0.0) * 100:.1f}% ({twin_state.get('risk_category', 'Unknown')})
Recent Meal Context: {intake_summary or 'No acute meal logged'}
Top Attributed Drivers: {json.dumps(explanation.get('top_features', [])[:4])}
Data Quality Flags / Caveats: {json.dumps(data_quality.get('missing_features', []))}

MANDATORY CLINICAL GUARDRAILS:
1. NEVER prescribe specific drug dosages or insulin amounts.
2. Ground all deductions strictly in verified telemetry and ICMR-INDIAB benchmarks.
3. State that SHAP feature attributions reflect statistical model correlations, not biological causation.

Respond strictly in valid JSON with these keys:
{{
  "executive_summary": "Concise paragraph synthesizing current glycemic state and 120-minute outlook.",
  "key_findings": ["Finding 1", "Finding 2", "Finding 3"],
  "contributing_factors": ["Factor 1", "Factor 2", "Factor 3"]
}}"""

        res = self.call_llm(
            messages=[
                {"role": "system", "content": "You are a clinical decision support assistant. Output valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            response_json=True
        )

        if res:
            try:
                # Strip markdown code blocks if present
                clean = re.sub(r"^```(?:json)?\s*", "", res.strip(), flags=re.MULTILINE)
                clean = re.sub(r"```$", "", clean.strip(), flags=re.MULTILINE)
                return json.loads(clean)
            except Exception as e:
                print(f"Error parsing Groq Llama clinical report JSON: {e}")
        return None

    # -------------------------------------------------------------------------
    # 2. AGENTIC AI PREDICTION GENERATION
    # -------------------------------------------------------------------------
    def generate_prediction_insights(
        self,
        patient_meta: Dict[str, Any],
        prob_risk: float,
        current_glucose: float,
        rate_of_change: float,
        feature_dict: Dict[str, float]
    ) -> Optional[Dict[str, Any]]:
        """
        Uses Groq Llama to generate prospective predictive reasoning over the 120-minute horizon.
        """
        prompt = f"""You are GlucoTwin's Predictive Reasoning Agent powered by Groq Llama.
Evaluate this prospective 120-minute excursion trajectory:

Current Glucose: {current_glucose} mg/dL
15-Minute Glucose Slope: {rate_of_change} mg/dL/min
Model Excursion Probability (>180 mg/dL): {prob_risk * 100:.1f}%
Patient Baseline: HbA1c={feature_dict.get('baseline_hba1c', 7.5)}%, BMI={feature_dict.get('baseline_bmi', 26.0)}
Recent Carbohydrate Influx: {feature_dict.get('last_meal_carbs', 0)}g (consumed {feature_dict.get('time_since_last_meal_min', 999)} mins ago)

Provide structured agentic prediction intelligence.
Respond strictly in valid JSON with keys:
{{
  "ai_prediction_narrative": "Detailed 2-3 sentence prospective assessment of glycemic trajectory over next 120 minutes.",
  "excursion_risk_level": "{'High' if prob_risk > 0.6 else ('Moderate' if prob_risk > 0.3 else 'Low')}",
  "estimated_peak_window": "Expected peak interval, e.g., T+45m to T+75m",
  "primary_metabolic_drivers": ["Driver 1 with context", "Driver 2 with context"],
  "early_warning_advisory": "One actionable non-pharmacological monitoring advisory"
}}"""

        res = self.call_llm(
            messages=[
                {"role": "system", "content": "You are a physiological predictive reasoning engine. Return valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            response_json=True
        )

        if res:
            try:
                clean = re.sub(r"^```(?:json)?\s*", "", res.strip(), flags=re.MULTILINE)
                clean = re.sub(r"```$", "", clean.strip(), flags=re.MULTILINE)
                return json.loads(clean)
            except Exception as e:
                print(f"Error parsing Groq Llama prediction insights JSON: {e}")
        return None

    # -------------------------------------------------------------------------
    # 3. MULTILINGUAL INDIAN FOOD & VOICE INTAKE PARSING
    # -------------------------------------------------------------------------
    def parse_multilingual_intake(
        self,
        transcript: str,
        language: str = "bn"
    ) -> List[Dict[str, Any]]:
        """
        Extracts canonical Indian food items, quantities, and estimated carbs from spoken transcripts using Groq Llama.
        """
        prompt = f"""You are an expert Indian clinical dietitian and linguist powered by Groq Llama.
Extract all consumed food and drink items from this user transcript spoken in {language} (or mixed English/native):
"{transcript}"

Standard Indian Reference Carbs:
- 1 Roti / Chapati: 15g carbs
- 1 bowl / katori Rice (bhaat / ভাত / சாதம்): 45g carbs
- 1 katori Dal (দাল / ডাল / பருப்பு): 15g carbs
- 1 Idli: 12g carbs (3 Idlis = 36g)
- 1 Plain Dosa: 30g carbs
- 1 Samosa: 25g carbs
- 1 cup Chai with sugar: 12g carbs (without sugar: 3g)
- 1 Paratha: 30-35g carbs
- 1 bowl Khichdi: 40g carbs

Output strictly a JSON array of objects:
[
  {{
    "name": "Standard English name",
    "native_name": "Name in Bengali/Hindi/Tamil script if applicable",
    "quantity": 2.0,
    "unit": "pieces or bowls or cups",
    "estimated_carbs_grams": 30.0
  }}
]
No other commentary or markdown formatting. Valid JSON array only."""

        res = self.call_llm(
            messages=[
                {"role": "system", "content": "You are an Indian clinical nutrition parser. Return JSON array only."},
                {"role": "user", "content": prompt}
            ],
            response_json=False
        )

        if res:
            try:
                clean = re.sub(r"^```(?:json)?\s*", "", res.strip(), flags=re.MULTILINE)
                clean = re.sub(r"```$", "", clean.strip(), flags=re.MULTILINE)
                data = json.loads(clean)
                if isinstance(data, list):
                    return data
                elif isinstance(data, dict) and "items" in data:
                    return data["items"]
            except Exception as e:
                print(f"Error parsing Groq Llama food extraction: {e}")
        return []

    # -------------------------------------------------------------------------
    # 4. PATIENT MULTILINGUAL SUMMARY TRANSLATION
    # -------------------------------------------------------------------------
    def generate_patient_friendly_summary(
        self,
        clinical_summary: str,
        target_language: str = "bn"
    ) -> Optional[str]:
        """
        Translates executive summary into empathetic, culturally appropriate patient advice.
        """
        lang_names = {
            "bn": "Bengali (বাংলা)",
            "hi": "Hindi (हिन्दी)",
            "ta": "Tamil (தமிழ்)",
            "te": "Telugu (తెలుగు)",
            "en": "English"
        }
        lang_label = lang_names.get(target_language, "Bengali (বাংলা)")

        prompt = f"""You are a caring clinical communicator powered by Groq Llama.
Translate this clinical summary into warm, clear, and reassuring patient-friendly language in {lang_label}:
"{clinical_summary}"

Constraints:
- Use natural native phrasing, not mechanical literal translation.
- Emphasize hydration, post-meal light walking, and monitoring glucose.
- Keep it concise (2-3 sentences)."""

        res = self.call_llm(
            messages=[
                {"role": "system", "content": f"You are a medical translator into {lang_label}."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            max_tokens=300
        )
        return res.strip() if res else None

# Singleton instance
groq_llama_service = GroqLlamaService()
