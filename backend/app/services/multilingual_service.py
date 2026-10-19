import re
import unicodedata
from typing import Dict, Any, List, Optional, Tuple
from ..schemas.agent import LanguageInfo, LanguageDetectionResponse

SUPPORTED_LANGUAGES: Dict[str, Dict[str, Any]] = {
    "bn": {
        "code": "bn",
        "bcp47": "bn-IN",
        "name": "Bengali",
        "native_name": "বাংলা",
        "script": "Bengali",
        "sample_phrase": "আমি আধ ঘণ্টা আগে ভাত আর ডাল খেয়েছি।",
        "greeting": "নমস্কার",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "আপনি প্রায় {minutes} মিনিট আগে {items} খেয়েছেন। এটি কি সঠিক?",
        "spoken_confirm_template": "আপনি প্রায় {minutes} মিনিট আগে {items} খেয়েছেন। এটি কি সঠিক?",
        "risk_messages": {
            "Low": "আপনার আগামী ২ ঘণ্টায় রক্তে শর্করা ১৮০-এর উপরে ওঠার ঝুঁকি কম দেখাচ্ছে।",
            "Moderate": "আপনার রক্তের শর্করার মাত্রা মাঝারি ঝুঁকিতে রয়েছে। জল খান ও লক্ষ্য রাখুন।",
            "Elevated": "আগামী ২ ঘণ্টায় শর্করা ১৮০ ছাড়ানোর সম্ভাবনা বেশি। মিষ্টি বা অতিরিক্ত কার্ব এড়িয়ে চলুন।",
            "High": "উচ্চ ঝুঁকি লক্ষ্য করা গেছে। চিকিৎসকের পরামর্শ ও নিয়ম মেনে চলুন।"
        },
        "disclaimer_patient": "গ্লুকোটুইন একটি ক্লিনিকাল গবেষণা ও ডিজিটাল টুইন প্রোটোটাইপ। এটি সরাসরি ওষুধ পরিবর্তনের প্রেসক্রিপশন নয়।"
    },
    "hi": {
        "code": "hi",
        "bcp47": "hi-IN",
        "name": "Hindi",
        "native_name": "हिन्दी",
        "script": "Devanagari",
        "sample_phrase": "मैंने आधे घंटे पहले दो रोटी और दाल खाई।",
        "greeting": "नमस्ते",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "आपने लगभग {minutes} मिनट पहले {items} खाया है। क्या यह सही है?",
        "spoken_confirm_template": "आपने लगभग {minutes} मिनट पहले {items} खाया है। क्या यह सही है?",
        "risk_messages": {
            "Low": "अगले 2 घंटों में आपका ग्लूकोज 180 से ऊपर जाने का जोखिम कम है।",
            "Moderate": "आपका ग्लूकोज स्तर मध्यम जोखिम सीमा में है। हाइड्रेटेड रहें।",
            "Elevated": "अगले 2 घंटों में ग्लूकोज 180 पार करने का जोखिम अधिक है। भारी कार्बोहाइड्रेट से बचें।",
            "High": "उच्च ग्लूकोज वृद्धि का जोखिम पाया गया है। कृपया अपने चिकित्सक के परामर्श का पालन करें।"
        },
        "disclaimer_patient": "ग्लूकोट्विन एक शोध और डिजिटल ट्विन प्रोटोटाइप है। यह दवा बदलने की चिकित्सीय सलाह नहीं देता है।"
    },
    "ta": {
        "code": "ta",
        "bcp47": "ta-IN",
        "name": "Tamil",
        "native_name": "தமிழ்",
        "script": "Tamil",
        "sample_phrase": "அரை மணி நேரத்திற்கு முன்பு சாதமும் சாம்பாரும் சாப்பிட்டேன்.",
        "greeting": "வணக்கம்",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "நீங்கள் சுமார் {minutes} நிமிடங்களுக்கு முன்பு {items} சாப்பிட்டீர்கள். இது சரியானதா?",
        "spoken_confirm_template": "நீங்கள் சுமார் {minutes} நிமிடங்களுக்கு முன்பு {items} சாப்பிட்டீர்கள். இது சரியானதா?",
        "risk_messages": {
            "Low": "அடுத்த 2 மணி நேரத்தில் குளுக்கோஸ் 180-க்கு மேல் உயரும் ஆபத்து குறைவாக உள்ளது.",
            "Moderate": "குளுக்கோஸ் அளவு நடுத்தர அபாயத்தில் உள்ளது. போதுமான தண்ணீர் அருந்துங்கள்.",
            "Elevated": "அடுத்த 2 மணி நேரத்தில் குளுக்கோஸ் 180-ஐ தாண்ட வாய்ப்பு அதிகம்.",
            "High": "அதிக குளுக்கோஸ் ஆபத்து கண்டறியப்பட்டுள்ளது. மருத்துவ ஆலோசனையைப் பின்பற்றவும்."
        },
        "disclaimer_patient": "க்ளூகோட்வின் என்பது ஒரு ஆராய்ச்சி மாதிரியாகும். இது மருத்துவ சிகிச்சை மாற்றம் அல்ல."
    },
    "te": {
        "code": "te",
        "bcp47": "te-IN",
        "name": "Telugu",
        "native_name": "తెలుగు",
        "script": "Telugu",
        "sample_phrase": "అరగంట క్రితం అన్నం, పప్పు తిన్నాను.",
        "greeting": "నమస్కారం",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "మీరు దాదాపు {minutes} నిమిషాల క్రితం {items} తిన్నారు. ఇది సరైనదేనా?",
        "spoken_confirm_template": "మీరు దాదాపు {minutes} నిమిషాల క్రితం {items} తిన్నారు. ఇది సరైనదేనా?",
        "risk_messages": {
            "Low": "తదుపరి 2 గంటల్లో మీ గ్లూకోజ్ 180 కంటే పెరిగే ప్రమాదం తక్కువగా ఉంది.",
            "Moderate": "గ్లూకోజ్ స్థాయి మధ్యస్థ ప్రమాదంలో ఉంది. గమనించండి.",
            "Elevated": "తదుపరి 2 గంటల్లో గ్లూకోజ్ 180 దాటే అవకాశం ఎక్కువగా ఉంది.",
            "High": "అధిక గ్లూకోజ్ హెచ్చరిక. మీ వైద్యుని సలహాలను పాటించండి."
        },
        "disclaimer_patient": "గ్లూకోట్విన్ పరిశోధనా ప్రోటోటైప్. ఇది స్వయంప్రతిపత్తి గల వైద్య ప్రిస్క్రిప్షన్ కాదు."
    },
    "mr": {
        "code": "mr",
        "bcp47": "mr-IN",
        "name": "Marathi",
        "native_name": "मराठी",
        "script": "Devanagari",
        "sample_phrase": "मी अर्ध्या तासापूर्वी भात आणि डाळ खाल्ली.",
        "greeting": "नमस्कार",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "तुम्ही सुमारे {minutes} मिनिटांपूर्वी {items} खाल्ले आहे. हे बरोबर आहे का?",
        "spoken_confirm_template": "तुम्ही सुमारे {minutes} मिनिटांपूर्वी {items} खाल्ले आहे. हे बरोबर आहे का?",
        "risk_messages": {
            "Low": "पुढील २ तासांत तुमचा ग्लुकोज १८० च्या वर जाण्याचा धोका कमी आहे.",
            "Moderate": "ग्लुकोज मध्यम पातळीवर आहे. भरपूर पाणी प्या.",
            "Elevated": "पुढील २ तासांत ग्लुकोज १८० ओलांडण्याची शक्यता जास्त आहे.",
            "High": "उच्च ग्लुकोज धोका. कृपया आपल्या डॉक्टरांच्या सल्ल्याचे पालन करा."
        },
        "disclaimer_patient": "ग्लुकोट्विन हे संशोधन प्रोटोटाइप आहे. हे वैद्यकीय औषध बदलण्याचा सल्ला नाही."
    },
    "gu": {
        "code": "gu",
        "bcp47": "gu-IN",
        "name": "Gujarati",
        "native_name": "ગુજરાતી",
        "script": "Gujarati",
        "sample_phrase": "મેં અડધા કલાક પહેલાં ભાત અને દાળ ખાધાં.",
        "greeting": "નમસ્તે",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "તમે લગભગ {minutes} મિનિટ પહેલાં {items} ખાધું છે. શું આ સાચું છે?",
        "spoken_confirm_template": "તમે લગભગ {minutes} મિનિટ પહેલાં {items} ખાધું છે. શું આ સાચું છે?",
        "risk_messages": {
            "Low": "આગામી 2 કલાકમાં ગ્લુકોઝ 180 થી વધુ થવાનું જોખમ ઓછું છે.",
            "Moderate": "ગ્લુકોઝ સ્તર મધ્યમ જોખમમાં છે. કાળજી રાખો.",
            "Elevated": "આગામી 2 કલાકમાં ગ્લુકોઝ 180 વટાવી જવાની ઉચ્ચ શક્યતા છે.",
            "High": "ઉચ્ચ ગ્લુકોઝ જોખમ. ડૉક્ટરની સલાહ મુજબ વર્તો."
        },
        "disclaimer_patient": "ગ્લુકોટ્વિન એક સંશોધન પ્રોટોટાઇપ છે. તે દવા બદલવા માટે નથી."
    },
    "kn": {
        "code": "kn",
        "bcp47": "kn-IN",
        "name": "Kannada",
        "native_name": "ಕನ್ನಡ",
        "script": "Kannada",
        "sample_phrase": "ಅರ್ಧ ಗಂಟೆ ಹಿಂದೆ ಅನ್ನ ಮತ್ತು ಸಾರು ತಿಂದೆ.",
        "greeting": "ನಮಸ್ಕಾರ",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "ನೀವು ಸುಮಾರು {minutes} ನಿಮಿಷಗಳ ಹಿಂದೆ {items} ತಿಂದಿದ್ದೀರಿ. ಇದು ಸರಿಯೇ?",
        "spoken_confirm_template": "ನೀವು ಸುಮಾರು {minutes} ನಿಮಿಷಗಳ ಹಿಂದೆ {items} ತಿಂದಿದ್ದೀರಿ. ಇದು ಸರಿಯೇ?",
        "risk_messages": {
            "Low": "ಮುಂದಿನ 2 ಗಂಟೆಗಳಲ್ಲಿ ಗ್ಲೂಕೋಸ್ 180 ಕ್ಕಿಂತ ಹೆಚ್ಚಾಗುವ ಅಪಾಯ ಕಡಿಮೆಯಿದೆ.",
            "Moderate": "ಗ್ಲೂಕೋಸ್ ಮಧ್ಯಮ ಅಪಾಯದ ಮಟ್ಟದಲ್ಲಿದೆ.",
            "Elevated": "ಮುಂದಿನ 2 ಗಂಟೆಗಳಲ್ಲಿ ಗ್ಲೂಕೋಸ್ 180 ದಾಟುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚಾಗಿದೆ.",
            "High": "ಹೆಚ್ಚಿನ ಗ್ಲೂಕೋಸ್ ಅಪಾಯ. ವೈದ್ಯರ ಸಲಹೆಯನ್ನು ಅನುಸರಿಸಿ."
        },
        "disclaimer_patient": "ಗ್ಲುಕೋಟ್ವಿನ್ ಸಂಶೋಧನಾ ಮಾದರಿಯಾಗಿದೆ. ಇದು ನೇರ ವೈದ್ಯಕೀಯ ಶಿಫಾರಸಲ್ಲ."
    },
    "ml": {
        "code": "ml",
        "bcp47": "ml-IN",
        "name": "Malayalam",
        "native_name": "മലയാളം",
        "script": "Malayalam",
        "sample_phrase": "ഞാൻ അര മണിക്കൂർ മുമ്പ് ചോറും പരിപ്പും കഴിച്ചു.",
        "greeting": "നമസ്കാരം",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "നിങ്ങൾ ഏകദേശം {minutes} മിനിറ്റ് മുമ്പ് {items} കഴിച്ചു. ഇത് ശരിയാണോ?",
        "spoken_confirm_template": "നിങ്ങൾ ഏകദേശം {minutes} മിനിറ്റ് മുമ്പ് {items} കഴിച്ചു. ഇത് ശരിയാണോ?",
        "risk_messages": {
            "Low": "അടുത്ത 2 മണിക്കൂറിൽ ഗ്ലൂക്കോസ് 180 ന് മുകളിൽ ഉയരാനുള്ള സാധ്യത കുറവാണ്.",
            "Moderate": "ഗ്ലൂക്കോസ് നില മിതമായ അപകടത്തിലാണ്.",
            "Elevated": "അടുത്ത 2 മണിക്കൂറിൽ ഗ്ലൂക്കോസ് 180 കവിയാൻ ഉയർന്ന സാധ്യതയുണ്ട്.",
            "High": "ഉയർന്ന ഗ്ലൂക്കോസ് സാധ്യത. ഡോക്ടറുടെ നിർദ്ദേശങ്ങൾ പാലിക്കുക."
        },
        "disclaimer_patient": "ഗ്ലൂക്കോട്വിൻ ഒരു ഗവേഷണ പ്രോട്ടോടൈപ്പ് ആണ്. ഇത് മരുന്ന് മാറ്റാനുള്ള നിർദ്ദേശമല്ല."
    },
    "pa": {
        "code": "pa",
        "bcp47": "pa-IN",
        "name": "Punjabi",
        "native_name": "ਪੰਜਾਬੀ",
        "script": "Gurmukhi",
        "sample_phrase": "ਮੈਂ ਅੱਧਾ ਘੰਟਾ ਪਹਿਲਾਂ ਦੋ ਰੋਟੀਆਂ ਤੇ ਦਾਲ ਖਾਧੀ।",
        "greeting": "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "ਤੁਸੀਂ ਲਗਭਗ {minutes} ਮਿੰਟ ਪਹਿਲਾਂ {items} ਖਾਧਾ ਹੈ। ਕੀ ਇਹ ਸਹੀ ਹੈ?",
        "spoken_confirm_template": "ਤੁਸੀਂ ਲਗਭਗ {minutes} ਮਿੰਟ ਪਹਿਲਾਂ {items} ਖਾਧਾ ਹੈ। ਕੀ ਇਹ ਸਹੀ ਹੈ?",
        "risk_messages": {
            "Low": "ਅਗਲੇ 2 ਘੰਟਿਆਂ ਵਿੱਚ ਗਲੂਕੋਜ਼ 180 ਤੋਂ ਉੱਪਰ ਜਾਣ ਦਾ ਜੋਖਮ ਘੱਟ ਹੈ।",
            "Moderate": "ਗਲੂਕੋਜ਼ ਪੱਧਰ ਦਰਮਿਆਨੇ ਜੋਖਮ 'ਤੇ ਹੈ।",
            "Elevated": "ਅਗਲੇ 2 ਘੰਟਿਆਂ ਵਿੱਚ ਗਲੂਕੋਜ਼ 180 ਪਾਰ ਕਰਨ ਦੀ ਸੰਭਾਵਨਾ ਜ਼ਿਆਦਾ ਹੈ।",
            "High": "ਉੱਚ ਗਲੂਕੋਜ਼ ਜੋਖਮ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਡਾਕਟਰ ਦੀ ਸਲਾਹ ਮੰਨੋ।"
        },
        "disclaimer_patient": "ਗਲੂਕੋਟਵਿਨ ਇੱਕ ਖੋਜ ਪ੍ਰੋਟੋਟਾਈਪ ਹੈ। ਇਹ ਦਵਾਈ ਬਦਲਣ ਦੀ ਸਲਾਹ ਨਹੀਂ ਹੈ।"
    },
    "or": {
        "code": "or",
        "bcp47": "or-IN",
        "name": "Odia",
        "native_name": "ଓଡ଼ିଆ",
        "script": "Odia",
        "sample_phrase": "ମୁଁ ଅଧ ଘଣ୍ଟା ପୂର୍ବରୁ ଭାତ ଏବଂ ଡାଲି ଖାଇଛି।",
        "greeting": "ନମସ୍କାର",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "ଆପଣ ପ୍ରାୟ {minutes} ମିନିଟ ପୂର୍ବରୁ {items} ଖାଇଛନ୍ତି। ଏହା ଠିକ୍ କି?",
        "spoken_confirm_template": "ଆପଣ ପ୍ରାୟ {minutes} ମିନିଟ ପୂର୍ବରୁ {items} ଖାଇଛନ୍ତି। ଏହା ଠିକ୍ କି?",
        "risk_messages": {
            "Low": "ଆଗାମୀ ୨ ଘଣ୍ଟାରେ ଗ୍ଲୁକୋଜ୍ ୧୮୦ ଉପରକୁ ଯିବାର ବିପଦ କମ୍ ଅଛି।",
            "Moderate": "ଗ୍ଲୁକୋଜ୍ ସ୍ତର ମଧ୍ୟମ ବିପଦରେ ଅଛି।",
            "Elevated": "ଆଗାମୀ ୨ ଘଣ୍ଟାରେ ଗ୍ଲୁକୋଜ୍ ୧୮୦ ଟପିବାର ସମ୍ଭାବନା ଅଧିକ ଅଛି।",
            "High": "ଉଚ୍ଚ ଗ୍ଲୁକୋଜ୍ ବିପଦ। ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ ମାନନ୍ତୁ।"
        },
        "disclaimer_patient": "ଗ୍ଲୁକୋଟ୍ୱିନ୍ ଏକ ଗବେଷଣା ପ୍ରୋଟୋଟାଇପ୍। ଏହା ଔଷଧ ବଦଳାଇବା ପାଇଁ ନିର୍ଦ୍ଦେଶ ନୁହେଁ।"
    },
    "as": {
        "code": "as",
        "bcp47": "as-IN",
        "name": "Assamese",
        "native_name": "অসমীয়া",
        "script": "Bengali/Assamese",
        "sample_phrase": "মই আধা ঘণ্টা আগতে ভাত আৰু দাইল খাইছো।",
        "greeting": "নমস্কাৰ",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "আপুনি প্ৰায় {minutes} মিনিট আগতে {items} খাইছে। এইটো শুদ্ধনে?",
        "spoken_confirm_template": "আপুনি প্ৰায় {minutes} মিনিট আগতে {items} খাইছে। এইটো শুদ্ধনে?",
        "risk_messages": {
            "Low": "অহা ২ ঘণ্টাত গ্লুক'জ ১৮০ৰ ওপৰলৈ যোৱাৰ সম্ভাৱনা কম।",
            "Moderate": "গ্লুক'জ মধ্যম পৰ্যায়ত আছে।",
            "Elevated": "অহা ২ ঘণ্টাত গ্লুক'জ ১৮০ অতিক্ৰম কৰাৰ আশংকা অধিক।",
            "High": "উচ্চ বিপদ। অনুগ্ৰহ কৰি চিকিৎসকৰ পৰামৰ্শ অনুসৰণ কৰক।"
        },
        "disclaimer_patient": "গ্লুক'টুইন এটা গৱেষণা প্ৰ'ট'টাইপ। ই কোনো চিকিৎসাজনিত পৰামৰ্শ নহয়।"
    },
    "ur": {
        "code": "ur",
        "bcp47": "ur-IN",
        "name": "Urdu",
        "native_name": "اردو",
        "script": "Arabic",
        "sample_phrase": "میں نے آدھے گھنٹے پہلے دو روٹی اور دال کھائی۔",
        "greeting": "آداب",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "آپ نے تقریباً {minutes} منٹ پہلے {items} کھایا ہے۔ کیا یہ درست ہے؟",
        "spoken_confirm_template": "آپ نے تقریباً {minutes} منٹ پہلے {items} کھایا ہے۔ کیا یہ درست ہے؟",
        "risk_messages": {
            "Low": "اگلے 2 گھنٹوں میں گلوکوز 180 سے اوپر جانے کا خطرہ کم ہے۔",
            "Moderate": "گلوکوز کی سطح معتدل خطرے میں ہے۔",
            "Elevated": "اگلے 2 گھنٹوں میں گلوکوز 180 سے تجاوز کرنے کا زیادہ امکان ہے۔",
            "High": "زیادہ خطرہ درج ہوا ہے۔ برائے مہربانی اپنے ڈاکٹر کے مشورے پر عمل کریں۔"
        },
        "disclaimer_patient": "گلوکو ٹوئن ایک تحقیقی ماڈل ہے۔ یہ خود مختار طبی نسخہ نہیں ہے۔"
    },
    "en": {
        "code": "en",
        "bcp47": "en-IN",
        "name": "English",
        "native_name": "English",
        "script": "Latin",
        "sample_phrase": "I ate two rotis and dal about 30 minutes ago.",
        "greeting": "Hello",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "You ate {items} about {minutes} minutes ago. Is that correct?",
        "spoken_confirm_template": "You ate {items} about {minutes} minutes ago. Is that correct?",
        "risk_messages": {
            "Low": "Low likelihood of glucose exceeding 180 mg/dL over the next 120 minutes.",
            "Moderate": "Moderate postprandial glycemic rise anticipated. Stay well-hydrated.",
            "Elevated": "Elevated excursion risk above 180 mg/dL within 120 minutes. Avoid additional simple sugars.",
            "High": "High glucose excursion risk indicated by current velocity and meal load. Follow your clinical care plan."
        },
        "disclaimer_patient": "GlucoTwin is a research digital twin prototype and not an autonomous medical device."
    },
    "hi-Latn": {
        "code": "hi-Latn",
        "bcp47": "en-IN",
        "name": "Hinglish / Romanized",
        "native_name": "Hinglish",
        "script": "Latin",
        "sample_phrase": "Maine half an hour pehle two rotis aur dal khaya.",
        "greeting": "Namaste",
        "voice_supported": True,
        "stt_supported": True,
        "confirm_template": "Aapne lagbhag {minutes} minute pehle {items} khaya hai. Kya yeh sahi hai?",
        "spoken_confirm_template": "Aapne lagbhag {minutes} minute pehle {items} khaya hai. Kya yeh sahi hai?",
        "risk_messages": {
            "Low": "Agle 2 hours me glucose 180 ke upar jaane ka risk low hai.",
            "Moderate": "Glucose level moderate range me hai. Paani peete rahein.",
            "Elevated": "Agle 2 hours me glucose 180 cross karne ka high risk hai.",
            "High": "High glucose spike ka risk mila hai. Doctor ki advice follow karein."
        },
        "disclaimer_patient": "GlucoTwin research digital twin prototype hai. Yeh prescription replacement nahi hai."
    }
}

