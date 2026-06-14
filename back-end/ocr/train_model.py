import os
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, transforms, models
import matplotlib.pyplot as plt

# ======== CONFIG ========
DATA_DIR = r"dataset/images"  # <-- updated path
BATCH_SIZE = 32
EPOCHS = 10
LR = 0.001
MODEL_SAVE_PATH = "food_classifier.pth"

# ======== IMAGE TRANSFORMS ========
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406],
                         std=[0.229, 0.224, 0.225])
])

# ======== LOAD DATA ========
full_dataset = datasets.ImageFolder(DATA_DIR, transform=transform)
class_names = full_dataset.classes
print(f"✅ Found {len(class_names)} classes: {class_names[:5]} ...")

train_size = int(0.8 * len(full_dataset))
test_size = len(full_dataset) - train_size
train_dataset, test_dataset = random_split(full_dataset, [train_size, test_size])

train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE)

# ======== MODEL ========
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = models.resnet50(pretrained=True)

# Freeze feature extractor
for param in model.parameters():
    param.requires_grad = False

# Replace final layer
model.fc = nn.Linear(model.fc.in_features, len(class_names))
model = model.to(device)

# Loss & Optimizer
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.fc.parameters(), lr=LR)

# ======== TRACKING METRICS ========
train_losses, train_accuracies = [], []

# ======== TRAIN LOOP ========
for epoch in range(EPOCHS):
    model.train()
    running_loss = 0
    correct, total = 0, 0

    for images, targets in train_loader:
        images, targets = images.to(device), targets.to(device)
        optimizer.zero_grad()

        outputs = model(images)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()

        running_loss += loss.item()
        _, predicted = outputs.max(1)
        total += targets.size(0)
        correct += predicted.eq(targets).sum().item()

    acc = 100. * correct / total
    avg_loss = running_loss / len(train_loader)
    train_losses.append(avg_loss)
    train_accuracies.append(acc)

    print(f"Epoch [{epoch+1}/{EPOCHS}] → Loss: {avg_loss:.4f} | Accuracy: {acc:.2f}%")

# ======== SAVE MODEL ========
torch.save(model.state_dict(), MODEL_SAVE_PATH)
print(f"💾 Model saved to {MODEL_SAVE_PATH}")

# ======== PLOT ACCURACY & LOSS ========
plt.figure(figsize=(10,5))

plt.subplot(1,2,1)
plt.plot(range(1, EPOCHS+1), train_accuracies, marker='o', color='b')
plt.title("Training Accuracy")
plt.xlabel("Epoch")
plt.ylabel("Accuracy (%)")
plt.grid(True)

plt.subplot(1,2,2)
plt.plot(range(1, EPOCHS+1), train_losses, marker='o', color='r')
plt.title("Training Loss")
plt.xlabel("Epoch")
plt.ylabel("Loss")
plt.grid(True)

plt.tight_layout()
plt.show()
