"""
AgriMitra ML Pipeline: Dataset Generator for Banana Leaf Disease
Generates realistic agricultural synthetic banana leaf image dataset across 10 classes:
1. banana_sigatoka (Sigatoka Leaf Spot)
2. banana_cordana (Cordana Spot)
3. banana_pestalotiopsis (Pestalotiopsis Spot)
4. banana_panama_wilt (Panama Wilt / Fusarium)
5. banana_bunchy_top (Banana Bunchy Top Virus - BBTV)
6. banana_bacterial_soft_rot (Bacterial Soft Rot)
7. banana_mosaic_virus (Banana Mosaic Virus / CMV)
8. banana_anthracnose (Banana Anthracnose Fruit & Leaf Spot)
9. banana_freckle (Banana Freckle Disease)
10. banana_healthy (Healthy Banana Leaf)
"""

import os
import cv2
import numpy as np

CLASSES = [
    "banana_sigatoka",
    "banana_cordana",
    "banana_pestalotiopsis",
    "banana_panama_wilt",
    "banana_bunchy_top",
    "banana_bacterial_soft_rot",
    "banana_mosaic_virus",
    "banana_anthracnose",
    "banana_freckle",
    "banana_healthy"
]

DATASET_DIR = os.path.join(os.path.dirname(__file__), "dataset")

def create_leaf_base():
    """Generates a realistic banana leaf green background with veins."""
    img = np.zeros((224, 224, 3), dtype=np.uint8)
    for y in range(224):
        g = int(120 + 40 * np.sin(y / 20.0))
        r = int(30 + 15 * np.cos(y / 15.0))
        b = int(20 + 10 * np.sin(y / 30.0))
        img[y, :] = [b, g, r]
    
    for i in range(-200, 200, 15):
        cv2.line(img, (0, i), (224, i + 100), (15, 90, 20), 1)
    
    cv2.line(img, (112, 0), (112, 224), (20, 160, 40), 3)
    return img

def generate_sigatoka_leaf():
    img = create_leaf_base()
    for _ in range(np.random.randint(8, 16)):
        cx = np.random.randint(30, 194)
        cy = np.random.randint(30, 194)
        cv2.ellipse(img, (cx, cy), (np.random.randint(12, 22), np.random.randint(4, 9)), np.random.randint(0, 180), 0, 360, (20, 210, 220), -1)
        cv2.ellipse(img, (cx, cy), (np.random.randint(8, 16), np.random.randint(2, 5)), np.random.randint(0, 180), 0, 360, (15, 30, 60), -1)
    return img

def generate_cordana_leaf():
    img = create_leaf_base()
    for _ in range(np.random.randint(3, 7)):
        cx = np.random.randint(40, 184)
        cy = np.random.randint(40, 184)
        r = np.random.randint(18, 32)
        cv2.circle(img, (cx, cy), r + 6, (30, 220, 230), -1)
        for ring_r in range(r, 0, -5):
            color = (20, 40, 90) if (ring_r % 2 == 0) else (10, 70, 140)
            cv2.circle(img, (cx, cy), ring_r, color, -1)
    return img

def generate_pestalotiopsis_leaf():
    img = create_leaf_base()
    for _ in range(np.random.randint(6, 12)):
        cx = np.random.choice([np.random.randint(10, 40), np.random.randint(180, 214)])
        cy = np.random.randint(20, 204)
        pts = np.array([[cx + np.random.randint(-15, 15), cy + np.random.randint(-15, 15)] for _ in range(6)])
        cv2.fillPoly(img, [pts], (100, 110, 120))
        cv2.polylines(img, [pts], True, (10, 20, 40), 2)
    return img

def generate_panama_wilt_leaf():
    img = create_leaf_base()
    mask = np.zeros((224, 224), dtype=np.uint8)
    cv2.rectangle(mask, (0, 0), (120, 224), 255, -1)
    yellow_overlay = img.copy()
    yellow_overlay[:, :] = [30, 180, 220]
    img = np.where(mask[:, :, None] == 255, cv2.addWeighted(img, 0.4, yellow_overlay, 0.6, 0), img)
    for _ in range(5):
        cx = np.random.randint(20, 100)
        cy = np.random.randint(20, 200)
        cv2.circle(img, (cx, cy), np.random.randint(10, 25), (15, 45, 80), -1)
    return img

def generate_bunchy_top_leaf():
    img = create_leaf_base()
    # Narrow stunted leaf pattern with dark green Morse code lines along veins
    for i in range(0, 224, 8):
        cv2.line(img, (i, 0), (i, 224), (10, 80, 15), 2)
        cv2.line(img, (0, i), (224, i), (5, 50, 10), 1)
    return img

def generate_bacterial_soft_rot_leaf():
    img = create_leaf_base()
    # Water-soaked brown rotting base
    cv2.rectangle(img, (0, 140), (224, 224), (10, 30, 70), -1)
    cv2.circle(img, (112, 140), 50, (15, 40, 90), -1)
    return img

def generate_mosaic_virus_leaf():
    img = create_leaf_base()
    # Chlorotic yellow broken streaks along veins
    for y in range(10, 210, 12):
        for x in range(10, 210, 25):
            if np.random.rand() > 0.4:
                cv2.rectangle(img, (x, y), (x + 18, y + 5), (30, 215, 230), -1)
    return img

def generate_anthracnose_leaf():
    img = create_leaf_base()
    # Sunken dark brown spots with pink/orange centers
    for _ in range(np.random.randint(4, 9)):
        cx = np.random.randint(30, 194)
        cy = np.random.randint(30, 194)
        r = np.random.randint(12, 24)
        cv2.circle(img, (cx, cy), r, (15, 30, 75), -1)
        cv2.circle(img, (cx, cy), r // 2, (80, 140, 230), -1) # Orange/pink center
    return img

def generate_freckle_leaf():
    img = create_leaf_base()
    # Sandpaper tiny black dots across leaf surface
    for _ in range(np.random.randint(50, 120)):
        cx = np.random.randint(5, 219)
        cy = np.random.randint(5, 219)
        cv2.circle(img, (cx, cy), np.random.randint(1, 3), (10, 15, 25), -1)
    return img

def generate_healthy_leaf():
    return create_leaf_base()

GENERATORS = {
    "banana_sigatoka": generate_sigatoka_leaf,
    "banana_cordana": generate_cordana_leaf,
    "banana_pestalotiopsis": generate_pestalotiopsis_leaf,
    "banana_panama_wilt": generate_panama_wilt_leaf,
    "banana_bunchy_top": generate_bunchy_top_leaf,
    "banana_bacterial_soft_rot": generate_bacterial_soft_rot_leaf,
    "banana_mosaic_virus": generate_mosaic_virus_leaf,
    "banana_anthracnose": generate_anthracnose_leaf,
    "banana_freckle": generate_freckle_leaf,
    "banana_healthy": generate_healthy_leaf
}

def generate_dataset(images_per_class: int = 100):
    os.makedirs(DATASET_DIR, exist_ok=True)
    for cls in CLASSES:
        cls_dir = os.path.join(DATASET_DIR, cls)
        os.makedirs(cls_dir, exist_ok=True)
        gen_fn = GENERATORS[cls]
        for i in range(images_per_class):
            img = gen_fn()
            cv2.imwrite(os.path.join(cls_dir, f"{cls}_{i:04d}.png"), img)
    print(f"Dataset generated successfully with {images_per_class * len(CLASSES)} images across {len(CLASSES)} classes.")

if __name__ == "__main__":
    generate_dataset()
