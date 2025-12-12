import os
import sys
import pandas as pd
import numpy as np
from pathlib import Path

# Add backend directory to sys.path
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(backend_dir)

from models.ecg_classifier import get_model

def run_debug():
    print("Loading model...")
    model = get_model()
    
    files_to_test = [
        "sample_ecg.csv",
        "uploads/100_20251211_170405_abnormal_ecg.csv",
        "uploads/101_20251211_181600_normal_ecg.csv"
    ]
    
    for filename in files_to_test:
        file_path = os.path.join(backend_dir, filename)
        if not os.path.exists(file_path):
            print(f"\nSkipping {filename}: File not found")
            continue
            
        print(f"\n{'='*50}")
        print(f"Testing {filename}")
        print(f"{'='*50}")
        
        try:
            # Check file size/content first
            df = pd.read_csv(file_path)
            print(f"Original shape: {df.shape}")
            
            # Custom Preprocessing to test without normalization
            df = pd.read_csv(file_path)
            if 'time' in df.columns or 'Time' in df.columns:
                 df = df.drop(columns=[col for col in df.columns if col.lower() == 'time'])
            
            ecg_data = df.values
            if ecg_data.shape[1] > 1:
                ecg_data = np.mean(ecg_data, axis=1, keepdims=True)
            if len(ecg_data.shape) == 1:
                ecg_data = ecg_data.reshape(-1, 1)
            
            target_length = 300
            current_length = ecg_data.shape[0]
            if current_length > target_length:
                start_idx = current_length // 2
                ecg_data = ecg_data[start_idx:start_idx+target_length]
            elif current_length < target_length:
                padding = np.zeros((target_length - current_length, 1))
                ecg_data = np.concatenate([ecg_data, padding], axis=0)
            
            # MinMax Scaling (0-1)
            min_val = np.min(ecg_data)
            max_val = np.max(ecg_data)
            if max_val - min_val > 0:
                ecg_data = (ecg_data - min_val) / (max_val - min_val)
            
            ecg_data = np.expand_dims(ecg_data, axis=0)
            
            print(f"Custom Preprocessed shape: {ecg_data.shape}")
            print(f"Stats (MinMax): Mean={np.mean(ecg_data):.4f}, Min={np.min(ecg_data):.4f}, Max={np.max(ecg_data):.4f}")
            print(f"First 10 values: {ecg_data[0, :10, 0].flatten()}")
            
            # Predict
            result = model.predict(ecg_data)
            
            print(f"Predicted Class: {result['predicted_class']}")
            print(f"Confidence: {result['confidence_score']:.4f}")
            print("All Probabilities:")
            for cls, prob in result['all_probabilities'].items():
                print(f"  - {cls}: {prob:.4f}")
                
        except Exception as e:
            print(f"Error testing {filename}: {e}")

    # Test Random Noise
    print(f"\n{'='*50}")
    print(f"Testing Random Noise")
    print(f"{'='*50}")
    noise_data = np.random.normal(0, 1, (1, 300, 1))
    result = model.predict(noise_data)
    print(f"Predicted Class: {result['predicted_class']}")
    print(f"Confidence: {result['confidence_score']:.4f}")
    print("All Probabilities:")
    for cls, prob in result['all_probabilities'].items():
        print(f"  - {cls}: {prob:.4f}")
    
    # Test Constant Value
    print(f"\n{'='*50}")
    print(f"Testing Constant Value (5.0)")
    print(f"{'='*50}")
    const_data = np.full((1, 300, 1), 5.0)
    result = model.predict(const_data)
    print(f"Predicted Class: {result['predicted_class']}")
    print(f"Confidence: {result['confidence_score']:.4f}")
    print("All Probabilities:")
    for cls, prob in result['all_probabilities'].items():
        print(f"  - {cls}: {prob:.4f}")

if __name__ == "__main__":
    run_debug()
