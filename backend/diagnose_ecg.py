import os
import sys
import numpy as np
import pandas as pd
from pathlib import Path

# Add backend directory to python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models.ecg_classifier import ECGClassifier
from config import get_settings

def diagnose_file(file_path):
    print(f"\nAnalyzing file: {file_path}")
    if not os.path.exists(file_path):
        print("File not found.")
        return

    classifier = ECGClassifier()
    
    # Read CSV
    df = pd.read_csv(file_path)
    if 'time' in df.columns or 'Time' in df.columns:
        df = df.drop(columns=[col for col in df.columns if col.lower() == 'time'])
    
    raw_data = df.values
    if raw_data.shape[1] > 1:
        raw_data = np.mean(raw_data, axis=1, keepdims=True)
    if len(raw_data.shape) == 1:
        raw_data = raw_data.reshape(-1, 1)
        
    total_points = raw_data.shape[0]
    print(f"Total data points: {total_points}")
    
    # Sliding window parameters
    window_size = 300
    stride = 300  # Non-overlapping for speed, or smaller for precision
    
    windows = []
    
    for i in range(0, total_points - window_size + 1, stride):
        window = raw_data[i:i+window_size]
        
        # Normalize window (z-score) - crucial as model expects this
        # Note: We must normalize EACH window independently, 
        # because the model was trained on normalized 300-point snippets.
        if np.std(window) > 1e-8: # Avoid division by zero for flat lines
             window = (window - np.mean(window)) / (np.std(window) + 1e-8)
        
        windows.append(window)
    
    if not windows:
        print("File too short for analysis.")
        return

    X = np.array(windows) # Shape: (N_windows, 300, 1)
    print(f"Created {len(windows)} windows. Running batch prediction...")
    
    # Predict in batches
    predictions = classifier.model.predict(X, verbose=1)
    
    # Analyze results
    abnormal_count = 0
    normal_count = 0
    max_abnormal_conf = 0.0
    
    results = []
    
    for i, pred in enumerate(predictions):
        prob_abnormal = float(pred[0])
        results.append(prob_abnormal)
        
        if prob_abnormal > 0.5:
            abnormal_count += 1
            max_abnormal_conf = max(max_abnormal_conf, prob_abnormal)
        else:
            normal_count += 1
            
    print("-" * 30)
    print(f"RESULTS for {os.path.basename(file_path)}")
    print("-" * 30)
    print(f"Total Windows: {len(windows)}")
    print(f"Normal Windows: {normal_count} ({(normal_count/len(windows))*100:.1f}%)")
    print(f"Abnormal Windows: {abnormal_count} ({(abnormal_count/len(windows))*100:.1f}%)")
    print(f"Max Abnormal Confidence: {max_abnormal_conf:.4f}")
    print("-" * 30)

if __name__ == "__main__":
    # Test on the potentially problematic files
    base_dir = r"d:\DL\backend\uploads"
    files = [
        "101_20251211_181842_afib_ecg.csv", # Explicitly labeled afib
        "101_20251211_185758_ecg_record_101.csv" # The large file
    ]
    
    for f in files:
        diagnose_file(os.path.join(base_dir, f))
