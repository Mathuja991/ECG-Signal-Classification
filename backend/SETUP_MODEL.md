# Model Setup Guide

## Your Model Format

Your model is saved in Keras H5 format (`.h5`), which is fully supported by the system.

## Setup Steps

### 1. Place Your Model File

Copy your trained model file to the backend models directory:

```bash
# Copy your model to:
d:\DL\backend\models\ecg_cnn_lstm.h5
```

### 2. Update Class Names (Important!)

Edit `backend/models/ecg_classifier.py` and update the class names to match your model's output:

```python
self.class_names = [
    "Class 1 Name",  # Replace with your actual class names
    "Class 2 Name",
    "Class 3 Name",
    # ... add all your classes in the correct order
]
```

**Important**: The order must match the order of your model's output neurons!

### 3. Verify Model Input Shape

Check your model's expected input shape and update if needed in `config.py`:

```python
MODEL_INPUT_SHAPE: tuple = (timesteps, features)
# For example: (1000, 12) for 1000 timesteps and 12 leads
```

### 4. Test the Model Loading

Run this test to verify the model loads correctly:

```python
cd backend
python -c "from models.ecg_classifier import get_model; model = get_model(); print('Model loaded successfully!')"
```

## CSV Input Format

Your CSV files should contain ECG signal data. The system supports:

### Option 1: With Time Column
```csv
time,lead_1,lead_2,lead_3,...
0.000,0.05,0.12,0.07,...
0.002,0.06,0.13,0.08,...
```

### Option 2: Without Time Column (Raw Values)
```csv
0.05,0.12,0.07,...
0.06,0.13,0.08,...
```

## Preprocessing

The system automatically:
1. Reads the CSV file
2. Removes time column (if present)
3. Applies z-score normalization: `(x - mean) / std`
4. Reshapes to match model input: `(batch_size, timesteps, features)`

### Custom Preprocessing

If your model needs different preprocessing, edit the `preprocess_csv` method in `ecg_classifier.py`:

```python
def preprocess_csv(self, csv_path: str) -> np.ndarray:
    # Your custom preprocessing here
    pass
```

## Model Information

To check your model's architecture:

```python
import tensorflow as tf
model = tf.keras.models.load_model('models/ecg_cnn_lstm.h5')
model.summary()
```

This will show:
- Input shape expected
- Number of output classes
- Model architecture

## Troubleshooting

### Error: "Model file not found"
- Ensure the file is at `backend/models/ecg_cnn_lstm.h5`
- Check the MODEL_PATH in `.env` file

### Error: "Input shape mismatch"
- Check your CSV has the correct number of columns
- Verify MODEL_INPUT_SHAPE matches your model
- Review the preprocessing in `preprocess_csv`

### Error: "Index out of range" in predictions
- Number of class_names must match model output neurons
- Check model.output_shape and update class_names accordingly

## Next Steps

1. ✅ Place model file in `backend/models/ecg_cnn_lstm.h5`
2. ✅ Update class names in `ecg_classifier.py`
3. ✅ Test model loading
4. ✅ Prepare sample CSV file for testing
5. ✅ Start the backend server
6. ✅ Test ECG analysis through the API

## Example: Getting Model Info

```python
import tensorflow as tf

# Load your model
model = tf.keras.models.load_model('models/ecg_cnn_lstm.h5')

# Print model information
print("Input shape:", model.input_shape)
print("Output shape:", model.output_shape)
print("\nModel Summary:")
model.summary()

# Test with dummy data
import numpy as np
dummy_input = np.random.randn(1, 1000, 12)  # Adjust shape
prediction = model.predict(dummy_input)
print("\nPrediction shape:", prediction.shape)
print("Number of classes:", prediction.shape[-1])
```

This will help you understand:
- Expected input dimensions
- Number of output classes (update class_names accordingly)
- Model architecture
