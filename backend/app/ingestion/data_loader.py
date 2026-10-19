import json
import math
import random
from datetime import datetime, timedelta
from ..db.database import get_db_connection

def generate_patient_records():
    """Generates synthetic patients and clinical history."""
    patients = [
        {
            "id": "GT-0001",
            "name": "Elena Rostova",
            "age": 58,
            "gender": "Female",
            "cohort_type": "Type 2 Diabetes (High Excursion Risk)",
            "diagnosis_summary": "T2D (7 yrs) with recurrent postprandial hyperglycemia, Mild Neuropathy",
            "description": "58-year-old female with insulin resistance, elevated baseline HbA1c, and frequent excursions >180 mg/dL following midday meals.",
            "avatar_color": "#ef4444",
            "state": "Tamil Nadu",
            "setting": "Urban",
            "waist_circumference": 92.0,
            "clinical": [
                {"category": "diagnosis", "name": "Type 2 Diabetes Mellitus", "value": "E11.9", "unit": "ICD-10", "notes": "Active, uncontrolled postprandial excursions"},
                {"category": "diagnosis", "name": "Essential Hypertension", "value": "I10", "unit": "ICD-10", "notes": "Managed with ACE inhibitor"},
                {"category": "diagnosis", "name": "Diabetic Peripheral Neuropathy", "value": "E11.40", "unit": "ICD-10", "notes": "Bilateral mild loss of vibratory sense"},
                {"category": "lab", "name": "Hemoglobin A1c", "value": "8.6", "unit": "%", "notes": "Target < 7.0%"},
                {"category": "lab", "name": "eGFR (CKD-EPI)", "value": "68", "unit": "mL/min/1.73m²", "notes": "Mildly decreased renal function"},
                {"category": "lab", "name": "Fasting Plasma Glucose", "value": "154", "unit": "mg/dL", "notes": "Morning draw"},
                {"category": "lab", "name": "Serum Creatinine", "value": "1.08", "unit": "mg/dL", "notes": "Stable"},
                {"category": "lab", "name": "Lipid Panel - LDL", "value": "128", "unit": "mg/dL", "notes": "Statin therapy recommended"},
                {"category": "medication", "name": "Metformin HCl", "value": "1000 mg", "unit": "oral, BID", "notes": "With breakfast and dinner"},
                {"category": "medication", "name": "Glipizide", "value": "5 mg", "unit": "oral, daily", "notes": "Before breakfast"},
                {"category": "medication", "name": "Lisinopril", "value": "20 mg", "unit": "oral, daily", "notes": "Morning"},
                {"category": "vital", "name": "Baseline BMI", "value": "31.4", "unit": "kg/m²", "notes": "Obese Class I"},
                {"category": "vital", "name": "Blood Pressure", "value": "136/84", "unit": "mmHg", "notes": "Sitting resting"}
            ]
        },
        {
            "id": "GT-0002",
            "name": "Marcus Vance",
            "age": 46,
            "gender": "Male",
            "cohort_type": "Pre-diabetes / Metabolic Syndrome",
            "diagnosis_summary": "Impaired Fasting Glucose, Hypertriglyceridemia, High Stress Profile",
            "description": "46-year-old male executive with sedentary desk occupation, elevated sympathetic tone, sensitive to refined carbohydrates.",
            "avatar_color": "#f59e0b",
            "state": "Maharashtra",
            "setting": "Urban",
            "waist_circumference": 96.0,
            "clinical": [
                {"category": "diagnosis", "name": "Impaired Glucose Tolerance", "value": "R73.02", "unit": "ICD-10", "notes": "Pre-diabetic glycemic range"},
                {"category": "diagnosis", "name": "Primary Hyperlipidemia", "value": "E78.0", "unit": "ICD-10", "notes": "High triglycerides, low HDL"},
                {"category": "lab", "name": "Hemoglobin A1c", "value": "6.1", "unit": "%", "notes": "Pre-diabetic threshold 5.7 - 6.4%"},
                {"category": "lab", "name": "eGFR (CKD-EPI)", "value": "94", "unit": "mL/min/1.73m²", "notes": "Normal kidney function"},
                {"category": "lab", "name": "Fasting Plasma Glucose", "value": "118", "unit": "mg/dL", "notes": "Slightly elevated"},
                {"category": "medication", "name": "Atorvastatin", "value": "20 mg", "unit": "oral, daily", "notes": "Evening"},
                {"category": "medication", "name": "Lifestyle Counseling", "value": "Prescribed", "unit": "diet + cardio", "notes": "150 min aerobic exercise weekly"},
                {"category": "vital", "name": "Baseline BMI", "value": "28.7", "unit": "kg/m²", "notes": "Overweight"},
                {"category": "vital", "name": "Blood Pressure", "value": "128/80", "unit": "mmHg", "notes": "Resting"}
            ]
        },
        {
            "id": "GT-0003",
            "name": "Sarah Chen",
            "age": 64,
            "gender": "Female",
            "cohort_type": "Type 2 Diabetes (Well-Controlled GLP-1/SGLT2i)",
            "diagnosis_summary": "T2D (4 yrs) well managed on Semaglutide + Empagliflozin, High TIR",
            "description": "64-year-old female retired educator with stable glycemic control, high time in range (>85%), and minimal glycemic variability.",
            "avatar_color": "#10b981",
            "state": "Himachal Pradesh",
            "setting": "Rural",
            "waist_circumference": 82.0,
            "clinical": [
                {"category": "diagnosis", "name": "Type 2 Diabetes Mellitus", "value": "E11.9", "unit": "ICD-10", "notes": "Controlled, target achieved"},
                {"category": "diagnosis", "name": "Mild Osteoarthritis", "value": "M19.90", "unit": "ICD-10", "notes": "Left knee"},
                {"category": "lab", "name": "Hemoglobin A1c", "value": "6.7", "unit": "%", "notes": "Well controlled (< 7.0%)"},
                {"category": "lab", "name": "eGFR (CKD-EPI)", "value": "76", "unit": "mL/min/1.73m²", "notes": "Stable on SGLT2 inhibitor"},
                {"category": "lab", "name": "Fasting Plasma Glucose", "value": "106", "unit": "mg/dL", "notes": "Target reached"},
                {"category": "medication", "name": "Semaglutide", "value": "0.5 mg", "unit": "subQ, weekly", "notes": "GLP-1 receptor agonist"},
                {"category": "medication", "name": "Empagliflozin", "value": "10 mg", "unit": "oral, daily", "notes": "SGLT2 inhibitor morning"},
                {"category": "medication", "name": "Metformin XR", "value": "500 mg", "unit": "oral, daily", "notes": "Tolerated well"},
                {"category": "vital", "name": "Baseline BMI", "value": "25.8", "unit": "kg/m²", "notes": "Near normal weight"},
                {"category": "vital", "name": "Blood Pressure", "value": "122/76", "unit": "mmHg", "notes": "Normotensive"}
            ]
        }
    ]
    return patients

