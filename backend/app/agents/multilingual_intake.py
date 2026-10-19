import re
import uuid
from typing import Dict, Any, List, Optional, Tuple
from ..schemas.agent import (
    MultilingualIntakePayload,
    MultilingualIntakeResult,
    CanonicalMealItem,
    MealEventInput
)
from ..services.multilingual_service import MultilingualService
from ..config import GEMINI_API_KEY, GEMINI_MODEL, GROQ_API_KEY, GROQ_MODEL, SARVAM_API_KEY

# Versioned Indian Food Nutrition Database
# Baseline carbs in grams for standard serving units (medium portion)
INDIAN_FOOD_NUTRITION_CATALOG: Dict[str, Dict[str, Any]] = {
    "roti": {
        "canonical": "roti",
        "default_unit": "piece",
        "carbs_per_unit": 15.0,
        "glycemic_index": "medium",
        "synonyms": {
            "en": ["roti", "rotis", "chapati", "chapatis", "phulka", "fulka"],
            "hi": ["रोटी", "रोटियां", "चपाती", "फुल्का"],
            "bn": ["রুটি", "হাতে গড়া রুটি"],
            "ta": ["ரொட்டி", "சப்பாத்தி"],
            "te": ["రొట్టె", "చపాతీ"],
            "mr": ["पोळी", "चपाती", "रोटी"],
            "gu": ["રોટલી", "ચપાતી"],
            "kn": ["ರೊಟ್ಟಿ", "ಚಪಾತಿ"],
            "ml": ["റൊട്ടി", "ചപ്പാത്തി"],
            "pa": ["ਰੋਟੀ", "ਫੁਲਕਾ"],
            "or": ["ରୁଟି"],
            "as": ["ৰুটি"],
            "ur": ["روٹی", "چپاتی"]
        }
    },
    "rice": {
        "canonical": "rice",
        "default_unit": "plate",
        "carbs_per_unit": 45.0,
        "glycemic_index": "high",
        "synonyms": {
            "en": ["rice", "white rice", "brown rice", "steamed rice"],
            "hi": ["चावल", "भात"],
            "bn": ["ভাত", "চাল"],
            "ta": ["சாதம்", "சாதமும்", "சோறு", "சோறும்"],
            "te": ["అన్నం"],
            "mr": ["भात"],
            "gu": ["ભાત"],
            "kn": ["ಅನ್ನ"],
            "ml": ["ചോറ്"],
            "pa": ["ਚੌਲ"],
            "or": ["ଭାତ"],
            "as": ["ভাত"],
            "ur": ["چاول"]
        }
    },
    "dal": {
        "canonical": "dal",
        "default_unit": "bowl",
        "carbs_per_unit": 15.0,
        "glycemic_index": "low-medium",
        "synonyms": {
            "en": ["dal", "daal", "lentil", "lentil soup", "parippu", "pappu"],
            "hi": ["दाल"],
            "bn": ["ডাল", "মসুর ডাল", "মুগ ডাল"],
            "ta": ["பருப்பு", "பருப்பும்"],
            "te": ["పప్పు"],
            "mr": ["डाळ", "वरण"],
            "gu": ["દાળ"],
            "kn": ["ಬೇಳೆ"],
            "ml": ["പരിപ്പ്", "പരിപ്പും"],
            "pa": ["ਦਾਲ"],
            "or": ["ଡାଲି"],
            "as": ["দাইল"],
            "ur": ["دال"]
        }
    },
    "sambar": {
        "canonical": "sambar",
        "default_unit": "bowl",
        "carbs_per_unit": 14.0,
        "glycemic_index": "medium",
        "synonyms": {
            "en": ["sambar", "sambhar", "saaru"],
            "hi": ["सांबर"],
            "bn": ["সাম্বার"],
            "ta": ["சாம்பார்", "சாம்பாரும்"],
            "te": ["సాంబార్", "చారు"],
            "mr": ["सांबार"],
            "gu": ["સંભાર"],
            "kn": ["ಸಾರು", "ಸಾಂಬಾರ್"],
            "ml": ["സാമ്പார்", "സാമ്പാറും"],
            "pa": ["ਸਾਂਭਰ"],
            "or": ["ସାମ୍ବାର"],
            "as": ["চাম্বাৰ"],
            "ur": ["سانبھر"]
        }
    },
    "sabzi": {
        "canonical": "sabzi",
        "default_unit": "bowl",
        "carbs_per_unit": 10.0,
        "glycemic_index": "low",
        "synonyms": {
            "en": ["sabzi", "sabji", "curry", "vegetable", "vegetables", "tarkari"],
            "hi": ["सब्जी", "तरकारी"],
            "bn": ["তরকারি", "সবজি"],
            "ta": ["பொரியல்", "கூட்டு"],
            "te": ["కూర"],
            "mr": ["भाजी"],
            "gu": ["શાક"],
            "kn": ["ಪಲ್ಯ"],
            "ml": ["തോരൻ", "കറി"],
            "pa": ["ਸਬਜ਼ੀ"],
            "or": ["ତରକାରୀ"],
            "as": ["তৰকাৰী"],
            "ur": ["سبزی"]
        }
    },
    "idli": {
        "canonical": "idli",
        "default_unit": "piece",
        "carbs_per_unit": 12.0,
        "glycemic_index": "medium-high",
        "synonyms": {
            "en": ["idli", "idlis", "steamed rice cake"],
            "hi": ["इडली"],
            "bn": ["ইডলি"],
            "ta": ["இட்லி"],
            "te": ["ఇడ్లీ"],
            "mr": ["इडली"],
            "gu": ["ઇડલી"],
            "kn": ["ಇಡ್ಲಿ"],
            "ml": ["ഇഡ്ഡലി"],
            "pa": ["ਇਡਲੀ"],
            "or": ["ଇଡଲି"],
            "as": ["ইডলি"],
            "ur": ["اٹلی"]
        }
    },
    "dosa": {
        "canonical": "dosa",
        "default_unit": "piece",
        "carbs_per_unit": 32.0,
        "glycemic_index": "high",
        "synonyms": {
            "en": ["dosa", "masala dosa", "plain dosa", "crispy crepe"],
            "hi": ["डोसा", "मसाला डोसा"],
            "bn": ["দোসা", "মশলা দোসা"],
            "ta": ["தோசை", "மசால் தோசை"],
            "te": ["దోశ", "మసాలా దోశ"],
            "mr": ["डोसा"],
            "gu": ["ઢોંસા"],
            "kn": ["ದೋಸೆ"],
            "ml": ["ദോശ"],
            "pa": ["ਡੋਸਾ"],
            "or": ["ଦୋସା"],
            "as": ["দোচা"],
            "ur": ["ڈوسا"]
        }
    },
    "paratha": {
        "canonical": "paratha",
        "default_unit": "piece",
        "carbs_per_unit": 32.0,
        "glycemic_index": "high",
        "synonyms": {
            "en": ["paratha", "aloo paratha", "paneer paratha", "parotha"],
            "hi": ["पराठा", "आलू पराठा", "पनीर पराठा"],
            "bn": ["পরোটা"],
            "ta": ["பரோட்டா"],
            "te": ["పరోటా"],
            "mr": ["परांठा"],
            "gu": ["પરોઠા"],
            "kn": ["ಪರೋಟ"],
            "ml": ["പൊറോട്ട"],
            "pa": ["ਪਰੌਂਠਾ"],
            "or": ["ପରଟା"],
            "as": ["পৰঠা"],
            "ur": ["پراٹھا"]
        }
    },
    "khichdi": {
        "canonical": "khichdi",
        "default_unit": "bowl",
        "carbs_per_unit": 40.0,
        "glycemic_index": "medium",
        "synonyms": {
            "en": ["khichdi", "khichuri", "pongal"],
            "hi": ["खिचड़ी"],
            "bn": ["খিচুড়ি"],
            "ta": ["பொங்கல்", "கிச்சடி"],
            "te": ["ఖిచ్డీ", "పొంగలి"],
            "mr": ["खिचडी"],
            "gu": ["ખીચડી"],
            "kn": ["ಖಿಚಡಿ"],
            "ml": ["കിച്ച്ഡി"],
            "pa": ["ਖਿਚੜੀ"],
            "or": ["ଖେଚୁଡ଼ି"],
            "as": ["খিচিৰি"],
            "ur": ["کھچڑی"]
        }
    },
    "poha": {
        "canonical": "poha",
        "default_unit": "plate",
        "carbs_per_unit": 35.0,
        "glycemic_index": "high",
        "synonyms": {
            "en": ["poha", "flattened rice", "aval", "atukulu"],
            "hi": ["पोहा"],
            "bn": ["চিঁড়ে", "চিঁড়ের পোলাও"],
            "ta": ["அவல்"],
            "te": ["అటుకులు"],
            "mr": ["पोहे"],
            "gu": ["પૌંઆ"],
            "kn": ["ಅವಲಕ್ಕಿ"],
            "ml": ["അവൽ"],
            "pa": ["ਪੋਹਾ"],
            "or": ["ଚୁଡ଼ା"],
            "as": ["চিৰা"],
            "ur": ["پوہا"]
        }
    },
    "upma": {
        "canonical": "upma",
        "default_unit": "plate",
        "carbs_per_unit": 32.0,
        "glycemic_index": "medium-high",
        "synonyms": {
            "en": ["upma", "uppittu"],
            "hi": ["उपमा"],
            "bn": ["উপমা"],
            "ta": ["உப்புமா"],
            "te": ["ఉప్మా"],
            "mr": ["उपमा"],
            "gu": ["ઉપમા"],
            "kn": ["ಉಪ್ಪಿಟ್ಟು"],
            "ml": ["ഉപ്പുമാവ്"],
            "pa": ["ਉਪਮਾ"],
            "or": ["ଉପମା"],
            "as": ["উপমা"],
            "ur": ["اپما"]
        }
    },
    "curd": {
        "canonical": "curd",
        "default_unit": "bowl",
        "carbs_per_unit": 6.0,
        "glycemic_index": "low",
        "synonyms": {
            "en": ["curd", "yogurt", "dahi", "thayir", "perugu", "mosaru"],
            "hi": ["दही"],
            "bn": ["দই"],
            "ta": ["தயிர்"],
            "te": ["పెరుగు"],
            "mr": ["दही"],
            "gu": ["દહીં"],
            "kn": ["ಮೊಸರು"],
            "ml": ["തൈര്"],
            "pa": ["ਦਹੀਂ"],
            "or": ["ଦହି"],
            "as": ["দৈ"],
            "ur": ["دہی"]
        }
    },
    "tea_chai": {
        "canonical": "tea_chai",
        "default_unit": "cup",
        "carbs_per_unit": 12.0,
        "glycemic_index": "high",
        "synonyms": {
            "en": ["tea", "chai", "sweet tea", "milk tea"],
            "hi": ["चाय"],
            "bn": ["চা"],
            "ta": ["டீ", "தேநீர்"],
            "te": ["టీ", "చాయ్"],
            "mr": ["चहा"],
            "gu": ["ચા"],
            "kn": ["ಚಹಾ"],
            "ml": ["ചായ"],
            "pa": ["ਚਾਹ"],
            "or": ["ଚାହା"],
            "as": ["চাহ"],
            "ur": ["چائے"]
        }
    },
    "samosa": {
        "canonical": "samosa",
        "default_unit": "piece",
        "carbs_per_unit": 32.0,
        "glycemic_index": "high",
        "synonyms": {
            "en": ["samosa", "singara"],
            "hi": ["समोसा"],
            "bn": ["সিঙাড়া", "সমোসা"],
            "ta": ["சமோசா"],
            "te": ["సమోసా"],
            "mr": ["समोसा"],
            "gu": ["સમોસા"],
            "kn": ["ಸಮೋಸ"],
            "ml": ["സമോസ"],
            "pa": ["ਸਮੋਸਾ"],
            "or": ["ସିଙ୍ଗଡ଼ା"],
            "as": ["চিংৰা"],
            "ur": ["سموسہ"]
        }
    },
    "biryani": {
        "canonical": "biryani",
        "default_unit": "plate",
        "carbs_per_unit": 60.0,
        "glycemic_index": "high",
        "synonyms": {
            "en": ["biryani", "veg biryani", "chicken biryani"],
            "hi": ["बिरयानी"],
            "bn": ["বিরিয়ানি"],
            "ta": ["பிரியாணி"],
            "te": ["బిర్యానీ"],
            "mr": ["बिर्याणी"],
            "gu": ["બિરયાની"],
            "kn": ["ಬಿರಿಯಾನಿ"],
            "ml": ["ബിരിയാണി"],
            "pa": ["ਬਿਰਯਾਨੀ"],
            "or": ["ବିରିୟାନି"],
            "as": ["বিৰিয়ানী"],
            "ur": ["بریانی"]
        }
    }
}

