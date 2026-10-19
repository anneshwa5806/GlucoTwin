# 🩺 GlucoTwin (Team BioMatrix) - Multi-Agent Digital Twin & Predictive Glucose Intelligence Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-black.svg?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12-3776AB.svg?logo=python&logoColor=white)](https://python.org)
[![XGBoost](https://img.shields.io/badge/ML-XGBoost%20%2B%20SHAP-FF6600.svg)](https://xgboost.readthedocs.io/)
[![Groq](https://img.shields.io/badge/LLM-Groq%20%7C%20Llama%203.3-F05A28.svg)](https://groq.com)
[![Sarvam AI](https://img.shields.io/badge/Speech-Sarvam%20AI%20Indic-blue.svg)](https://sarvam.ai)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**GlucoTwin** is an end-to-end, clinical-grade digital twin platform designed to predict, explain, and mitigate glycemic volatility (hyperglycemia & hypoglycemia) for diabetes management. By coupling real-time Continuous Glucose Monitor (CGM) telemetry and Electronic Health Record (EHR) data with an ensemble of collaborative AI agents, XGBoost machine learning, SHAP explainability, and multi-lingual voice intake, GlucoTwin empowers both clinicians and patients with anticipatory metabolic insights.

---

## 📑 Table of Contents

- [Key Capabilities](#-key-capabilities)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Team BioMatrix](#-team-biomatrix)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
  - [1. Backend Setup (FastAPI & ML Engine)](#1-backend-setup-fastapi--ml-engine)
  - [2. Frontend Setup (Next.js 16 & React 19)](#2-frontend-setup-nextjs-16--react-19)
- [Environment Variables](#-environment-variables)
- [Application Portals & Routes](#-application-portals--routes)
- [Running Automated Tests](#-running-automated-tests)
- [Repository Structure](#-repository-structure)
- [License](#-license)

---

## 🌟 Key Capabilities

1. **Digital Twin Physiological Simulation**
   - Continuously mirrors patient glucose dynamics using differential carbohydrate absorption, insulin sensitivity, and physical exertion rates.
   - Counterfactual sandbox ("What-if" simulator) to test hypothetical meals or insulin bolus adjustments before real-world intake.

2. **Continuous Risk Prediction (120-minute Horizon)**
   - Pre-trained **XGBoost Classifier** evaluating probability of acute glycemic excursions (`glucose > 180 mg/dL` within 2 hours).
   - Real-time risk categorization (`Low`, `Moderate`, `High`, `Critical`) with automated threshold alerts.

3. **Clinically Explainable AI (SHAP Waterfall Attribution)**
   - Decomposes predictions into top risk factors (e.g., active Carbs on Board, rate of glucose delta $\Delta G$, insulin clearance, time of day).
   - Generates dual-audience explanations: doctor-oriented technical metrics and clear, actionable patient instructions.

4. **Multi-Agent Clinical Intelligence**
   - **Data Quality Agent**: Validates sensor streams, flags dropouts, detects anomalies, and normalizes telemetry.
   - **Digital Twin Agent**: Maintains longitudinal metabolic state and simulates physiologic counterfactuals.
   - **Prediction Agent**: Manages XGBoost feature extraction and inference scoring.
   - **Explanation Agent**: Converts SHAP attributions into natural language clinical rationales.
   - **Multilingual Intake Agent**: Transcribes regional Indian spoken dialects via Sarvam AI and extracts structured EHR parameters.
   - **Clinical Summary Agent**: Auto-synthesizes round notes and structured SBAR (Situation, Background, Assessment, Recommendation) clinician reports.

5. **Indic Multilingual Voice Intake**
   - Full voice intake workflow supporting regional languages (Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, and English) powered by Sarvam AI speech models.

---

## 🏛 System Architecture

```mermaid
graph TD
    subgraph Client ["Frontend (Next.js 16 / React 19)"]
        Landing["Landing Page (/)"]
        ClinicianDash["Clinician Twin Dashboard (/dashboard)"]
        PatientHome["Patient Portal (/patient/home)"]
        VoiceIntake["Multilingual Voice Intake (/language)"]
    end

    subgraph Backend ["Backend API (FastAPI / Uvicorn)"]
        API["REST Endpoints (/api/...)"]
        Orchestrator["GlucoTwin Multi-Agent Orchestrator"]
        DQAgent["Data Quality Agent"]
        TwinAgent["Digital Twin Agent"]
        PredAgent["Prediction Agent"]
        ExpAgent["Explanation Agent"]
        SummaryAgent["Clinical Summary Agent"]
        IntakeAgent["Multilingual Voice Agent"]
    end

    subgraph ML_Storage ["Machine Learning & Data"]
        XGBoost["XGBoost Classifier"]
        SHAP["SHAP TreeExplainer"]
        SQLite[(SQLite DB: glucotwin.db)]
    end

    subgraph External_APIs ["External AI Services"]
        Groq["Groq API (Llama 3.3 70B)"]
        Gemini["Google Gemini 2.5 Flash"]
        Sarvam["Sarvam AI (Indic Speech STT)"]
    end

    Client -->|HTTP / JSON| API
    API --> Orchestrator
    Orchestrator --> DQAgent
    Orchestrator --> TwinAgent
    Orchestrator --> PredAgent
    Orchestrator --> ExpAgent
    Orchestrator --> SummaryAgent
    API --> IntakeAgent

    PredAgent --> XGBoost
    ExpAgent --> SHAP
    DQAgent --> SQLite
    TwinAgent --> SQLite

    ExpAgent --> Groq
    SummaryAgent --> Groq
    IntakeAgent --> Sarvam
    Orchestrator -.->|Fallback| Gemini
```

---

## 💻 Tech Stack

### Frontend
- **Framework**: [Next.js 16.4](https://nextjs.org/) (App Router, Turbopack, React Server Components)
- **UI Library**: [React 19.3](https://react.dev/) & TypeScript 5
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with `@tailwindcss/turbopack`
- **Charts & Telemetry**: [Recharts 3.10](https://recharts.org/) (Real-time glucose curves, dual-axis sensor streams)
- **State & Data Fetching**: [TanStack React Query v5](https://tanstack.com/query)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Validation & Utilities**: [Zod](https://zod.dev/), `clsx`, `tailwind-merge`

### Backend
- **Framework**: [FastAPI 0.110+](https://fastapi.tiangolo.com/) (Asynchronous ASGI framework)
- **Server**: [Uvicorn](https://www.uvicorn.org/) (Standard async worker)
- **Validation**: [Pydantic v2](https://docs.pydantic.dev/) schemas
- **Database**: [SQLite 3](https://www.sqlite.org/) (`glucotwin.db` with automated seed migrations)
- **Testing**: [Pytest 8](https://docs.pytest.org/), `httpx` (Async test client)

### Machine Learning & Data Science
- **Core ML Model**: [XGBoost 2.0+](https://xgboost.readthedocs.io/) (Gradient-boosted decision trees for binary risk classification)
- **Model Explainability**: [SHAP 0.44+](https://shap.readthedocs.io/) (`TreeExplainer` feature attributions)
- **Analytics & Serialization**: [NumPy](https://numpy.org/) (<2.0.0), [Pandas](https://pandas.pydata.org/), [Scikit-learn](https://scikit-learn.org/), [Joblib](https://joblib.readthedocs.io/)

### LLM & Speech AI
- **Primary LLM**: [Groq Cloud](https://groq.com) running `llama-3.3-70b-versatile` (ultra low-latency clinical synthesis)
- **Secondary / Fallback LLM**: [Google Gemini 2.5 Flash](https://ai.google.dev/) via `langchain-google-genai`
- **Speech & Indic Translation**: [Sarvam AI](https://sarvam.ai) (Regional voice-to-text intake & transliteration)

---

## 👥 Team BioMatrix

Developed with ❤️ by **Team BioMatrix** from **Heritage Institute of Technology, Kolkata**:

| Member | Role | Key Contributions |
| :--- | :--- | :--- |
| **Sumit Sill** | **Team Leader & Full Stack Developer** | Project Architecture, Full-Stack Engineering (Next.js 16 & FastAPI), Real-Time Telemetry Streaming, Multi-Agent Orchestration |
| **Anneshwa Das** | **AI / ML Developer** | Machine Learning Pipelines, XGBoost Risk Classification, SHAP Explainability Engine, Multilingual Intake Agent |

- 🎓 **Institution**: **Heritage Institute of Technology, Kolkata**

---

## ⚙️ Prerequisites

Before getting started, ensure you have the following installed on your machine:

1. **Python 3.10, 3.11, or 3.12**
   - Check version: `python --version` (or `python3 --version`)
2. **Node.js 18.18+ or 20+** and **npm**
   - Check version: `node -v` and `npm -v`
3. **Git**
   - Check version: `git --version`

---

## 🚀 Getting Started

Follow these step-by-step instructions to run both backend and frontend servers locally.

### 1. Backend Setup (FastAPI & ML Engine)

#### Step 1.1: Open terminal and navigate to the backend directory
```bash
cd backend
```

#### Step 1.2: Create and activate a Python virtual environment
- **On Windows (PowerShell):**
  ```powershell
  python -m venv venv
  .\venv\Scripts\Activate.ps1
  ```
  *(If execution policies block scripts, run: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`)*

- **On macOS / Linux:**
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

#### Step 1.3: Install backend dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

#### Step 1.4: Configure environment variables
Verify or create a `.env` file inside the `backend/` folder:
```bash
# Inside backend/.env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
GEMINI_API_KEY=your_gemini_api_key_here
SARVAM_API_KEY=your_sarvam_api_key_here
```
*(Note: Sensible default evaluation keys are pre-configured in `app/config.py` for instant offline testing)*

#### Step 1.5: Run the FastAPI backend server
```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

> **What happens during startup?**
> - The SQLite database `glucotwin.db` is initialized and populated with synthetic clinical cohorts.
> - The XGBoost classifier pipeline trains automatically (if artifacts are missing) and saves model weights to `app/ml/artifacts/`.
> - The API server starts on **`http://127.0.0.1:8000`**.

#### Step 1.6: Verify backend is active
- **API Root**: [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
- **Swagger Interactive API Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc Documentation**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

---

### 2. Frontend Setup (Next.js 16 & React 19)

#### Step 2.1: Open a new terminal and navigate to the frontend directory
```bash
cd frontend
```

#### Step 2.2: Install Node.js packages
```bash
npm install
```

#### Step 2.3: Configure frontend environment variables
Ensure `frontend/.env.local` contains the backend API URL and required client keys:
```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
sarvam_api_key=your_sarvam_api_key_here
```

#### Step 2.4: Start the Next.js development server
```bash
npm run dev
```

#### Step 2.5: Access GlucoTwin in your browser
Open your browser and navigate to:
👉 **`http://localhost:3000`**

---

## 🔑 Environment Variables

| Variable Name | Required | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `GROQ_API_KEY` | Recommended | `gsk_...` | Groq LLM API for low-latency multi-agent reasoning |
| `GROQ_MODEL` | Optional | `llama-3.3-70b-versatile` | LLM model identifier on Groq |
| `GEMINI_API_KEY` | Optional | `AQ...` | Google Gemini API key as fallback reasoning provider |
| `GEMINI_MODEL` | Optional | `gemini-2.5-flash` | Gemini model identifier |
| `SARVAM_API_KEY` | Optional | `sk_...` | Sarvam AI key for multilingual Indic voice intake |
| `NEXT_PUBLIC_API_URL` | Optional | `http://127.0.0.1:8000/api` | Base URL used by Next.js client to query FastAPI |

---

## 🧭 Application Portals & Routes

| Route | View | Description |
| :--- | :--- | :--- |
| **`/`** | **Public Landing Page** | Architectural overview, clinical governance, live twin preview modal, and research rationale. |
| **`/dashboard`** | **Clinician Twin Console** | Real-time CGM trend lines, risk classification gauges, SHAP waterfall charts, and "What-If" intervention sandbox. |
| **`/patient/home`** | **Patient Telehealth Hub** | Simplified glycemic status, meal/activity logging, personalized nutrition tips, and direct teleconsult connect. |
| **`/language`** | **Multilingual Voice Intake** | Audio recording interface transcribing regional Indic languages directly into clinical EHR parameters. |
| **`/demo`** | **Interactive Sandbox** | Guided tour demonstrating data ingestion, anomaly correction, model prediction, and physician notes. |
| **`/login` / `/signup`** | **Authentication** | Role-based authentication screens (Clinician / Patient). |

---

## 🧪 Running Automated Tests

### Backend Unit & Integration Tests
The backend contains automated tests covering the data quality pipeline, XGBoost feature engineering, multi-agent orchestration, and REST API endpoints.

Make sure your virtual environment is active in `backend/`:
```bash
cd backend
pytest -v
```

To run a specific test suite:
```bash
# Test API endpoints
pytest tests/test_api_endpoints.py -v

# Test Multi-agent orchestration
pytest tests/test_orchestrator_and_summary.py -v

# Test SHAP and prediction engine
pytest tests/test_prediction_and_explanation.py -v

# Test Multilingual intake agent
pytest tests/test_multilingual_intake.py -v
```

### Frontend Code Quality
Inside the `frontend/` directory:
```bash
cd frontend

# Run Next.js ESLint verification
npm run lint

# Test production build
npm run build
```

---

## 📁 Repository Structure

```text
GlucoTwin/
├── README.md                           # Main Project Documentation (this file)
├── backend/                            # FastAPI & Machine Learning Backend
│   ├── .env                            # Backend environment configuration
│   ├── glucotwin.db                    # SQLite clinical cohort & telemetry DB
│   ├── pytest.ini                      # Pytest configuration
│   ├── requirements.txt                # Python package dependencies
│   ├── app/
│   │   ├── main.py                     # FastAPI entrypoint, CORS, lifespan seeding
│   │   ├── config.py                   # Global application paths & API credentials
│   │   ├── agents/                     # Multi-Agent Intelligence System
│   │   │   ├── orchestrator.py         # Multi-agent coordinator
│   │   │   ├── data_quality.py         # Anomaly detection & calibration agent
│   │   │   ├── digital_twin.py         # Metabolic simulation & what-if sandbox agent
│   │   │   ├── prediction.py           # XGBoost inference agent
│   │   │   ├── explanation.py          # SHAP attribution & clinical rationale agent
│   │   │   ├── clinical_summary.py     # SBAR discharge & physician notes agent
│   │   │   └── multilingual_intake.py  # Sarvam AI speech & EHR extraction agent
│   │   ├── api/                        # REST API Routers
│   │   │   ├── patients.py             # Patient cohort management
│   │   │   ├── predictions.py          # Risk scoring & SHAP endpoints
│   │   │   ├── replay.py               # CGM telemetry streaming & playback
│   │   │   └── multilingual.py         # Audio intake & language translation
│   │   ├── db/                         # Database schema & connection management
│   │   ├── ingestion/                  # Synthetic cohort generators & seed loaders
│   │   ├── ml/                         # Machine learning model training & artifacts
│   │   │   ├── train.py                # XGBoost training pipeline
│   │   │   └── artifacts/              # Serialized model weights & scalers
│   │   └── schemas/                    # Pydantic request/response schemas
│   └── tests/                          # Pytest integration & unit test suites
│
└── frontend/                           # Next.js 16 Web Application
    ├── package.json                    # Node dependencies & npm scripts
    ├── tsconfig.json                   # TypeScript compiler configuration
    ├── next.config.ts                  # Next.js framework configuration
    ├── .env.local                      # Frontend environment configuration
    ├── public/                         # Static assets & icons
    └── src/
        ├── app/                        # Next.js App Router Pages
        │   ├── page.tsx                # Public product landing page
        │   ├── dashboard/              # Clinician Twin Dashboard
        │   ├── patient/                # Patient portal & home feed
        │   ├── language/               # Indic speech-to-text intake
        │   ├── demo/                   # Guided simulation walk-through
        │   └── (auth)/                 # Login, signup, password recovery
        ├── components/                 # Modular React Components
        │   ├── landing/                # Landing page sections & modals
        │   ├── twin/                   # CGM charts, SHAP cards, Twin widgets
        │   ├── patient-app/            # Patient-facing mobile/desktop components
        │   └── layout/                 # Navigation bars, footers, headers
        └── lib/                        # API fetch clients & audio recorder utils
```

---

## 🔒 Clinical Disclaimer & License

> **Important Clinical Notice**: GlucoTwin is developed for computational research, medical device prototyping, and decision-support simulation. It should not be used as an autonomous insulin delivery mechanism or as the sole basis for acute diagnostic or therapeutic decisions without certified physician oversight.

Distributed under the **MIT License**. See `LICENSE` for more information.