def generate_sensor_stream(patient_id: str, start_dt: datetime, hours: int = 48):
    """
    Generates realistic 5-minute sampled CGM, Heart Rate, Steps, HRV, and Sleep data.
    Simulates real circadian rhythms, meals (breakfast 8am, lunch 12:30pm, dinner 7pm),
    activity, and patient-specific excursion probabilities.
    """
    random.seed(42 if patient_id == "GT-0001" else (43 if patient_id == "GT-0002" else 44))
    
    total_steps = (hours * 60) // 5  # 5-minute sampling
    readings = []
    
    # Patient baseline parameters
    if patient_id == "GT-0001":
        base_glucose = 145.0
        meal_amplitude = 65.0
        noise_std = 4.0
        hr_base = 78.0
    elif patient_id == "GT-0002":
        base_glucose = 120.0
        meal_amplitude = 42.0
        noise_std = 3.5
        hr_base = 72.0
    else:  # GT-0003
        base_glucose = 108.0
        meal_amplitude = 28.0
        noise_std = 2.5
        hr_base = 66.0

    curr_glucose = base_glucose
    
    for i in range(total_steps):
        t = start_dt + timedelta(minutes=i * 5)
        iso_t = t.strftime("%Y-%m-%dT%H:%M:%S")
        hour_frac = t.hour + t.minute / 60.0
        
        # Meal impulse detection (hours in local time)
        # Breakfast ~ 08:00, Lunch ~ 12:45, Dinner ~ 19:15, Late snack ~ 22:00
        meal_boost = 0.0
        for meal_hour, meal_size in [(8.0, 0.8), (12.75, 1.2), (19.25, 1.0), (22.0, 0.4)]:
            delta_h = hour_frac - meal_hour
            if delta_h < 0:
                delta_h += 24.0
            if 0 <= delta_h <= 3.5:
                # Gamma-shaped absorption curve: rises for 45-60 min then declines
                shape = (delta_h / 0.8) * math.exp(1.0 - (delta_h / 0.8))
                meal_boost += shape * meal_amplitude * meal_size

        # Circadian dawn phenomenon (4am - 7am)
        dawn = 10.0 * math.exp(-((hour_frac - 5.5) ** 2) / 2.0)
        
        # Target glucose with physiological inertia
        target = base_glucose + meal_boost + dawn + random.gauss(0, noise_std)
        # Smooth state update (autoregressive physiological filter)
        curr_glucose = 0.88 * curr_glucose + 0.12 * target
        
        # Clamp to realistic ranges
        curr_glucose = max(60.0, min(320.0, curr_glucose))
        
        # CGM reading
        readings.append({
            "patient_id": patient_id,
            "timestamp": iso_t,
            "signal_type": "cgm",
            "value": round(curr_glucose, 1),
            "unit": "mg/dL",
            "is_simulated": 1
        })
        
        # Steps and Heart Rate (circadian + active hours)
        is_sleeping = 23.5 <= hour_frac or hour_frac < 6.5
        if is_sleeping:
            hr = hr_base - 10 + random.gauss(0, 2)
            steps = 0
            hrv = 65 + random.gauss(0, 5)
            sleep_val = 1.0  # sleep active
        else:
            # Active daytime
            # Occasional walking peaks (e.g. morning walk 7:30, lunchtime 13:00, evening 18:00)
            walk_peak = 0
            if 7.3 <= hour_frac <= 7.8 or 13.0 <= hour_frac <= 13.5 or 18.0 <= hour_frac <= 18.5:
                walk_peak = random.randint(150, 450)
                hr_boost = 25
            else:
                walk_peak = random.randint(5, 45) if random.random() > 0.4 else 0
                hr_boost = 0
                
            hr = hr_base + hr_boost + random.gauss(0, 4)
            steps = walk_peak
            hrv = 42 + random.gauss(0, 4)
            sleep_val = 0.0

        readings.append({
            "patient_id": patient_id,
            "timestamp": iso_t,
            "signal_type": "heart_rate",
            "value": round(max(45.0, hr), 1),
            "unit": "bpm",
            "is_simulated": 1
        })

        if steps > 0:
            readings.append({
                "patient_id": patient_id,
                "timestamp": iso_t,
                "signal_type": "steps",
                "value": float(steps),
                "unit": "steps/5min",
                "is_simulated": 1
            })

        # Intermittent HRV every 15 min
        if i % 3 == 0:
            readings.append({
                "patient_id": patient_id,
                "timestamp": iso_t,
                "signal_type": "hrv",
                "value": round(max(15.0, hrv), 1),
                "unit": "ms (RMSSD)",
                "is_simulated": 1
            })

        # Sleep state reading
        if i % 6 == 0:  # Every 30 min
            readings.append({
                "patient_id": patient_id,
                "timestamp": iso_t,
                "signal_type": "sleep",
                "value": sleep_val,
                "unit": "state",
                "is_simulated": 1
            })

    return readings

