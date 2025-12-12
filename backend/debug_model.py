import os
import sys

# Add backend directory to python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models.ecg_classifier import ECGClassifier
from config import get_settings

def debug_model():
    print("Initializing ECGClassifier...")
    classifier = ECGClassifier()
    model = classifier.model
    
    print("\n" + "="*50)
    print("MODEL DEBUG INFO")
    print("="*50)
    print(f"Input Shape: {model.input_shape}")
    print(f"Output Shape: {model.output_shape}")
    
    # Try to inspect last layer to guess activation
    last_layer = model.layers[-1]
    print(f"Last Layer Config: {last_layer.get_config()}")
    
    print("\nCURRENT CLASS NAMES in ecg_classifier.py:")
    print(classifier.class_names)
    print("="*50)

if __name__ == "__main__":
    debug_model()