# Number words mapped to float quantities
NUMBER_WORDS: Dict[str, float] = {
    # English
    "half": 0.5, "one": 1.0, "two": 2.0, "three": 3.0, "four": 4.0, "five": 5.0,
    # Hindi
    "आधा": 0.5, "आधे": 0.5, "डेढ़": 1.5, "एक": 1.0, "दो": 2.0, "तीन": 3.0, "चार": 4.0, "पांच": 5.0,
    # Bengali
    "আধ": 0.5, "আধা": 0.5, "দেড়": 1.5, "এক": 1.0, "একটি": 1.0, "দুই": 2.0, "দুটো": 2.0, "তিন": 3.0, "তিনটি": 3.0, "চার": 4.0, "পাঁচ": 5.0,
    # Tamil
    "அரை": 0.5, "ஒன்று": 1.0, "இரண்டு": 2.0, "மூன்று": 3.0, "நான்கு": 4.0,
    # Telugu
    "అర": 0.5, "ఒకటి": 1.0, "ఒక": 1.0, "రెండు": 2.0, "మూడు": 3.0, "నాలుగు": 4.0,
    # Marathi
    "अर्धा": 0.5, "अर्ध्या": 0.5, "एक": 1.0, "दोन": 2.0, "तीन": 3.0, "चार": 4.0,
    # Gujarati
    "અડધો": 0.5, "અડધા": 0.5, "એક": 1.0, "બે": 2.0, "ત્રણ": 3.0,
    # Kannada
    "ಅರ್ಧ": 0.5, "ಒಂದು": 1.0, "ಎರಡು": 2.0, "ಮೂರು": 3.0,
    # Malayalam
    "അര": 0.5, "ഒന്ന്": 1.0, "രണ്ട്": 2.0, "മൂന്ന്": 3.0,
    # Romanized / Hinglish
    "aadha": 0.5, "adhe": 0.5, "ek": 1.0, "do": 2.0, "teen": 3.0, "chaar": 4.0
}

