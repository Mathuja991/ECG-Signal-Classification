from models.ecg_classifier import get_model

model = get_model()
result = model.predict_from_csv('sample_ecg.csv')

print('=' * 50)
print('SUCCESS! ECG Analysis Complete')
print('=' * 50)
print(f'Predicted class: {result["predicted_class"]}')
print(f'Confidence: {result["confidence_score"]:.2%}')
print(f'Risk level: {result["risk_level"]}')
print(f'Inference time: {result["inference_time_ms"]:.2f} ms')
print('=' * 50)