def seed_database():
    """Populates initial database if empty."""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) as cnt FROM patients")
    has_patients = cursor.fetchone()["cnt"] > 0
    if has_patients:
        # Backfill existing patients with ICMR-INDIAB geographic attributes
        cursor.execute("UPDATE patients SET state='Tamil Nadu', setting='Urban', waist_circumference=92.0 WHERE id='GT-0001'")
        cursor.execute("UPDATE patients SET state='Maharashtra', setting='Urban', waist_circumference=96.0 WHERE id='GT-0002'")
        cursor.execute("UPDATE patients SET state='Himachal Pradesh', setting='Rural', waist_circumference=82.0 WHERE id='GT-0003'")
        conn.commit()
        conn.close()
        return

    print("Seeding database with synthetic EHR and sensor streams...")
    patients = generate_patient_records()
    base_start_time = datetime(2026, 10, 13, 0, 0, 0)
    
    for p in patients:
        cursor.execute("""
        INSERT INTO patients (id, name, age, gender, cohort_type, diagnosis_summary, description, avatar_color, state, setting, waist_circumference, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            p["id"], p["name"], p["age"], p["gender"], p["cohort_type"],
            p["diagnosis_summary"], p["description"], p["avatar_color"],
            p.get("state", "Tamil Nadu"), p.get("setting", "Urban"), p.get("waist_circumference", 88.0),
            datetime.now().isoformat()
        ))
        
        for c in p["clinical"]:
            cursor.execute("""
            INSERT INTO clinical_records (patient_id, category, name, value, unit, recorded_at, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                p["id"], c["category"], c["name"], c["value"], c.get("unit"),
                base_start_time.isoformat(), c.get("notes")
            ))
            
        # Generate 48h stream
        sensor_data = generate_sensor_stream(p["id"], base_start_time, hours=48)
        for s in sensor_data:
            cursor.execute("""
            INSERT INTO sensor_readings (patient_id, timestamp, signal_type, value, unit, is_simulated)
            VALUES (?, ?, ?, ?, ?, ?)
            """, (
                s["patient_id"], s["timestamp"], s["signal_type"], s["value"], s["unit"], s["is_simulated"]
            ))
            
        # Initial replay session: stream starts at t=0, currently positioned at t=24h (afternoon post-lunch)
        current_replay_time = base_start_time + timedelta(hours=24, minutes=30)
        end_replay_time = base_start_time + timedelta(hours=48)
        
        cursor.execute("""
        INSERT INTO replay_sessions (patient_id, current_time, start_time, end_time, is_active, speed_multiplier, total_streamed)
        VALUES (?, ?, ?, ?, 0, 1, ?)
        """, (
            p["id"], current_replay_time.isoformat(), base_start_time.isoformat(),
            end_replay_time.isoformat(), 294
        ))

    conn.commit()
    conn.close()
    print("Database seeding completed.")
