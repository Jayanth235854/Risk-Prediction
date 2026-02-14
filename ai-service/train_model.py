"""
Student Dropout Prediction - ML Model Training Pipeline
Complete implementation with data preprocessing, feature engineering, and model training
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (classification_report, confusion_matrix, roc_auc_score, 
                            roc_curve, precision_recall_curve, f1_score, accuracy_score)
import joblib
import warnings
warnings.filterwarnings('ignore')

# Set style for visualizations
sns.set_style('whitegrid')
plt.rcParams['figure.figsize'] = (12, 8)


class StudentDropoutPredictor:
    """
    Complete ML pipeline for predicting student dropout risk
    """
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_names = None
        self.feature_importance = None
        
    def load_data(self, filepath):
        """Load the student dataset"""
        print(f"Loading data from {filepath}...")
        df = pd.read_csv(filepath)
        print(f"Loaded {len(df)} student records")
        print(f"Columns: {list(df.columns)}")
        return df
    
    def explore_data(self, df):
        """Exploratory Data Analysis"""
        print("\n" + "="*60)
        print("EXPLORATORY DATA ANALYSIS")
        print("="*60)
        
        print("\nDataset Shape:", df.shape)
        print("\nMissing Values:")
        print(df.isnull().sum())
        
        print("\nTarget Variable Distribution:")
        print(df['dropout'].value_counts())
        print(f"\nDropout Rate: {df['dropout'].mean()*100:.2f}%")
        
        print("\nRisk Level Distribution:")
        print(df['risk_level'].value_counts())
        
        # Statistical summary
        print("\nNumerical Features Summary:")
        print(df.describe())
        
        return df
    
    def feature_engineering(self, df):
        """Create additional features from existing data"""
        print("\n" + "="*60)
        print("FEATURE ENGINEERING")
        print("="*60)
        
        # Create a copy to avoid modifying original
        df = df.copy()
        
        # 1. Academic performance indicators
        df['academic_performance_category'] = pd.cut(df['average_score'], 
                                                     bins=[0, 40, 60, 80, 100],
                                                     labels=['Poor', 'Average', 'Good', 'Excellent'])
        
        # 2. Attendance categories
        df['attendance_category'] = pd.cut(df['attendance_rate'],
                                          bins=[0, 75, 85, 95, 100],
                                          labels=['Critical', 'Low', 'Good', 'Excellent'])
        
        # 3. Distance impact
        df['distance_impact'] = (df['distance_to_school_km'] > 5).astype(int)
        
        # 4. Family support indicator
        df['family_support_score'] = 0
        df.loc[df['parent_engagement'] == 'High', 'family_support_score'] += 2
        df.loc[df['parent_engagement'] == 'Medium', 'family_support_score'] += 1
        df.loc[df['parent_education'].isin(['Graduate', 'Higher Secondary']), 'family_support_score'] += 1
        df.loc[df['single_parent'] == 0, 'family_support_score'] += 1
        
        # 5. Economic stress indicator
        df['economic_stress'] = ((df['family_income'] == 'Low') & 
                                (df['num_siblings'] > 2)).astype(int)
        
        # 6. Combined risk indicator (attendance + performance)
        df['attendance_performance_risk'] = ((df['attendance_rate'] < 80) & 
                                            (df['average_score'] < 50)).astype(int)
        
        # 7. Score variance across subjects
        df['score_variance'] = df[['math_score', 'science_score', 
                                   'language_score', 'social_score']].var(axis=1)
        
        # 8. Engagement score
        df['engagement_score'] = (df['participation_score'] * 0.4 + 
                                 df['homework_completion_rate'] * 0.4 + 
                                 df['extracurricular_activities'] * 20 * 0.2)
        
        print("✓ Created engineered features:")
        print("  - academic_performance_category")
        print("  - attendance_category")
        print("  - distance_impact")
        print("  - family_support_score")
        print("  - economic_stress")
        print("  - attendance_performance_risk")
        print("  - score_variance")
        print("  - engagement_score")
        
        return df
    
    def prepare_features(self, df, is_training=True):
        """Prepare features for modeling"""
        print("\n" + "="*60)
        print("FEATURE PREPARATION")
        print("="*60)
        
        # Make a copy
        df = df.copy()
        
        # Select features for modeling
        numerical_features = [
            'age', 'num_siblings', 'distance_to_school_km',
            'math_score', 'science_score', 'language_score', 'social_score',
            'average_score', 'attendance_rate', 'disciplinary_incidents',
            'participation_score', 'homework_completion_rate',
            'family_support_score', 'score_variance', 'engagement_score'
        ]
        
        categorical_features = [
            'gender', 'location', 'family_income', 'parent_education',
            'grade_trend', 'parent_engagement', 'academic_performance_category',
            'attendance_category'
        ]
        
        binary_features = [
            'single_parent', 'transport_available', 'extracurricular_activities',
            'previous_dropout_in_family', 'health_issues', 'financial_stress',
            'distance_impact', 'economic_stress', 'attendance_performance_risk'
        ]
        
        # Handle categorical features - Label Encoding
        if is_training:
            for col in categorical_features:
                le = LabelEncoder()
                df[col + '_encoded'] = le.fit_transform(df[col].astype(str))
                self.label_encoders[col] = le
        else:
            for col in categorical_features:
                if col in self.label_encoders:
                    df[col + '_encoded'] = self.label_encoders[col].transform(df[col].astype(str))
        
        # Combine all features
        encoded_categorical = [col + '_encoded' for col in categorical_features]
        all_features = numerical_features + encoded_categorical + binary_features
        
        X = df[all_features]
        
        if is_training:
            self.feature_names = all_features
        
        print(f"✓ Prepared {len(all_features)} features")
        print(f"  - Numerical: {len(numerical_features)}")
        print(f"  - Categorical: {len(categorical_features)}")
        print(f"  - Binary: {len(binary_features)}")
        
        return X
    
    def train_model(self, X_train, y_train, X_test, y_test):
        """Train and evaluate multiple models"""
        print("\n" + "="*60)
        print("MODEL TRAINING")
        print("="*60)
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Initialize models
        models = {
            'Logistic Regression': LogisticRegression(random_state=42, max_iter=1000),
            'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42, 
                                                   max_depth=10, min_samples_split=10),
            'Gradient Boosting': GradientBoostingClassifier(n_estimators=100, random_state=42,
                                                           max_depth=5, learning_rate=0.1)
        }
        
        results = {}
        
        print("\nTraining models...")
        for name, model in models.items():
            print(f"\n{name}:")
            
            # Train
            if name == 'Logistic Regression':
                model.fit(X_train_scaled, y_train)
                y_pred = model.predict(X_test_scaled)
                y_pred_proba = model.predict_proba(X_test_scaled)[:, 1]
            else:
                model.fit(X_train, y_train)
                y_pred = model.predict(X_test)
                y_pred_proba = model.predict_proba(X_test)[:, 1]
            
            # Evaluate
            accuracy = accuracy_score(y_test, y_pred)
            f1 = f1_score(y_test, y_pred)
            roc_auc = roc_auc_score(y_test, y_pred_proba)
            
            print(f"  Accuracy: {accuracy:.4f}")
            print(f"  F1-Score: {f1:.4f}")
            print(f"  ROC-AUC: {roc_auc:.4f}")
            
            results[name] = {
                'model': model,
                'accuracy': accuracy,
                'f1': f1,
                'roc_auc': roc_auc,
                'y_pred': y_pred,
                'y_pred_proba': y_pred_proba
            }
        
        # Select best model based on F1-score (balance precision and recall)
        best_model_name = max(results, key=lambda x: results[x]['f1'])
        self.model = results[best_model_name]['model']
        
        print(f"\n✓ Best Model: {best_model_name} (F1-Score: {results[best_model_name]['f1']:.4f})")
        
        return results, best_model_name
    
    def evaluate_model(self, y_test, y_pred, y_pred_proba, model_name):
        """Detailed model evaluation"""
        print("\n" + "="*60)
        print(f"DETAILED EVALUATION - {model_name}")
        print("="*60)
        
        # Classification Report
        print("\nClassification Report:")
        print(classification_report(y_test, y_pred, 
                                   target_names=['Not Dropout', 'Dropout']))
        
        # Confusion Matrix
        cm = confusion_matrix(y_test, y_pred)
        print("\nConfusion Matrix:")
        print(cm)
        
        tn, fp, fn, tp = cm.ravel()
        print(f"\nTrue Negatives (Correctly predicted non-dropouts): {tn}")
        print(f"False Positives (False alarms): {fp}")
        print(f"False Negatives (Missed dropouts - CRITICAL): {fn}")
        print(f"True Positives (Correctly identified dropouts): {tp}")
        
        # Calculate additional metrics
        sensitivity = tp / (tp + fn) if (tp + fn) > 0 else 0
        specificity = tn / (tn + fp) if (tn + fp) > 0 else 0
        precision = tp / (tp + fp) if (tp + fp) > 0 else 0
        
        print(f"\nSensitivity (Recall): {sensitivity:.4f} - % of actual dropouts we catch")
        print(f"Specificity: {specificity:.4f} - % of non-dropouts correctly identified")
        print(f"Precision: {precision:.4f} - % of predicted dropouts that are correct")
        
        return cm
    
    def plot_feature_importance(self, model_name):
        """Plot feature importance for tree-based models"""
        if hasattr(self.model, 'feature_importances_'):
            importance_df = pd.DataFrame({
                'feature': self.feature_names,
                'importance': self.model.feature_importances_
            }).sort_values('importance', ascending=False)
            
            self.feature_importance = importance_df
            
            plt.figure(figsize=(12, 8))
            sns.barplot(data=importance_df.head(20), x='importance', y='feature')
            plt.title(f'Top 20 Feature Importance - {model_name}')
            plt.xlabel('Importance Score')
            plt.ylabel('Feature')
            plt.tight_layout()
            plt.savefig('feature_importance.png', dpi=300, bbox_inches='tight')
            print("\n✓ Feature importance plot saved: feature_importance.png")
            
            print("\nTop 10 Most Important Features:")
            for idx, row in importance_df.head(10).iterrows():
                print(f"  {row['feature']}: {row['importance']:.4f}")
    
    def plot_roc_curve(self, y_test, y_pred_proba, model_name):
        """Plot ROC curve"""
        fpr, tpr, thresholds = roc_curve(y_test, y_pred_proba)
        roc_auc = roc_auc_score(y_test, y_pred_proba)
        
        plt.figure(figsize=(10, 8))
        plt.plot(fpr, tpr, color='darkorange', lw=2, 
                label=f'ROC curve (AUC = {roc_auc:.2f})')
        plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
        plt.xlim([0.0, 1.0])
        plt.ylim([0.0, 1.05])
        plt.xlabel('False Positive Rate')
        plt.ylabel('True Positive Rate (Recall)')
        plt.title(f'ROC Curve - {model_name}')
        plt.legend(loc="lower right")
        plt.grid(True, alpha=0.3)
        plt.tight_layout()
        plt.savefig('roc_curve.png', dpi=300, bbox_inches='tight')
        print("✓ ROC curve saved: roc_curve.png")
    
    def plot_confusion_matrix(self, cm, model_name):
        """Plot confusion matrix heatmap"""
        plt.figure(figsize=(8, 6))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                   xticklabels=['Not Dropout', 'Dropout'],
                   yticklabels=['Not Dropout', 'Dropout'])
        plt.title(f'Confusion Matrix - {model_name}')
        plt.ylabel('Actual')
        plt.xlabel('Predicted')
        plt.tight_layout()
        plt.savefig('confusion_matrix.png', dpi=300, bbox_inches='tight')
        print("✓ Confusion matrix saved: confusion_matrix.png")
    
    def save_model(self, filepath='student_dropout_model.pkl'):
        """Save the trained model and preprocessing objects"""
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'label_encoders': self.label_encoders,
            'feature_names': self.feature_names,
            'feature_importance': self.feature_importance
        }
        joblib.dump(model_data, filepath)
        print(f"\n✓ Model saved: {filepath}")
    
    def load_model(self, filepath='student_dropout_model.pkl'):
        """Load a trained model"""
        model_data = joblib.load(filepath)
        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.label_encoders = model_data['label_encoders']
        self.feature_names = model_data['feature_names']
        self.feature_importance = model_data.get('feature_importance')
        print(f"✓ Model loaded from {filepath}")
    
    def predict_single_student(self, student_data):
        """Predict dropout risk for a single student"""
        # Prepare features
        X = self.prepare_features(student_data, is_training=False)
        
        # Predict
        if isinstance(self.model, LogisticRegression):
            X_scaled = self.scaler.transform(X)
            prediction = self.model.predict(X_scaled)[0]
            probability = self.model.predict_proba(X_scaled)[0]
        else:
            prediction = self.model.predict(X)[0]
            probability = self.model.predict_proba(X)[0]
        
        risk_probability = probability[1] * 100
        
        # Determine risk level
        if risk_probability > 70:
            risk_level = "High Risk"
            action = "Immediate intervention required"
        elif risk_probability > 40:
            risk_level = "Medium Risk"
            action = "Monitor closely and provide support"
        else:
            risk_level = "Low Risk"
            action = "Continue regular monitoring"
        
        return {
            'prediction': 'Dropout' if prediction == 1 else 'Not Dropout',
            'risk_probability': round(risk_probability, 2),
            'risk_level': risk_level,
            'recommended_action': action
        }


def main():
    """Main execution pipeline"""
    print("="*60)
    print("STUDENT DROPOUT PREDICTION - ML PIPELINE")
    print("="*60)
    
    # Initialize predictor
    predictor = StudentDropoutPredictor()
    
    # Load data
    df = predictor.load_data('student_dropout_data.csv')
    
    # Explore data
    df = predictor.explore_data(df)
    
    # Feature engineering
    df = predictor.feature_engineering(df)
    
    # Prepare features
    X = predictor.prepare_features(df, is_training=True)
    y = df['dropout']
    
    # Split data
    print("\n" + "="*60)
    print("DATA SPLITTING")
    print("="*60)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"Training set: {len(X_train)} samples")
    print(f"Test set: {len(X_test)} samples")
    print(f"Training set dropout rate: {y_train.mean()*100:.2f}%")
    print(f"Test set dropout rate: {y_test.mean()*100:.2f}%")
    
    # Train models
    results, best_model_name = predictor.train_model(X_train, y_train, X_test, y_test)
    
    # Detailed evaluation
    best_results = results[best_model_name]
    cm = predictor.evaluate_model(y_test, best_results['y_pred'], 
                                  best_results['y_pred_proba'], best_model_name)
    
    # Visualizations
    print("\n" + "="*60)
    print("GENERATING VISUALIZATIONS")
    print("="*60)
    predictor.plot_feature_importance(best_model_name)
    predictor.plot_roc_curve(y_test, best_results['y_pred_proba'], best_model_name)
    predictor.plot_confusion_matrix(cm, best_model_name)
    
    # Save model
    predictor.save_model('student_dropout_model.pkl')
    
    # Test prediction on a sample student
    print("\n" + "="*60)
    print("SAMPLE PREDICTION")
    print("="*60)
    sample_student = df.iloc[[0]]
    result = predictor.predict_single_student(sample_student)
    print(f"\nStudent ID: {sample_student['student_id'].values[0]}")
    print(f"Prediction: {result['prediction']}")
    print(f"Risk Probability: {result['risk_probability']}%")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Recommended Action: {result['recommended_action']}")
    
    print("\n" + "="*60)
    print("PIPELINE COMPLETE!")
    print("="*60)
    print("\nGenerated files:")
    print("  1. student_dropout_model.pkl - Trained model")
    print("  2. feature_importance.png - Feature importance visualization")
    print("  3. roc_curve.png - ROC curve")
    print("  4. confusion_matrix.png - Confusion matrix")


if __name__ == "__main__":
    main()