# Portion size adjustments
PORTION_MULTIPLIERS = {
    "small": 0.75,
    "medium": 1.0,
    "large": 1.5
}

class MultilingualClinicalIntakeAgent:
    """
    Multilingual Clinical Intake Agent:
    Parses conversational native-language speech or text into typed, validated clinical meal schemas.
    Applies versioned Indian food composition tables, portion sizing, uncertainty detection,
    and localized patient confirmation.
    """
    NAME = "MultilingualClinicalIntakeAgent"

    def __init__(self):
        self.multilingual_service = MultilingualService()

    def process_intake(
        self,
        payload: MultilingualIntakePayload,
        patient_preferred_language: Optional[str] = None
    ) -> MultilingualIntakeResult:
        intake_id = str(uuid.uuid4())
        raw_text = (payload.spoken_or_written_text or "").strip()
        
        # 1. Determine or detect language
        if payload.language and payload.language != "auto":
            lang_code = payload.language
            lang_info = self.multilingual_service.get_language_info(lang_code)
            confidence = 0.95
        elif patient_preferred_language and patient_preferred_language != "auto" and not raw_text:
            lang_code = patient_preferred_language
            lang_info = self.multilingual_service.get_language_info(lang_code)
            confidence = 0.90
        else:
            detection = self.multilingual_service.detect_language(raw_text)
            lang_code = detection.detected_language
            lang_info = self.multilingual_service.get_language_info(lang_code)
            confidence = detection.confidence

        # If user passed structured meal event directly, integrate it
        if payload.meal_event:
            return self._from_direct_meal_event(
                intake_id=intake_id,
                meal_event=payload.meal_event,
                lang_code=lang_code,
                lang_info=lang_info,
                portion_size=payload.portion_size or "medium"
            )

        # 2. Extract Entities from speech / text
        items, uncertain_fields = self._extract_food_items(raw_text, lang_code)
        
        # 3. Extract Time Elapsed
        minutes_ago, time_uncertain = self._extract_time_elapsed(raw_text, payload.minutes_ago)
        if time_uncertain:
            uncertain_fields.append("time_since_meal_minutes")

        # 4. Portion Size
        portion_size = payload.portion_size
        if not portion_size:
            portion_size, portion_uncertain = self._extract_portion_size(raw_text)
            if portion_uncertain:
                uncertain_fields.append("portion_size")

        portion_mult = PORTION_MULTIPLIERS.get(portion_size, 1.0)

        # 5. Calculate estimated carbs
        total_estimated_carbs = sum(item.estimated_carbs_grams for item in items) * portion_mult
        
        # If no items found via catalog, attempt Gemini 2.5 Flash extraction
        if not items:
            gemini_items = self._gemini_extract_foods(raw_text, lang_code)
            if gemini_items:
                items = gemini_items
                total_estimated_carbs = sum(item.estimated_carbs_grams for item in items) * portion_mult

        # If still no items found, default to generic Indian meal baseline with uncertainty flag
        if not items:
            uncertain_fields.append("meal_items")
            items = [
                CanonicalMealItem(
                    canonical_food="mixed_indian_meal",
                    name_localized=raw_text or "General Meal",
                    quantity=1.0,
                    unit="plate",
                    carbs_per_unit_grams=45.0,
                    estimated_carbs_grams=45.0
                )
            ]
            total_estimated_carbs = 45.0 * portion_mult

        # 6. Format localized patient confirmation
        item_labels = [
            f"{int(it.quantity) if it.quantity.is_integer() else it.quantity} {it.name_localized or it.canonical_food}"
            for it in items
        ]
        written_confirm, spoken_confirm = self.multilingual_service.format_confirmation_prompt(
            language=lang_code,
            item_labels=item_labels,
            minutes_ago=minutes_ago
        )

        # 7. Sarvam AI Translation so Attending Doctor can understand patient's native meal entry
        english_translation = self._translate_to_english_for_doctor(raw_text, lang_code, items, minutes_ago)

        return MultilingualIntakeResult(
            intake_id=intake_id,
            detected_language=lang_code,
            language_name=lang_info["name"],
            confidence=confidence,
            original_text=raw_text,
            english_translation=english_translation,
            provider="sarvam_ai",
            intent="meal_report",
            meal_items=items,
            time_since_meal_minutes=minutes_ago,
            reported_carbohydrate_grams=None,
            estimated_carbohydrate_grams=round(total_estimated_carbs, 1),
            portion_size=portion_size,
            uncertain_fields=list(set(uncertain_fields)),
            requires_confirmation=True,
            confirmation_prompt_localized=written_confirm,
            confirmation_prompt_spoken=spoken_confirm,
            status="awaiting_confirmation"
        )

    def _from_direct_meal_event(
        self,
        intake_id: str,
        meal_event: MealEventInput,
        lang_code: str,
        lang_info: Dict[str, Any],
        portion_size: str
    ) -> MultilingualIntakeResult:
        """Handles visual or structured meal event input."""
        items, _ = self._extract_food_items(meal_event.meal_description, lang_code)
        portion_mult = PORTION_MULTIPLIERS.get(portion_size, 1.0)
        
        if items:
            est_carbs = sum(it.estimated_carbs_grams for it in items) * portion_mult
        else:
            est_carbs = (meal_event.carbs_grams or 45.0) * portion_mult
            items = [
                CanonicalMealItem(
                    canonical_food="meal",
                    name_localized=meal_event.meal_description,
                    quantity=1.0,
                    unit="serving",
                    carbs_per_unit_grams=est_carbs,
                    estimated_carbs_grams=est_carbs
                )
            ]

        if meal_event.carbs_grams is not None:
            est_carbs = meal_event.carbs_grams

        item_labels = [f"{it.name_localized or it.canonical_food}" for it in items]
        written, spoken = self.multilingual_service.format_confirmation_prompt(
            lang_code, item_labels, meal_event.minutes_ago
        )

        english_translation = self._translate_to_english_for_doctor(meal_event.meal_description, lang_code, items, meal_event.minutes_ago)

        return MultilingualIntakeResult(
            intake_id=intake_id,
            detected_language=lang_code,
            language_name=lang_info["name"],
            confidence=0.98,
            original_text=meal_event.meal_description,
            english_translation=english_translation,
            provider="sarvam_ai",
            intent="meal_report",
            meal_items=items,
            time_since_meal_minutes=meal_event.minutes_ago,
            reported_carbohydrate_grams=meal_event.carbs_grams,
            estimated_carbohydrate_grams=round(est_carbs, 1),
            portion_size=portion_size,
            uncertain_fields=[],
            requires_confirmation=True,
            confirmation_prompt_localized=written,
            confirmation_prompt_spoken=spoken,
            status="awaiting_confirmation"
        )

    def _translate_to_english_for_doctor(self, text: str, lang_code: str, items: List[CanonicalMealItem], minutes_ago: int) -> str:
        """
        Translates patient's voice or text intake to clinical English via Sarvam AI Translate,
        enabling the attending doctor to accurately understand the patient's submitted meal.
        """
        clean_text = (text or "").strip()
        if SARVAM_API_KEY and clean_text:
            try:
                import requests
                from ..services.speech_service import SARVAM_LANG_MAP
                sarvam_src = SARVAM_LANG_MAP.get(lang_code, "unknown")
                if sarvam_src != "en-IN":
                    res = requests.post(
                        "https://api.sarvam.ai/translate",
                        headers={
                            "api-subscription-key": SARVAM_API_KEY,
                            "Content-Type": "application/json"
                        },
                        json={
                            "input": clean_text,
                            "source_language_code": sarvam_src if sarvam_src != "unknown" else "bn-IN",
                            "target_language_code": "en-IN",
                            "mode": "formal"
                        },
                        timeout=5
                    )
                    if res.status_code == 200:
                        trans = res.json().get("translated_text", "").strip()
                        if trans:
                            return trans
            except Exception as e:
                print(f"MultilingualClinicalIntakeAgent: Sarvam translate error: {e}")

        # Fallback synthesized clinical English summary
        item_desc = ", ".join(f"{int(it.quantity) if it.quantity.is_integer() else it.quantity} {it.canonical_food}" for it in items)
        return f"Patient consumed {item_desc} approximately {minutes_ago} minutes ago."

    def _extract_food_items(self, text: str, lang_code: str) -> Tuple[List[CanonicalMealItem], List[str]]:
        """Extracts canonical food items with quantities and units across Indian languages."""
        if not text:
            return [], ["meal_items"]

        extracted: List[CanonicalMealItem] = []
        uncertain_fields: List[str] = []
        text_lower = text.lower()

        # Iterate through catalog
        for food_key, info in INDIAN_FOOD_NUTRITION_CATALOG.items():
            matched_synonym = None
            
            # Check synonyms in all languages
            for syn_lang, syn_list in info["synonyms"].items():
                for syn in syn_list:
                    # Match word boundary for English/Latin or direct substring for Indic
                    syn_lower = syn.lower()
                    if re.search(r"(?:\b|\s|^)" + re.escape(syn_lower) + r"(?:\b|\s|$|[।.,!?])", text_lower):
                        matched_synonym = syn
                        break
                    elif any(c > '\u007f' for c in syn) and syn in text:
                        matched_synonym = syn
                        break
                if matched_synonym:
                    break

            if matched_synonym:
                # Look for quantity before the matched word
                qty, qty_uncertain = self._extract_item_quantity(text, matched_synonym)
                if qty_uncertain:
                    uncertain_fields.append(f"quantity_{food_key}")

                carbs_per_unit = info["carbs_per_unit"]
                extracted.append(
                    CanonicalMealItem(
                        canonical_food=food_key,
                        name_localized=matched_synonym,
                        quantity=qty,
                        unit=info["default_unit"],
                        carbs_per_unit_grams=carbs_per_unit,
                        estimated_carbs_grams=round(qty * carbs_per_unit, 1)
                    )
                )

        return extracted, uncertain_fields

    def _gemini_extract_foods(self, text: str, lang_code: str) -> Optional[List[CanonicalMealItem]]:
        """Invokes Gemini 2.5 Flash for natural food extraction when regex finds no items."""
        if not GEMINI_API_KEY or not text or len(text.strip()) < 3:
            return None
        try:
            import json
            import google.generativeai as genai
            genai.configure(api_key=GEMINI_API_KEY)
            model = genai.GenerativeModel(GEMINI_MODEL or "gemini-2.5-flash")
            prompt = (
                f"You are a clinical nutrition parser. Extract all Indian food items and quantities from this patient utterance ({lang_code}):\n"
                f"'{text}'\n\n"
                "Return ONLY a valid JSON list of objects without markdown formatting:\n"
                "[{\"food\": \"roti\", \"quantity\": 2.0, \"unit\": \"piece\", \"carbs_g\": 30.0}]"
            )
            res = model.generate_content(prompt)
            txt = res.text.strip()
            if "```json" in txt:
                txt = txt.split("```json")[1].split("```")[0].strip()
            elif "```" in txt:
                txt = txt.split("```")[1].split("```")[0].strip()
            data = json.loads(txt)
            if isinstance(data, list) and len(data) > 0:
                parsed = []
                for d in data:
                    c_food = str(d.get("food", "meal")).lower().replace(" ", "_")
                    qty = float(d.get("quantity", 1.0))
                    unit = str(d.get("unit", "serving"))
                    carbs = float(d.get("carbs_g", 30.0))
                    parsed.append(CanonicalMealItem(
                        canonical_food=c_food,
                        name_localized=str(d.get("food", c_food)),
                        quantity=qty,
                        unit=unit,
                        carbs_per_unit_grams=round(carbs / qty, 1) if qty > 0 else carbs,
                        estimated_carbs_grams=round(carbs, 1)
                    ))
                return parsed
        except Exception:
            pass
        return None

    def _extract_item_quantity(self, text: str, food_word: str) -> Tuple[float, bool]:
        """Looks for numbers or number words preceding the food word."""
        # Split text before the food word
        idx = text.find(food_word)
        if idx == -1:
            idx = text.lower().find(food_word.lower())

        if idx > 0:
            window = text[max(0, idx - 30):idx].strip()

            # Strip time expressions from window so "आधे घंटे पहले" / "half an hour ago" doesn't get picked up as quantity
            time_patterns = [
                r"(?:आधे|आधा)\s+घंटे?\s*(?:पहले)?",
                r"(?:আধ|আধা)\s+ঘণ্টা?\s*(?:আগে)?",
                r"half\s+an?\s+hour\s*(?:ago|pehle)?",
                r"அரை\s+மணி\s*(?:நேரத்திற்கு\s+முன்பு)?",
                r"అరగంట\s*(?:క్రితం)?",
                r"अर्ध्या\s+तासापूर्वी",
                r"અડધા\s+કલાક\s*(?:પહેલાં)?",
                r"ಅರ್ಧ\s+ಗಂಟೆ\s*(?:ಹಿಂದೆ)?",
                r"അര\s+മണിക്കൂർ\s*(?:മുമ്പ്)?"
            ]
            for tp in time_patterns:
                window = re.sub(tp, "", window, flags=re.IGNORECASE).strip()

            # 1. Search for digits (e.g. 2, 3, 2.5) or Indic numerals (e.g. ২, २, ௨)
            digit_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:ti|ta|piece|pieces|cup|cups|katori|plate|bowl|বাটি|কাপ|पीस|कटोरी)?\s*$", window)
            if digit_match:
                try:
                    return float(digit_match.group(1)), False
                except ValueError:
                    pass

            # Indic digits
            indic_digits = {"১": 1, "২": 2, "৩": 3, "৪": 4, "৫": 5, "१": 1, "२": 2, "३": 3, "४": 4, "५": 5, "௨": 2, "௩": 3}
            for ch, val in indic_digits.items():
                if ch in window:
                    return float(val), False

            # 2. Check tokens from right to left (closest word right before food word!)
            tokens = [w for w in re.split(r"[\s,।]+", window) if w]
            conjunctions = {
                "and", "&", "+", "aur", "aurr", "और", "आर", "আর", "এবং", "ও",
                "மற்றும்", "உடன்", "మరియు", "తో", "आणि", "व", "અને", "ಮತ್ತು", "കൂടാതെ", "te", "ਤੇ"
            }
            for tok in reversed(tokens):
                tok_clean = tok.lower().strip()
                if tok_clean in conjunctions:
                    break
                # If we encounter another canonical food synonym, stop looking further back
                is_other_food = any(
                    tok_clean == syn.lower()
                    for f_info in INDIAN_FOOD_NUTRITION_CATALOG.values()
                    for syn_list in f_info["synonyms"].values()
                    for syn in syn_list
                )
                if is_other_food:
                    break
                if tok_clean in NUMBER_WORDS:
                    return NUMBER_WORDS[tok_clean], False

        # Default quantity is 1 with uncertainty flag
        return 1.0, True

    def _extract_time_elapsed(self, text: str, explicit_mins: Optional[int]) -> Tuple[int, bool]:
        """Extracts minutes since meal, with support for half an hour, 1 hour, native time phrases."""
        if explicit_mins is not None and 0 <= explicit_mins <= 480:
            return explicit_mins, False

        if not text:
            return 30, True

        text_lower = text.lower()

        # Common Half-hour phrases across languages
        half_hour_phrases = [
            "আধ ঘণ্টা", "আধ ঘন্টা", "আধঘণ্টা", "আধা ঘন্টা",
            "आधे घंटे", "आधा घंटा", "आधे घण्टे",
            "அரை மணி", "அரை மணி நேரம்",
            "అరగంట", "అర గంట",
            "अर्ध्या तासापूर्वी", "अर्धा तास",
            "અડધા કલાક", "અડધો કલાક",
            "ಅರ್ಧ ಗಂಟೆ",
            "അര മണിക്കൂർ",
            "ਅੱਧਾ ਘੰਟਾ",
            "half an hour", "half hour", "30 mins", "30 minutes", "30 min",
            "aadha ghanta", "aadhe ghante", "half an hour pehle"
        ]
        if any(p in text_lower for p in half_hour_phrases):
            return 30, False

        # One hour phrases
        one_hour_phrases = [
            "এক ঘণ্টা", "এক ঘন্টা", "एक घंटा", "एक घंटे", "ഒരു മണിക്കൂർ", "ಒಂದು ಗಂಟೆ",
            "ஒரு மணி", "గంట క్రితం", "एका तासापूर्वी", "એક કલાક", "one hour", "1 hour", "1 hr", "60 mins"
        ]
        if any(p in text_lower for p in one_hour_phrases):
            return 60, False

        # Two hours
        two_hour_phrases = ["দুই ঘণ্টা", "दो घंटे", "இரண்டு மணி", "രണ്ട് മണിക്കൂർ", "2 hours", "two hours", "120 mins"]
        if any(p in text_lower for p in two_hour_phrases):
            return 120, False

        # Numeric minutes: e.g. "40 minutes ago", "40 মিনিট আগে", "15 मिनट पहले"
        min_match = re.search(r"(\d+)\s*(?:minutes?|mins?|min|মিনিট|मिनट|நிமிடம்|నిమిషాల|ಮಿನಿಟ್|മിനിറ്റ്)", text_lower)
        if min_match:
            try:
                mins = int(min_match.group(1))
                if 0 <= mins <= 480:
                    return mins, False
            except ValueError:
                pass

        # "Just now" or "a little while ago"
        just_now_phrases = ["একটু আগে", "এখনই", "अभी", "कुछ देर पहले", "சற்று முன்பு", "ఇప్పుడే", "just now", "recently"]
        if any(p in text_lower for p in just_now_phrases):
            return 15, False

        # If not specified, default to 30 mins with uncertainty flag
        return 30, True

    def _extract_portion_size(self, text: str) -> Tuple[str, bool]:
        """Extracts portion size: small, medium, or large."""
        if not text:
            return "medium", True

        text_lower = text.lower()
        small_phrases = ["small", "chhota", "chhoto", "kam", "chhoti", "कम", "ছোট", "சின்ன", "చిన్న", "लहान", "થોડું"]
        large_phrases = ["large", "bada", "boro", "zyada", "বেশি", "बड़ा", "பெரிய", "పెద్ద", "मोठा", "ભારે"]

        if any(re.search(r"(?:\b|\s|^)" + re.escape(p) + r"(?:\b|\s|$)", text_lower) for p in small_phrases):
            return "small", False
        if any(re.search(r"(?:\b|\s|^)" + re.escape(p) + r"(?:\b|\s|$)", text_lower) for p in large_phrases):
            return "large", False

        return "medium", True

    def _gemini_extract_foods(self, raw_text: str, lang_code: str) -> List[CanonicalMealItem]:
        """
        Extracts and estimates nutritional carb values for uncatalogued or regional
        Indian dishes from multilingual natural text using Groq (Primary) or Gemini (Fallback).
        """
        if not raw_text or (not GROQ_API_KEY and not GEMINI_API_KEY):
            return []

        prompt = f"""You are an expert Indian clinical dietitian specializing in diabetes care.
Analyze the following patient meal description in language '{lang_code}':
"{raw_text}"

Extract all food items mentioned. For each food item, provide:
1. canonical_food: a standard English name (e.g. "masoor_dal", "jowar_bhakri", "sambhar")
2. name_localized: original or recognizable name in user's language
3. quantity: float estimated quantity (default 1.0)
4. unit: serving unit (e.g. "piece", "bowl", "cup", "plate", "glass")
5. carbs_per_unit_grams: estimated carbohydrates per single serving unit in grams (float)
6. estimated_carbs_grams: quantity * carbs_per_unit_grams (float)

Respond STRICTLY with a valid JSON array of objects with the exact keys:
[
  {{
    "canonical_food": "string",
    "name_localized": "string",
    "quantity": 1.0,
    "unit": "string",
    "carbs_per_unit_grams": 20.0,
    "estimated_carbs_grams": 20.0
  }}
]
No other text, markdown, or commentary. Only the raw JSON array.
"""

        text = ""

        # 1. Primary: Groq Llama Service
        try:
            from ..llm.groq_service import groq_llama_service
            parsed_foods = groq_llama_service.parse_multilingual_intake(user_transcript, language)
            if parsed_foods:
                return parsed_foods
        except Exception as e:
            print(f"Info: Groq Llama intake extraction fallback ({e})")

        # 2. Secondary: Groq direct fallback
        if GROQ_API_KEY:
            try:
                from groq import Groq
                client = Groq(api_key=GROQ_API_KEY)
                model_name = GROQ_MODEL or "llama-3.3-70b-versatile"
                completion = client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": "You are an expert Indian clinical dietitian. Respond strictly with raw JSON array."},
                        {"role": "user", "content": prompt}
                    ],
                    model=model_name,
                    temperature=0.1
                )
                text = (completion.choices[0].message.content or "").strip()
            except Exception as e:
                print(f"Info: Groq extraction fallback to Gemini ({e})")
                text = ""

        # 2. Secondary Fallback: Gemini
        if not text and GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=GEMINI_API_KEY)
                model = genai.GenerativeModel(GEMINI_MODEL or "gemini-2.5-flash")
                response = model.generate_content(prompt)
                text = (response.text or "").strip()
            except Exception as e:
                print(f"Warning: Gemini food extraction fallback ({e})")
                text = ""

        if not text:
            return []

        try:
            import json
            if text.startswith("```"):
                text = re.sub(r"^```(?:json)?\s*", "", text)
                text = re.sub(r"\s*```$", "", text)

            parsed = json.loads(text)
            if isinstance(parsed, list):
                items = []
                for p in parsed:
                    if isinstance(p, dict) and "canonical_food" in p:
                        items.append(
                            CanonicalMealItem(
                                canonical_food=str(p.get("canonical_food", "food_item")),
                                name_localized=str(p.get("name_localized", raw_text)),
                                quantity=float(p.get("quantity", 1.0)),
                                unit=str(p.get("unit", "serving")),
                                carbs_per_unit_grams=float(p.get("carbs_per_unit_grams", 30.0)),
                                estimated_carbs_grams=float(p.get("estimated_carbs_grams", 30.0))
                            )
                        )
                return items
        except Exception as e:
            pass
        return []


