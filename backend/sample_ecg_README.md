# Sample ECG Data Files

This directory contains sample ECG CSV files for testing the ECG Classification System.

## Files

### sample_ecg.csv
- **Format:** CSV with time column and 3 ECG leads
- **Rows:** 1000 timesteps
- **Columns:** time, lead_I, lead_II, lead_III
- **Use:** Basic testing of ECG upload and analysis

## How to Use

1. Login to http://localhost:3000
2. Click "ECG Analysis" in the navigation
3. Search for a patient (or create one first in the Patients section)
4. Upload `sample_ecg.csv`
5. Click "Analyze ECG"

## Creating Your Own Sample Files

You can create custom ECG CSV files with this format:

```csv
time,lead_I,lead_II,lead_III,...
0.000,0.05,0.12,0.07,...
0.002,0.06,0.13,0.08,...
```

Or without time column (just raw values):
```csv
0.05,0.12,0.07,...
0.06,0.13,0.08,...
```

The system will automatically:
- Remove time column if present
- Normalize the data (z-score)
- Reshape to match model input
