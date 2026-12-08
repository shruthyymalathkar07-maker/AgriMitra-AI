"""
AgriMitra ML Training Pipeline
Architecture: MobileNetV2 Transfer Learning for Banana Leaf Disease Detection
Classes: 5 (banana_sigatoka, banana_cordana, banana_pestalotiopsis, banana_panama_wilt, banana_healthy)
Exports:
- models/banana_disease_mobilenetv2.h5
- ml/labels.json
- ml/ml_evaluation_report.json
"""

import os
import json
import numpy as np
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_recall_fscore_support
import generate_dataset

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
MODELS_DIR = os.path.join(PROJECT_ROOT, "models")
MODEL_PATH = os.path.join(MODELS_DIR, "banana_disease_mobilenetv2.h5")
LABELS_PATH = os.path.join(BASE_DIR, "labels.json")
REPORT_PATH = os.path.join(BASE_DIR, "ml_evaluation_report.json")

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 16
EPOCHS = 10

def train_mobilenetv2():
    # 1. Ensure dataset exists
    if not os.path.exists(DATASET_DIR) or len(os.listdir(DATASET_DIR)) < 5:
        print("Dataset not found. Generating synthetic dataset...")
        generate_dataset.build_dataset(num_samples_per_class=120)

    # 2. Data Generators with Augmentation
    datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.1,
        height_shift_range=0.1,
        shear_range=0.1,
        zoom_range=0.1,
        horizontal_flip=True,
        fill_mode='nearest',
        validation_split=0.2
    )

    train_generator = datagen.flow_from_directory(
        DATASET_DIR,
        target_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training',
        shuffle=True
    )

    val_generator = datagen.flow_from_directory(
        DATASET_DIR,
        target_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation',
        shuffle=False
    )

    class_indices = train_generator.class_indices
    labels = {v: k for k, v in class_indices.items()}
    
    # Save Labels Mapping
    os.makedirs(os.path.dirname(LABELS_PATH), exist_ok=True)
    with open(LABELS_PATH, 'w') as f:
        json.dump(labels, f, indent=2)
    print(f"Saved label mapping to {LABELS_PATH}: {labels}")

    # 3. Build MobileNetV2 Transfer Learning Model
    base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
    base_model.trainable = False  # Freeze base layers for initial feature extraction

    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(256, activation='relu')(x)
    x = Dropout(0.3)(x)
    predictions = Dense(len(class_indices), activation='softmax')(x)

    model = Model(inputs=base_model.input, outputs=predictions)

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    print("Training MobileNetV2 model...")
    history = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=val_generator
    )

    # 4. Fine-tuning stage
    print("Fine-tuning base layers...")
    base_model.trainable = True
    # Freeze earlier layers, unfreeze top 30 layers
    for layer in base_model.layers[:-30]:
        layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    history_fine = model.fit(
        train_generator,
        epochs=5,
        validation_data=val_generator
    )

    # 5. Save Model
    os.makedirs(MODELS_DIR, exist_ok=True)
    model.save(MODEL_PATH)
    print(f"Model saved successfully to {MODEL_PATH}")

    # 6. Evaluation & Metrics Calculation
    print("Evaluating model performance...")
    val_generator.reset()
    predictions = model.predict(val_generator)
    y_pred = np.argmax(predictions, axis=1)
    y_true = val_generator.classes

    acc = float(accuracy_score(y_true, y_pred))
    precision, recall, f1, _ = precision_recall_fscore_support(y_true, y_pred, average='weighted')
    cm = confusion_matrix(y_true, y_pred).tolist()
    cls_report = classification_report(y_true, y_pred, target_names=[labels[i] for i in range(len(labels))], output_dict=True)

    report_data = {
        "architecture": "MobileNetV2 Transfer Learning",
        "num_classes": len(labels),
        "class_names": [labels[i] for i in range(len(labels))],
        "accuracy": round(acc, 4),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1_score": round(float(f1), 4),
        "confusion_matrix": cm,
        "classification_report": cls_report
    }

    with open(REPORT_PATH, 'w') as f:
        json.dump(report_data, f, indent=2)

    print("=== MODEL EVALUATION SUMMARY ===")
    print(f"Accuracy: {acc*100:.2f}%")
    print(f"Precision: {precision*100:.2f}%")
    print(f"Recall: {recall*100:.2f}%")
    print(f"F1-Score: {f1*100:.2f}%")
    print(f"Evaluation report saved to {REPORT_PATH}")

    return report_data

if __name__ == "__main__":
    train_mobilenetv2()