class MultilingualService:
    """
    Multilingual & Cross-Lingual Clinical Intake Service for India.
    Supports script detection, code-switching identification, localized confirmations,
    and voice capability metadata.
    """

    def get_supported_languages(self) -> List[LanguageInfo]:
        """Returns list of supported Indian languages with native scripts and voice support."""
        return [
            LanguageInfo(
                code=v["code"],
                bcp47=v["bcp47"],
                name=v["name"],
                native_name=v["native_name"],
                script=v["script"],
                sample_phrase=v["sample_phrase"],
                greeting=v["greeting"],
                voice_supported=v["voice_supported"],
                stt_supported=v["stt_supported"]
            )
            for v in SUPPORTED_LANGUAGES.values()
        ]

    def get_language_info(self, lang_code: str) -> Dict[str, Any]:
        """Retrieves language configuration by code or falls back to English."""
        clean = (lang_code or "en").lower().split("-")[0]
        if lang_code in SUPPORTED_LANGUAGES:
            return SUPPORTED_LANGUAGES[lang_code]
        if clean in SUPPORTED_LANGUAGES:
            return SUPPORTED_LANGUAGES[clean]
        return SUPPORTED_LANGUAGES["en"]

    def detect_language(self, text: str) -> LanguageDetectionResponse:
        """
        Detects primary script, language, and potential code-switching.
        Heuristically distinguishes Devanagari (Hindi vs Marathi), Bengali/Assamese,
        Dravidian languages (Tamil, Telugu, Kannada, Malayalam), Gurmukhi, Gujarati, Odia,
        and Romanized Indian speech / Hinglish.
        """
        if not text or not text.strip():
            return LanguageDetectionResponse(
                detected_language="en",
                language_name="English",
                native_name="English",
                script="Latin",
                confidence=0.5,
                is_code_switched=False,
                details={"reason": "empty_input"}
            )

        text_str = text.strip()
        
        # Character script counters
        counts = {
            "bengali": 0,
            "devanagari": 0,
            "tamil": 0,
            "telugu": 0,
            "kannada": 0,
            "malayalam": 0,
            "gujarati": 0,
            "gurmukhi": 0,
            "odia": 0,
            "arabic": 0,
            "latin": 0
        }

        for ch in text_str:
            code = ord(ch)
            if 0x0980 <= code <= 0x09FF:
                counts["bengali"] += 1
            elif 0x0900 <= code <= 0x097F:
                counts["devanagari"] += 1
            elif 0x0B80 <= code <= 0x0BFF:
                counts["tamil"] += 1
            elif 0x0C00 <= code <= 0x0C7F:
                counts["telugu"] += 1
            elif 0x0C80 <= code <= 0x0CFF:
                counts["kannada"] += 1
            elif 0x0D00 <= code <= 0x0D7F:
                counts["malayalam"] += 1
            elif 0x0A80 <= code <= 0x0AFF:
                counts["gujarati"] += 1
            elif 0x0A00 <= code <= 0x0A7F:
                counts["gurmukhi"] += 1
            elif 0x0B00 <= code <= 0x0B7F:
                counts["odia"] += 1
            elif 0x0600 <= code <= 0x06FF:
                counts["arabic"] += 1
            elif (0x0041 <= code <= 0x005A) or (0x0061 <= code <= 0x007A):
                counts["latin"] += 1

        total_indic = sum(v for k, v in counts.items() if k != "latin")
        total_letters = total_indic + counts["latin"]

        if total_letters == 0:
            return LanguageDetectionResponse(
                detected_language="en",
                language_name="English",
                native_name="English",
                script="Latin",
                confidence=0.5,
                is_code_switched=False
            )

        # Detect primary script
        primary_script, max_count = max(counts.items(), key=lambda item: item[1])
        script_ratio = max_count / total_letters

        # Check code-switching between Indic and Latin (e.g. English food names in native script or vice-versa)
        is_code_switched = (counts["latin"] > 0 and total_indic > 0 and (counts["latin"] / total_letters > 0.15))

        # 1. Bengali / Assamese
        if primary_script == "bengali":
            # Check for unique Assamese characters: ৰ (\u09F0), ৱ (\u09F1)
            if "ৰ" in text_str or "ৱ" in text_str or "খালো" in text_str:
                return LanguageDetectionResponse(
                    detected_language="as",
                    language_name="Assamese",
                    native_name="অসমীয়া",
                    script="Assamese",
                    confidence=round(min(0.98, 0.7 + script_ratio * 0.28), 2),
                    is_code_switched=is_code_switched
                )
            return LanguageDetectionResponse(
                detected_language="bn",
                language_name="Bengali",
                native_name="বাংলা",
                script="Bengali",
                confidence=round(min(0.99, 0.75 + script_ratio * 0.24), 2),
                is_code_switched=is_code_switched
            )

        # 2. Devanagari (Hindi vs Marathi)
        if primary_script == "devanagari":
            marathi_markers = ["खाल्ली", "तासापूर्वी", "वरण", "आहे", "केले", "दोन", "अर्ध्या", "भात", "भाजी", "झाले"]
            if any(m in text_str for m in marathi_markers):
                return LanguageDetectionResponse(
                    detected_language="mr",
                    language_name="Marathi",
                    native_name="मराठी",
                    script="Devanagari",
                    confidence=round(min(0.98, 0.78 + script_ratio * 0.2), 2),
                    is_code_switched=is_code_switched
                )
            return LanguageDetectionResponse(
                detected_language="hi",
                language_name="Hindi",
                native_name="हिन्दी",
                script="Devanagari",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 3. Tamil
        if primary_script == "tamil":
            return LanguageDetectionResponse(
                detected_language="ta",
                language_name="Tamil",
                native_name="தமிழ்",
                script="Tamil",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 4. Telugu
        if primary_script == "telugu":
            return LanguageDetectionResponse(
                detected_language="te",
                language_name="Telugu",
                native_name="తెలుగు",
                script="Telugu",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 5. Kannada
        if primary_script == "kannada":
            return LanguageDetectionResponse(
                detected_language="kn",
                language_name="Kannada",
                native_name="ಕನ್ನಡ",
                script="Kannada",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 6. Malayalam
        if primary_script == "malayalam":
            return LanguageDetectionResponse(
                detected_language="ml",
                language_name="Malayalam",
                native_name="മലയാളം",
                script="Malayalam",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 7. Gujarati
        if primary_script == "gujarati":
            return LanguageDetectionResponse(
                detected_language="gu",
                language_name="Gujarati",
                native_name="ગુજરાતી",
                script="Gujarati",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 8. Gurmukhi / Punjabi
        if primary_script == "gurmukhi":
            return LanguageDetectionResponse(
                detected_language="pa",
                language_name="Punjabi",
                native_name="ਪੰਜਾਬੀ",
                script="Gurmukhi",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 9. Odia
        if primary_script == "odia":
            return LanguageDetectionResponse(
                detected_language="or",
                language_name="Odia",
                native_name="ଓଡ଼ିଆ",
                script="Odia",
                confidence=round(min(0.99, 0.8 + script_ratio * 0.19), 2),
                is_code_switched=is_code_switched
            )

        # 10. Arabic / Urdu
        if primary_script == "arabic":
            return LanguageDetectionResponse(
                detected_language="ur",
                language_name="Urdu",
                native_name="اردو",
                script="Arabic",
                confidence=round(min(0.98, 0.78 + script_ratio * 0.2), 2),
                is_code_switched=is_code_switched
            )

        # 11. Latin Script -> English vs Romanized Hindi/Hinglish
        if primary_script == "latin":
            lower_text = text_str.lower()
            hinglish_tokens = [
                "pehle", "khaya", "khaa", "khayi", "aadha", "adhe", "ghante", "ghanta", "minut", "minute",
                "maine", "hamne", "roti", "rotis", "chawal", "bhat", "daal", "dal", "sabji", "sabzi",
                "paratha", "poha", "idli", "dosa", "kheyechi", "kheye", "saapten", "tinna", "thinde"
            ]
            matched_hinglish = [t for t in hinglish_tokens if re.search(r"\b" + re.escape(t) + r"\b", lower_text)]
            
            if len(matched_hinglish) >= 2 or any(w in lower_text for w in ["pehle", "khaya", "kheyechi"]):
                return LanguageDetectionResponse(
                    detected_language="hi-Latn",
                    language_name="Hinglish / Romanized",
                    native_name="Hinglish",
                    script="Latin",
                    confidence=0.88,
                    is_code_switched=True,
                    details={"matched_indic_lexicon": matched_hinglish}
                )

            return LanguageDetectionResponse(
                detected_language="en",
                language_name="English",
                native_name="English",
                script="Latin",
                confidence=0.92,
                is_code_switched=False
            )

        return LanguageDetectionResponse(
            detected_language="en",
            language_name="English",
            native_name="English",
            script="Latin",
            confidence=0.6,
            is_code_switched=False
        )

    def format_confirmation_prompt(
        self,
        language: str,
        item_labels: List[str],
        minutes_ago: int
    ) -> Tuple[str, str]:
        """
        Generates written and spoken confirmation sentences in patient's preferred language.
        e.g. In Bengali: "আপনি প্রায় ৩০ মিনিট আগে ২ টি রুটি এবং ১ বাটি ডাল খেয়েছেন। এটি কি সঠিক?"
        """
        lang_info = self.get_language_info(language)
        template = lang_info.get("confirm_template", "You ate {items} about {minutes} minutes ago. Is that correct?")
        spoken_template = lang_info.get("spoken_confirm_template", template)

        items_str = ", ".join(item_labels) if item_labels else "food"
        
        # Localize numerals if needed
        min_str = str(minutes_ago)
        
        written = template.format(items=items_str, minutes=min_str)
        spoken = spoken_template.format(items=items_str, minutes=min_str)
        return written, spoken

    def get_localized_risk_message(self, language: str, risk_level: str) -> str:
        """Returns respectful, non-stigmatizing patient message based on risk level."""
        lang_info = self.get_language_info(language)
        messages = lang_info.get("risk_messages", SUPPORTED_LANGUAGES["en"]["risk_messages"])
        return messages.get(risk_level, messages.get("Low", "Monitoring glucose trajectory."))

    def get_localized_disclaimer(self, language: str) -> str:
        """Returns clear prototype disclaimer in patient's language."""
        lang_info = self.get_language_info(language)
        return lang_info.get("disclaimer_patient", SUPPORTED_LANGUAGES["en"]["disclaimer_patient"])
