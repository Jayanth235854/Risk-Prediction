"""
Flask API for Student Dropout Prediction & NLP Analysis
Integration of Dropout Prediction Model and Student Voice Analysis
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import numpy as np
from datetime import datetime
from textblob import TextBlob
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

# Global variables for model artifacts
model = None
scaler = None
label_encoders = {}
feature_names = []

def load_ai_model():
    """Load the trained model artifacts safely"""
    global model, scaler, label_encoders, feature_names
    try:
        model_path = 'student_dropout_model.pkl'
        if not os.path.exists(model_path):
            print(f"Warning: Model file {model_path} not found. Prediction endpoints will fail.")
            return

        print(f"Loading trained model from {model_path}...")
        model_data = joblib.load(model_path)
        model = model_data['model']
        scaler = model_data['scaler']
        label_encoders = model_data['label_encoders']
        feature_names = model_data['feature_names']
        print("✓ Model loaded successfully")
    except Exception as e:
        print(f"Error loading model: {e}")

# Initial load
load_ai_model()

def prepare_input_features(student_data):
    """
    Prepare input features from raw student data (Extended for Advanced AI)
    """
    # Simply return the dictionary as dataframe for easier processing
    # In a real scenario, we would match the exact columns expected by the trained model.
    # Since we are updating to a heuristic model for now:
    return pd.DataFrame([student_data])

def calculate_heuristic_risk(data):
    """
    Advanced Heuristic Risk Scoring (Simulating a trained model)
    Range: 0 to 100
    """
    score = 0
    reasons = []

    # 1. Academic Performance (Weight: 35%)
    avg_score = float(data.get('average_score', 0))
    if avg_score < 40:
        score += 35
        reasons.append("Critical failure in academic performance")
    elif avg_score < 50:
        score += 25
        reasons.append("Low academic average")
    elif avg_score < 60:
        score += 15
        
    grade_progression = data.get('grade_progression', 'Stable')
    if grade_progression == 'Declining':
        score += 10
        reasons.append("Grades are declining")
        
    assignment_rate = int(data.get('assignment_completion_rate', 100))
    if assignment_rate < 50:
        score += 10
        reasons.append("Poor assignment completion")

    # 2. Attendance (Weight: 25%)
    attendance = float(data.get('attendance_rate', 100))
    absences = int(data.get('number_of_absences', 0))
    
    if attendance < 75:
        score += 25
        reasons.append("Critical attendance issues")
    elif attendance < 85:
        score += 15
        reasons.append("Low attendance")
        
    if absences > 10:
        score += 10
        reasons.append("High number of absences")

    # 3. Behavior & Engagement (Weight: 15%)
    incidents = int(data.get('disciplinary_incidents', 0))
    if incidents > 2:
        score += 15
        reasons.append("Repeated disciplinary incidents")
    elif incidents > 0:
        score += 5
        
    participation = float(data.get('participation_score', 0)) # 1-10
    if participation < 3:
        score += 5
        
    # 4. Socio-Economic & Family (Weight: 15%)
    if int(data.get('financial_issues', 0)) == 1:
        score += 10
        reasons.append("Financial stress factors")
        
    if int(data.get('single_parent', 0)) == 1:
        score += 5
        
    parent_eng = data.get('parent_engagement', 'Medium')
    if parent_eng == 'Low':
        score += 5
        reasons.append("Low parent engagement")

    # 5. Background Risk (Weight: 10%)
    if int(data.get('previous_dropout_in_family', 0)) == 1:
        score += 10
        reasons.append("History of dropout in family")
        
    if int(data.get('health_issues', 0)) == 1:
        score += 5
        reasons.append("Health issues reported")

    # 6. Cognitive Performance (IQ Test)
    iq_score = int(data.get('iq_score', 0))
    if iq_score > 0: # Only if test taken
        if iq_score < 50:
            score += 2
            reasons.append("Low cognitive test performance (+2% Risk)")
        elif iq_score > 50:
            score -= 3 # Protective factor
            reasons.append("Good cognitive performance (-3% Risk)")
        
        # Advanced Logic 1: Underachievement Detection
        if iq_score > 110 and avg_score < 60:
            score += 10
            reasons.append("Underachievement: High Potential but Low Performance")

    # --- Advanced Compound Factors ---
    
    # Advanced Logic 2: Academic Spiral
    if grade_progression == 'Declining' and avg_score < 60:
        score += 10
        reasons.append("Academic Spiral: Failing grades with declining trend")

    # Advanced Logic 3: Disengagement Syndrome
    if attendance < 80 and assignment_rate < 60:
        score += 10
        reasons.append("Disengagement Syndrome: Low attendance & incomplete work")

    # Advanced Logic 4: High Stress Environment
    if int(data.get('financial_issues', 0)) == 1 and parent_eng == 'Low':
        score += 5
        reasons.append("High Stress Environment: Financial constraint with low support")

    return min(max(score, 0), 99), reasons

def generate_recommendations(student_data, risk_level, reasons):
    """
    Generate personalized recommendations based on specific risk drivers
    """
    recommendations = []
    
    # Map reasons to interventions
    for reason in reasons:
        if "academic" in reason.lower() or "grades" in reason.lower():
            recommendations.append({
                "category": "Academic Support",
                "priority": "High",
                "action": "Enroll in remedial classes for core subjects.",
                "details": reason
            })
        if "attendance" in reason.lower() or "absences" in reason.lower():
            recommendations.append({
                "category": "Attendance",
                "priority": "High",
                "action": "Schedule meeting with counselor to discuss attendance barriers.",
                "details": reason
            })
        if "financial" in reason.lower():
             recommendations.append({
                "category": "Financial Aid",
                "priority": "Medium",
                "action": "Connect with school social worker for resource assistance.",
                "details": reason
            })
        if "disciplinary" in reason.lower():
             recommendations.append({
                "category": "Behavioral Counseling",
                "priority": "High",
                "action": "Initiate positive behavioral intervention plan.",
                "details": reason
            })

    if not recommendations:
        recommendations.append({
            "category": "General",
            "priority": "Low",
            "action": "Continue monitoring progress.",
            "details": "Student is performing well."
        })
        
    return recommendations


@app.route('/', methods=['GET'])
def home():
    """API home endpoint"""
    return jsonify({
        'message': 'SmartEdu AI Service',
        'version': '2.0',
        'endpoints': {
            '/predict': 'POST - Predict dropout risk',
            '/nlp/sentiment': 'POST - Analyze text sentiment',
            '/nlp/intent': 'POST - Classify user intent',
            '/health': 'GET - Check API health'
        }
    })


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'timestamp': datetime.now().isoformat()
    })


@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict dropout risk for a single student
    """
    try:
        student_data = request.get_json()
        if not student_data:
            return jsonify({'error': 'No data provided'}), 400
        
        student_id = student_data.get('student_id', 'Unknown')
        
        # EXPERT SYSTEM MODE (Heuristic)
        # We prioritize this now to support the "Advanced AI" feature requests immediately
        # without retraining a model.
        risk_probability, reasons = calculate_heuristic_risk(student_data)
        
        # Determine risk level
        if risk_probability > 70:
            risk_level = "High"
            alert_status = "Critical"
        elif risk_probability > 40:
            risk_level = "Medium"
            alert_status = "Warning"
        else:
            risk_level = "Low"
            alert_status = "Normal"
        
        # Generate recommendations based on the heuristic reasons
        recommendations = generate_recommendations(student_data, risk_level, reasons)
        
        # Serialize recommendations to JSON string if needed, but here we return object
        # The Java backend expects a JSON string for AI recommendations field, 
        # but receives the full JSON response first.
        
        response = {
            'student_id': student_id,
            'prediction': {
                'dropout_risk': 'Yes' if risk_probability > 50 else 'No',
                'risk_probability': round(risk_probability, 2),
                'risk_level': risk_level,
                'alert_status': alert_status
            },
            'recommendations': recommendations, # Backend will jsonify this
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(response), 200
        
    except Exception as e:
        print(f"Prediction Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': 'Prediction failed',
            'message': str(e)
        }), 500


