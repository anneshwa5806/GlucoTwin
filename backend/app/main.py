from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .db.database import init_db
from .ingestion.data_loader import seed_database
from .ml.train import train_and_evaluate
from .api import api_router
from .config import ARTIFACTS_DIR, MODELS_DIR

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup sequence
    print("Initializing SQLite database & tables...")
    init_db()

    print("Checking synthetic EHR cohorts and sensor telemetry...")
    seed_database()

    # Train or load ML models & artifacts
    xgb_artifact = ARTIFACTS_DIR / "xgb_model.joblib"
    if not xgb_artifact.exists():
        print("ML artifacts not found in artifacts directory. Training XGBoost & baseline pipeline...")
        train_and_evaluate(ARTIFACTS_DIR)
    else:
        print("Trained XGBoost model artifacts and evaluation metrics verified.")

    yield
    print("Shutting down GlucoTwin backend.")

app = FastAPI(
    title="GlucoTwin Backend & AI Agent Engine",
    description="Multi-Agent Clinician Digital Twin API for continuous glucose risk prediction and streaming simulation.",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)

@app.get("/")
def root():
    return {
        "service": "GlucoTwin Healthcare Digital Twin & AI Agent Platform",
        "version": "2.0.0",
        "status": "online",
        "docs_url": "/docs",
        "architecture": {
            "ml_model": "XGBoost Binary Classifier (target: future glucose > 180 mg/dL within 120 min)",
            "ai_agents": [
                "GlucoTwin Orchestrator",
                "Data Quality Agent",
                "Digital Twin Agent",
                "Prediction Agent",
                "Explanation Agent (SHAP)",
                "Clinical Summary Agent (LangChain)"
            ]
        },
        "disclaimer": "Research and hackathon demonstration prototype only. Not a medical device or clinical decision support system."
    }

@app.get("/health")
def health():
    return {"status": "healthy", "service": "glucotwin-backend"}
