# 🩺 GlucoTwin - Backend & AI Agent Engine

This is the FastAPI backend, Machine Learning inference pipeline, and Multi-Agent decision-support engine for the **GlucoTwin** platform.

For full project documentation and frontend setup, visit the main repository [README.md](../README.md).

---

## 🛠️ Backend Tech Stack

- **Framework**: [FastAPI 0.110+](https://fastapi.tiangolo.com/) (Asynchronous Python API framework)
- **ASGI Server**: [Uvicorn](https://www.uvicorn.org/)
- **Data Validation**: [Pydantic v2](https://docs.pydantic.dev/)
- **Machine Learning**: [XGBoost 2.0+](https://xgboost.readthedocs.io/) (Continuous 120-minute glucose risk classification)
- **Explainable AI (XAI)**: [SHAP](https://shap.readthedocs.io/) (`TreeExplainer` feature attribution)
- **Data Science**: NumPy, Pandas, Scikit-learn, Joblib
- **Generative AI & LLM**: Groq (`llama-3.3-70b-versatile`), Google Gemini (`gemini-2.5-flash`), LangChain
- **Speech & Multilingual AI**: Sarvam AI (Indic Speech-to-Text & Regional Language Translation)
- **Database**: SQLite 3 (`glucotwin.db` with automated migrations & synthetic cohort seeding)
- **Testing**: Pytest & HTTPX

---

## 🚀 Getting Started

### 1. Create & Activate Virtual Environment

- **On Windows (PowerShell):**
  ```powershell
  python -m venv venv
  .\venv\Scripts\Activate.ps1
  ```

- **On macOS / Linux:**
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Environment Variables
Create or verify `.env` in this directory (`backend/`):
```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
SARVAM_API_KEY=your_sarvam_api_key_here
```

### 4. Run Development Server
```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

> On first launch, the app automatically initializes the SQLite database schema (`glucotwin.db`), loads synthetic patient cohorts, and compiles/trains XGBoost model artifacts if they are not already present in `app/ml/artifacts/`.

---

## 📖 API Documentation & Explorers

Once the backend is running on `http://127.0.0.1:8000`:
- **Swagger Interactive Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc Alternate Docs**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

---

## 🧪 Running Automated Tests

```bash
# Run all tests
pytest -v

# Run individual test modules
pytest tests/test_api_endpoints.py -v
pytest tests/test_orchestrator_and_summary.py -v
pytest tests/test_prediction_and_explanation.py -v
pytest tests/test_data_quality.py -v
pytest tests/test_multilingual_intake.py -v
```

---

## 👥 Team BioMatrix
- **Sumit Sill**: Team Leader & Full Stack Developer
- **Anneshwa Das**: AI / ML Developer
- **Institution**: Heritage Institute of Technology, Kolkata