# --- NLP Endpoints ---

@app.route('/nlp/sentiment', methods=['POST'])
def analyze_sentiment():
    """
    Analyze sentiment of student feedback or notes.
    Input: {"text": "I feel really stressed about math."}
    """
    try:
        data = request.get_json()
        text = data.get('text', '')
        if not text:
            return jsonify({'error': 'No text provided'}), 400

        blob = TextBlob(text)
        polarity = blob.sentiment.polarity # -1.0 to 1.0
        subjectivity = blob.sentiment.subjectivity # 0.0 to 1.0

        if polarity > 0.1:
            sentiment_label = "Positive"
        elif polarity < -0.1:
            sentiment_label = "Negative"
        else:
            sentiment_label = "Neutral"

        return jsonify({
            'text': text,
            'sentiment': sentiment_label,
            'score': round(polarity, 2),
            'subjectivity': round(subjectivity, 2)
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/nlp/intent', methods=['POST'])
def classify_intent():
    """
    Classify the intent of a student's message.
    Input: {"text": "I need help with my calculus homework."}
    """
    try:
        data = request.get_json()
        text = data.get('text', '').lower()
        
        intent = "General Inquiry"
        confidence = 0.5

        # Simple keyword-based classification (Placeholder for advanced model)
        keywords = {
            "Academic Support": ["homework", "assignment", "math", "science", "fail", "study", "tutor", "grade"],
            "Emotional Support": ["stress", "anxiety", "depressed", "sad", "worried", "scared", "alone"],
            "Financial Aid": ["money", "fee", "scholarship", "afford", "cost", "financial"],
            "Administrative": ["schedule", "enroll", "drop", "class", "form", "admin"]
        }

        for category, words in keywords.items():
            if any(word in text for word in words):
                intent = category
                confidence = 0.8
                break
        
        return jsonify({
            'text': data.get('text', ''),
            'intent': intent,
            'confidence': confidence
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    print("Starting SmartEdu AI Service on port 5000...")
    app.run(debug=True, host='0.0.0.0', port=5000)
