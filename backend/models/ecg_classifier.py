import tensorflow as tf
import numpy as np
import pandas as pd
from pathlib import Path
from typing import Dict, List, Tuple
import time
from loguru import logger
from config import get_settings

settings = get_settings()


class ECGClassifier:
    """
    ECG Classification model handler for TensorFlow SavedModel format.
    Supports CSV input preprocessing and prediction.
    """
    
    def __init__(self, model_path: str = None):
        self.model_path = model_path or settings.MODEL_PATH
        self.model = None
        self.class_names = [
            "Normal",
            "Abnormal"
           
        ]  # Update with your actual class names
        self.load_model()
    
    def load_model(self):
        """Load the Keras H5 model"""
        try:
            logger.info(f"Loading model from {self.model_path}")
            
            # Load Keras H5 model
            self.model = tf.keras.models.load_model(self.model_path)
            logger.info("Model loaded successfully")
            
            # Log model summary
            logger.info(f"Model input shape: {self.model.input_shape}")
            logger.info(f"Model output shape: {self.model.output_shape}")
            
        except Exception as e:
            logger.error(f"Failed to load model: {str(e)}")
            raise
    
    def preprocess_csv(self, csv_path: str) -> np.ndarray:
        """
        Preprocess CSV ECG data for model input.
        Model expects: (batch_size, 300, 1)
        
        Args:
            csv_path: Path to CSV file
            
        Returns:
            Preprocessed numpy array ready for model input
        """
        try:
            from scipy import signal
            
            # Read CSV file
            df = pd.read_csv(csv_path)
            logger.info(f"CSV shape: {df.shape}")
            
            # Handle different CSV formats
            # Option 1: CSV with headers (time, lead_I, lead_II, ...)
            if 'time' in df.columns or 'Time' in df.columns:
                # Drop time column
                df = df.drop(columns=[col for col in df.columns if col.lower() == 'time'])
            
            # Convert to numpy array
            ecg_data = df.values
            logger.info(f"Data shape after removing time: {ecg_data.shape}")
            
            # If multiple leads, average them into single channel
            if ecg_data.shape[1] > 1:
                logger.info(f"Averaging {ecg_data.shape[1]} leads into single channel")
                ecg_data = np.mean(ecg_data, axis=1, keepdims=True)
            
            # Ensure we have shape (timesteps, 1)
            if len(ecg_data.shape) == 1:
                ecg_data = ecg_data.reshape(-1, 1)
            
            # Resample or Slice logic
            # The model expects exactly 300 timesteps.
            # Downsampling a long recording (e.g. 600k points) to 300 points destroys features.
            # Instead, we take a representative window from the middle of the recording.
            
            target_length = 300
            current_length = ecg_data.shape[0]
            
            if current_length > target_length:
                # Take a window from the middle to avoid startup/end noise
                start_idx = current_length // 2
                end_idx = start_idx + target_length
                
                # Ensure we don't go out of bounds (though unlikely with mid-point logic)
                if end_idx > current_length:
                    start_idx = 0
                    end_idx = target_length
                
                logger.info(f"Slicing window from index {start_idx} to {end_idx} (Total: {current_length})")
                ecg_data = ecg_data[start_idx:end_idx]
                
            elif current_length < target_length:
                # Pad with zeros if too short
                logger.info(f"Padding from {current_length} to {target_length} timesteps")
                padding = np.zeros((target_length - current_length, 1))
                ecg_data = np.concatenate([ecg_data, padding], axis=0)
            
            # Normalize data using z-score normalization
            ecg_data = (ecg_data - np.mean(ecg_data)) / (np.std(ecg_data) + 1e-8)
            
            # Add batch dimension: (1, 300, 1)
            ecg_data = np.expand_dims(ecg_data, axis=0)
            
            logger.info(f"Preprocessed stats: Mean={np.mean(ecg_data):.4f}, Std={np.std(ecg_data):.4f}, Min={np.min(ecg_data):.4f}, Max={np.max(ecg_data):.4f}")
            logger.info(f"First 10 values: {ecg_data[0, :10, 0]}")
            
            logger.info(f"Final preprocessed shape: {ecg_data.shape}")
            return ecg_data.astype(np.float32)
            
        except Exception as e:
            logger.error(f"Error preprocessing CSV: {str(e)}")
            raise
    
    def predict(self, ecg_data: np.ndarray) -> Dict:
        """
        Run prediction on preprocessed ECG data.
        
        Args:
            ecg_data: Preprocessed ECG data
            
        Returns:
            Dictionary containing prediction results
        """
        try:
            start_time = time.time()
            
            # Run inference using Keras model
            output = self.model.predict(ecg_data, verbose=0)
            
            inference_time = (time.time() - start_time) * 1000  # Convert to ms
            
            # Handle prediction logic based on output shape
            if output.shape[-1] == 1:
                # Binary classification (Normal vs Abnormal)
                # Assuming output is probability of Abnormal (Class 1)
                prob_abnormal = float(output[0][0])
                prob_normal = 1.0 - prob_abnormal
                
                logger.info(f"Raw model output: {output}")
                logger.info(f"Prob Abnormal: {prob_abnormal}, Prob Normal: {prob_normal}")
                
                if prob_abnormal >= 0.5:
                    predicted_class = "Abnormal"
                    confidence = prob_abnormal
                else:
                    predicted_class = "Normal"
                    confidence = prob_normal
                    
                all_probabilities = {
                    "Normal": prob_normal,
                    "Abnormal": prob_abnormal
                }
            else:
                # Multi-class classification
                predicted_idx = np.argmax(output[0])
                confidence = float(output[0][predicted_idx])
                try:
                    predicted_class = self.class_names[predicted_idx]
                except IndexError:
                    logger.warning(f"Predicted index {predicted_idx} out of bounds for class names. Defaulting to Unknown.")
                    predicted_class = "Unknown"
                
                # Get all class probabilities
                all_probabilities = {}
                for i in range(len(output[0])):
                    name = self.class_names[i] if i < len(self.class_names) else f"Class_{i}"
                    all_probabilities[name] = float(output[0][i])
            
            # Determine risk level based on class and confidence
            risk_level = self._determine_risk_level(predicted_class, confidence)
            recommendations = self._generate_recommendations(predicted_class, risk_level)
            
            result = {
                "predicted_class": predicted_class,
                "confidence_score": confidence,
                "all_probabilities": all_probabilities,
                "risk_level": risk_level,
                "recommendations": recommendations,
                "inference_time_ms": inference_time
            }
            
            logger.info(f"Prediction: {predicted_class} (confidence: {confidence:.2%})")
            return result
            
        except Exception as e:
            logger.error(f"Error during prediction: {str(e)}")
            raise
    
    def predict_from_csv(self, csv_path: str) -> Dict:
        """
        Complete pipeline: preprocess CSV and run prediction.
        
        Args:
            csv_path: Path to CSV file
            
        Returns:
            Dictionary containing prediction results
        """
        ecg_data = self.preprocess_csv(csv_path)
        return self.predict(ecg_data)
    
    def _determine_risk_level(self, predicted_class: str, confidence: float) -> str:
        """Determine risk level based on prediction"""
        if predicted_class == "Normal":
            return "low"
        elif predicted_class == "Abnormal":
            return "high" if confidence > 0.8 else "medium"
        elif predicted_class in ["Atrial Fibrillation", "Other Arrhythmia"]:
            return "medium" if confidence > 0.7 else "low"
        elif predicted_class in ["Myocardial Infarction", "Ventricular Tachycardia"]:
            return "critical" if confidence > 0.7 else "high"
        return "medium"
    
    def _generate_recommendations(self, predicted_class: str, risk_level: str) -> str:
        """Generate clinical recommendations based on prediction"""
        recommendations = {
            "Normal": "No immediate action required. Continue regular monitoring.",
            "Abnormal": "Irregular rhythm detected. Cardiology consultation recommended to identify specific arrhythmia.",
            "Atrial Fibrillation": "Recommend cardiology consultation. Monitor for stroke risk. Consider anticoagulation therapy.",
            "Myocardial Infarction": "URGENT: Immediate cardiology consultation required. Activate cardiac catheterization lab protocol.",
            "Ventricular Tachycardia": "URGENT: Immediate intervention required. Prepare for potential defibrillation.",
            "Other Arrhythmia": "Recommend further evaluation by cardiologist. Monitor patient closely."
        }
        
        base_recommendation = recommendations.get(predicted_class, "Consult with cardiologist for further evaluation.")
        
        if risk_level == "critical":
            return f"⚠️ CRITICAL: {base_recommendation}"
        elif risk_level == "high":
            return f"⚠️ HIGH PRIORITY: {base_recommendation}"
        else:
            return base_recommendation


# Global model instance (singleton pattern)
_model_instance = None


def get_model() -> ECGClassifier:
    """Get or create model instance"""
    global _model_instance
    if _model_instance is None:
        _model_instance = ECGClassifier()
    return _model_instance
