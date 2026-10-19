import sqlite3
import json
from datetime import datetime
from typing import List, Dict, Any, Optional
from ..config import DB_PATH

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. patients (including ICMR-INDIAB geographic and setting stratification)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS patients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        cohort_type TEXT,
        diagnosis_summary TEXT,
        description TEXT,
        avatar_color TEXT,
        state TEXT DEFAULT 'Tamil Nadu',
        setting TEXT DEFAULT 'Urban',
        waist_circumference REAL DEFAULT 88.0,
        created_at TEXT
    )
    """)

    # Check and add columns if they don't exist yet (for smooth schema migration)
    cursor.execute("PRAGMA table_info(patients)")
    cols = [r["name"] for r in cursor.fetchall()]
    if "state" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN state TEXT DEFAULT 'Tamil Nadu'")
    if "setting" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN setting TEXT DEFAULT 'Urban'")
    if "waist_circumference" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN waist_circumference REAL DEFAULT 88.0")
    if "preferred_language" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN preferred_language TEXT DEFAULT 'en'")

    # 2. clinical_records (EHR data: diagnoses, medications, labs, vitals)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS clinical_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id TEXT NOT NULL,
        category TEXT NOT NULL,
        name TEXT NOT NULL,
        value TEXT NOT NULL,
        unit TEXT,
        recorded_at TEXT,
        notes TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)

    # 3. sensor_readings (timestamped CGM, heart rate, steps, HRV, sleep)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS sensor_readings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        signal_type TEXT NOT NULL,
        value REAL NOT NULL,
        unit TEXT,
        is_simulated INTEGER DEFAULT 1,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_sensor_patient_time ON sensor_readings(patient_id, timestamp)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_sensor_type ON sensor_readings(signal_type)")

    # 4. twin_states (latest synchronized state of the digital twin)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS twin_states (
        patient_id TEXT PRIMARY KEY,
        current_timestamp TEXT NOT NULL,
        latest_glucose REAL,
        latest_hr REAL,
        latest_steps REAL,
        rate_of_change REAL,
        risk_score REAL,
        risk_category TEXT,
        twin_status TEXT DEFAULT 'synced',
        data_freshness_minutes INTEGER DEFAULT 0,
        sensor_status_json TEXT,
        updated_at TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)

    # 5. predictions (historical prediction audit trail)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS predictions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id TEXT NOT NULL,
        prediction_timestamp TEXT NOT NULL,
        horizon_minutes INTEGER DEFAULT 120,
        probability REAL,
        predicted_event TEXT DEFAULT 'glucose_above_180_mg_dl',
        model_version TEXT,
        top_features_json TEXT,
        actual_outcome INTEGER DEFAULT NULL,
        outcome_verified INTEGER DEFAULT 0,
        peak_glucose_in_window REAL DEFAULT NULL,
        created_at TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_pred_patient_time ON predictions(patient_id, prediction_timestamp)")

    # 6. replay_sessions (controls the streaming simulator)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS replay_sessions (
        patient_id TEXT PRIMARY KEY,
        current_time TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        is_active INTEGER DEFAULT 0,
        speed_multiplier INTEGER DEFAULT 1,
        total_streamed INTEGER DEFAULT 0,
        last_tick_realtime TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)

    # 7. agent_audit_logs (orchestrator execution trail for AI agents)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS agent_audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id TEXT NOT NULL,
        patient_id TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        agent_name TEXT NOT NULL,
        action TEXT NOT NULL,
        status TEXT NOT NULL,
        input_summary TEXT,
        output_summary TEXT,
        details_json TEXT,
        latency_ms REAL,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_audit_patient_time ON agent_audit_logs(patient_id, timestamp)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_audit_event ON agent_audit_logs(event_id)")

    # Check and add columns to patients if they don't exist yet
    cursor.execute("PRAGMA table_info(patients)")
    cols = [r["name"] for r in cursor.fetchall()]
    if "state" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN state TEXT DEFAULT 'Tamil Nadu'")
    if "setting" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN setting TEXT DEFAULT 'Urban'")
    if "waist_circumference" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN waist_circumference REAL DEFAULT 88.0")
    if "preferred_language" not in cols:
        cursor.execute("ALTER TABLE patients ADD COLUMN preferred_language TEXT DEFAULT 'en'")

    # 8. patient_intakes (verified meal intake & activity history)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS patient_intakes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        meal_description TEXT,
        carbs_grams REAL,
        minutes_ago INTEGER,
        meal_type TEXT,
        activity_description TEXT,
        postprandial_flux REAL,
        created_at TEXT,
        intake_id TEXT,
        original_language TEXT DEFAULT 'en',
        original_text TEXT,
        normalized_items_json TEXT,
        portion_size TEXT DEFAULT 'medium',
        is_confirmed INTEGER DEFAULT 0,
        requires_confirmation INTEGER DEFAULT 1,
        uncertain_fields_json TEXT,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_intake_patient ON patient_intakes(patient_id, timestamp)")

    # Add columns if upgrading existing patient_intakes table
    cursor.execute("PRAGMA table_info(patient_intakes)")
    pi_cols = [r["name"] for r in cursor.fetchall()]
    new_cols = [
        ("intake_id", "TEXT"),
        ("original_language", "TEXT DEFAULT 'en'"),
        ("original_text", "TEXT"),
        ("normalized_items_json", "TEXT"),
        ("portion_size", "TEXT DEFAULT 'medium'"),
        ("is_confirmed", "INTEGER DEFAULT 0"),
        ("requires_confirmation", "INTEGER DEFAULT 1"),
        ("uncertain_fields_json", "TEXT")
    ]
    for col_name, col_type in new_cols:
        if col_name not in pi_cols:
            cursor.execute(f"ALTER TABLE patient_intakes ADD COLUMN {col_name} {col_type}")

    # 9. patient_reports (models reports generated in patient/clinician workflows)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS patient_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        report_id TEXT UNIQUE NOT NULL,
        patient_id TEXT NOT NULL,
        generated_by TEXT DEFAULT 'patient',
        title TEXT NOT NULL,
        glucose_level REAL,
        risk_score REAL,
        risk_category TEXT,
        hba1c REAL,
        findings TEXT,
        recommendations_json TEXT,
        doctor_notes TEXT,
        doctor_reviewed INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_reports_patient ON patient_reports(patient_id, created_at)")

    # 10. doctor_recommendations (specific tips & tricks sent by doctor to lower sugar)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS doctor_recommendations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id TEXT NOT NULL,
        doctor_name TEXT DEFAULT 'Dr. Sharma',
        category TEXT DEFAULT 'Diet',
        title TEXT NOT NULL,
        tip_text TEXT NOT NULL,
        action_type TEXT DEFAULT 'immediate_action',
        is_acknowledged INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_tips_patient ON doctor_recommendations(patient_id, created_at)")

    # Seed initial reports & tips if empty
    cursor.execute("SELECT COUNT(*) as count FROM patient_reports")
    if cursor.fetchone()["count"] == 0:
        initial_reports = [
            (
                "RPT-GT0001-01", "GT-0001", "patient",
                "Postprandial Excursion Risk Evaluation",
                161.0, 0.74, "Elevated Risk", 8.6,
                "Model detected rising postprandial slope (+2.8 mg/dL/min) after lunch. Calibrated 120-min excursion risk is 74%.",
                json.dumps(["15-minute post-meal brisk walk", "Drink 500ml water immediately", "Avoid refined carbs in next snack"]),
                "Observed lunchtime spike. Prescribed post-meal walk and hydration protocol.", 1,
                "2026-10-17T09:45:00"
            ),
            (
                "RPT-GT0001-02", "GT-0001", "patient",
                "Morning Dawn Phenomenon Assessment",
                154.0, 0.62, "Moderate Risk", 8.6,
                "Fasting morning glucose baseline elevated at 154 mg/dL. Elevated hepatic gluconeogenesis overnight.",
                json.dumps(["Maintain consistent dinner time before 8 PM", "Light evening walk", "Metformin adherence check"]),
                "Reviewed. Fasting sugar higher than target (<130). Monitoring evening meal carbs.", 1,
                "2026-10-16T08:15:00"
            ),
            (
                "RPT-GT0001-03", "GT-0001", "patient",
                "Evening Glycemic Stability Analysis",
                142.0, 0.38, "In Safe Range", 8.6,
                "Stable glycemic response observed following high-fiber vegetable dal intake. Rate of change steady at -0.5 mg/dL/min.",
                json.dumps(["Keep high-fiber vegetable portion ratio", "Continue routine post-dinner pacing"]),
                "Good stability maintained overnight.", 1,
                "2026-10-15T20:30:00"
            ),
            (
                "RPT-GT0002-01", "GT-0002", "patient",
                "Pre-Diabetes Post-Carbohydrate Response",
                138.0, 0.45, "Moderate Risk", 6.1,
                "Elevated glycemic excursion following white rice intake. Mild insulin resistance pattern.",
                json.dumps(["Replace white rice with brown rice/quinoa", "Brisk 10-minute walk"]),
                "Advised low GI swap.", 1,
                "2026-10-17T08:30:00"
            ),
            (
                "RPT-GT0003-01", "GT-0003", "patient",
                "Continuous Glycemic Profile - GLP-1 Maintained",
                108.0, 0.12, "Optimal / Low Risk", 6.7,
                "Optimal glycemic control. Time in range 92%. Postprandial excursion minimal.",
                json.dumps(["Continue current diet and medication routine"]),
                "Excellent control. Keep current regimen.", 1,
                "2026-10-17T07:15:00"
            )
        ]
        cursor.executemany("""
            INSERT INTO patient_reports (
                report_id, patient_id, generated_by, title, glucose_level,
                risk_score, risk_category, hba1c, findings, recommendations_json,
                doctor_notes, doctor_reviewed, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, initial_reports)

    cursor.execute("SELECT COUNT(*) as count FROM doctor_recommendations")
    if cursor.fetchone()["count"] == 0:
        initial_tips = [
            (
                "GT-0001", "Dr. Sharma", "Exercise",
                "🚶‍♂️ 15-Minute Post-Meal Brisk Walk Protocol",
                "Take a brisk 15-minute walk within 30 minutes after your meal. This activates muscle GLUT-4 transporters and can drop your peak sugar by 25–35 mg/dL without extra insulin.",
                "immediate_action", 1, "2026-10-17T10:00:00"
            ),
            (
                "GT-0001", "Dr. Sharma", "Hydration",
                "💧 Immediate Water Flush (500 mL)",
                "Drink two glasses of lukewarm water immediately. Proper hydration assists the kidneys in clearing excess circulating glucose and reduces blood viscosity.",
                "immediate_action", 0, "2026-10-17T09:50:00"
            ),
            (
                "GT-0001", "Dr. Sharma", "Diet",
                "🥗 Fiber-First Eating Sequence",
                "Always eat non-starchy vegetables (salad/cucumber/greens) and dal first, wait 5 minutes, then eat rice or roti. This slows gastric absorption and blunts the spike.",
                "lifestyle_trick", 0, "2026-10-16T14:20:00"
            ),
            (
                "GT-0002", "Dr. Sharma", "Diet",
                "🌾 Low-Glycemic Index Grain Swap",
                "Replace polished white rice with brown rice, millet, or oats. Pair every carb with healthy fats or protein.",
                "lifestyle_trick", 1, "2026-10-17T08:45:00"
            )
        ]
        cursor.executemany("""
            INSERT INTO doctor_recommendations (
                patient_id, doctor_name, category, title, tip_text, action_type, is_acknowledged, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, initial_tips)

    conn.commit()
    conn.close()

# Auto-initialize and migrate tables on module load
try:
    init_db()
except Exception as _e:
    pass
