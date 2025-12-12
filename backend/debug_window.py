import os
import sys
import pandas as pd
import numpy as np
from pathlib import Path

backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(backend_dir)

from models.ecg_classifier import get_model

def run_debug_windowing():
    print("Loading model...")
    model = get_model()
    
    filename = "uploads/100_20251211_170405_abnormal_ecg.csv"
    file_path = os.path.join(backend_dir, filename)
    
    if not os.path.exists(file_path):
        print(f"File {filename} not found.")
        return

    print(f"\n{'='*50}")
    print(f"Testing Sliding Window on {filename}")
    print(f"{'='*50}")
    
    try:
        # Load full data
        df = pd.read_csv(file_path)
        if 'time' in df.columns or 'Time' in df.columns:
             df = df.drop(columns=[col for col in df.columns if col.lower() == 'time'])
        
        ecg_data_full = df.values
        if ecg_data_full.shape[1] > 1:
            ecg_data_full = np.mean(ecg_data_full, axis=1, keepdims=True)
        if len(ecg_data_full.shape) == 1:
            ecg_data_full = ecg_data_full.reshape(-1, 1)
            
        total_len = ecg_data_full.shape[0]
        window_size = 300
        stride = 50
        
        print(f"Total length: {total_len}, Window: {window_size}, Stride: {stride}")
        
        max_abnormal_prob = 0.0
        best_window_idx = -1
        
        predictions = []
        
        for start_idx in range(0, total_len - window_size + 1, stride):
            window = ecg_data_full[start_idx : start_idx + window_size]
            
            # Normalize (trying WITH normalization first as that's the default)
            window_norm = (window - np.mean(window)) / (np.std(window) + 1e-8)
            window_batch = np.expand_dims(window_norm, axis=0) # (1, 300, 1)
            
            result = model.predict(window_batch)
            prob_abnormal = result['all_probabilities'].get('Abnormal', 0.0)
            
            predictions.append(prob_abnormal)
            
            if prob_abnormal > max_abnormal_prob:
                max_abnormal_prob = prob_abnormal
                best_window_idx = start_idx
                
            # print(f"Window {start_idx}: Abnormal Prob = {prob_abnormal:.4f}")

        print(f"\nMax Abnormal Probability: {max_abnormal_prob:.4f} at index {best_window_idx}")
        print(f"Avg Abnormal Probability: {np.mean(predictions):.4f}")
        
        if max_abnormal_prob > 0.5:
             print("SUCCESS: Found abnormal window!")
        else:
             print("FAILURE: Still always Normal.")
             
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    run_debug_windowing()
