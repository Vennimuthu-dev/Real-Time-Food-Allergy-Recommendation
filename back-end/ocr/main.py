import torch
import torchvision.transforms as transforms
from PIL import Image
import os

# ===== 1. Load model =====
from model_architecture import MyModel  # your model class

model = MyModel(num_classes=XXX)  # same as training
model.load_state_dict(torch.load("food_classifier.pth", map_location="cpu"))
model.eval()

# ===== 2. Transform for input =====
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor()
])

# ===== 3. Prediction function =====
def predict_image(img_path):
    image = Image.open(img_path).convert("RGB")
    image = transform(image).unsqueeze(0)  # add batch dim

    with torch.no_grad():
        outputs = model(image)
        _, predicted = torch.max(outputs, 1)

    return predicted.item()

# ===== 4. Test =====
img_path = "C:\Users\SATHISH\Desktop\food ingredient\back-end\ocr\dataset\images\A Creamy & Delicious Gulkand Kulfi Recip\3076.Gulkand_Kulfi_Recipe-1.jpg"
label = predict_image(img_path)
print(f"Predicted Class ID: {label}")
