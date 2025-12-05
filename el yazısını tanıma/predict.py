"""
MNIST Tahmin Script'i
Görüntü dosyasından tahmin yapar
"""

import torch
import torch.nn as nn
from torchvision import transforms
from PIL import Image
import sys

# Cihaz seçimi
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# Model yapısı (eğitim script'indekiyle aynı olmalı)
class NeuralNetwork(nn.Module):
    def __init__(self):
        super(NeuralNetwork, self).__init__()
        self.fc1 = nn.Linear(784, 128)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(128, 64)
        self.fc3 = nn.Linear(64, 10)
        
    def forward(self, x):
        x = x.view(-1, 784)
        x = self.fc1(x)
        x = self.relu(x)
        x = self.fc2(x)
        x = self.relu(x)
        x = self.fc3(x)
        return x

def load_model(model_path='mnist_model.pth'):
    """Eğitilmiş modeli yükle"""
    model = NeuralNetwork().to(device)
    model.load_state_dict(torch.load(model_path, map_location=device))
    model.eval()  # Değerlendirme modu
    return model

def preprocess_image(image_path):
    """Görüntüyü ön işleme ve tensöre çevir"""
    transform = transforms.Compose([
        transforms.Grayscale(),  # Siyah-beyaza çevir
        transforms.Resize((28, 28)),  # MNIST boyutuna getir
        transforms.ToTensor(),
        transforms.Normalize((0.1307,), (0.3081,))
    ])
    
    image = Image.open(image_path)
    image = transform(image).unsqueeze(0)  # Batch boyutu ekle
    return image.to(device)

def predict(image_path, model_path='mnist_model.pth'):
    """Görüntüden tahmin yap"""
    # Modeli yükle
    model = load_model(model_path)
    
    # Görüntüyü yükle ve ön işle
    image = preprocess_image(image_path)
    
    # Tahmin yap
    with torch.no_grad():
        output = model(image)
        probabilities = torch.nn.functional.softmax(output, dim=1)
        confidence, predicted = torch.max(probabilities, 1)
    
    predicted_digit = predicted.item()
    confidence_score = confidence.item()
    
    return predicted_digit, confidence_score

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Kullanım: python predict.py <görüntü_dosyası>")
        sys.exit(1)
    
    image_path = sys.argv[1]
    
    try:
        predicted_digit, confidence = predict(image_path)
        print(f"\nTahmin: {predicted_digit}")
        print(f"Güven: {confidence*100:.2f}%")
    except Exception as e:
        print(f"Hata: {e}")

