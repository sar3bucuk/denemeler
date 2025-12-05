"""
MNIST El Yazısı Sayı Tanıma - Model Eğitimi
Bu script MNIST veri seti ile bir sinir ağı eğitir.
"""

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
import matplotlib.pyplot as plt

# Cihaz seçimi (GPU varsa kullan, yoksa CPU)
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print(f'Kullanılan cihaz: {device}')

# Veri dönüşümleri (normalizasyon ve tensor'e çevirme)
transform = transforms.Compose([
    transforms.ToTensor(),  # PIL Image'i tensor'e çevir (0-1 arası)
    transforms.Normalize((0.1307,), (0.3081,))  # MNIST için standart normalizasyon
])

# Veri setlerini yükle
print("Veri setleri yükleniyor...")
train_dataset = datasets.MNIST(
    root='./data',
    train=True,
    download=True,
    transform=transform
)

test_dataset = datasets.MNIST(
    root='./data',
    train=False,
    download=True,
    transform=transform
)

# DataLoader oluştur (batch işleme için)
train_loader = DataLoader(train_dataset, batch_size=64, shuffle=True)
test_loader = DataLoader(test_dataset, batch_size=1000, shuffle=False)

# Basit Sinir Ağı Modeli
class NeuralNetwork(nn.Module):
    def __init__(self):
        super(NeuralNetwork, self).__init__()
        # Giriş katmanı: 28x28 = 784 piksel
        self.fc1 = nn.Linear(784, 128)  # Tam bağlı katman 1
        self.relu = nn.ReLU()  # Aktivasyon fonksiyonu
        self.fc2 = nn.Linear(128, 64)   # Tam bağlı katman 2
        self.fc3 = nn.Linear(64, 10)    # Çıkış katmanı (10 sınıf: 0-9)
        
    def forward(self, x):
        # Giriş: batch_size x 28 x 28
        x = x.view(-1, 784)  # 2D'den 1D'ye düzleştir
        x = self.fc1(x)
        x = self.relu(x)
        x = self.fc2(x)
        x = self.relu(x)
        x = self.fc3(x)
        return x

# Model, kayıp fonksiyonu ve optimizer oluştur
model = NeuralNetwork().to(device)
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=0.001)

# Eğitim fonksiyonu
def train(model, train_loader, criterion, optimizer, device):
    model.train()  # Eğitim modu
    running_loss = 0.0
    
    for batch_idx, (data, target) in enumerate(train_loader):
        data, target = data.to(device), target.to(device)
        
        # Forward pass
        optimizer.zero_grad()  # Gradyanları sıfırla
        output = model(data)
        loss = criterion(output, target)
        
        # Backward pass
        loss.backward()  # Gradyanları hesapla
        optimizer.step()  # Parametreleri güncelle
        
        running_loss += loss.item()
    
    avg_loss = running_loss / len(train_loader)
    return avg_loss

# Test fonksiyonu
def test(model, test_loader, device):
    model.eval()  # Değerlendirme modu
    correct = 0
    total = 0
    
    with torch.no_grad():  # Gradyan hesaplama yok
        for data, target in test_loader:
            data, target = data.to(device), target.to(device)
            output = model(data)
            _, predicted = torch.max(output.data, 1)
            total += target.size(0)
            correct += (predicted == target).sum().item()
    
    accuracy = 100 * correct / total
    return accuracy

# Eğitim döngüsü
print("\nEğitim başlıyor...")
epochs = 5
train_losses = []
test_accuracies = []

for epoch in range(epochs):
    # Eğitim
    train_loss = train(model, train_loader, criterion, optimizer, device)
    train_losses.append(train_loss)
    
    # Test
    test_accuracy = test(model, test_loader, device)
    test_accuracies.append(test_accuracy)
    
    print(f'Epoch {epoch+1}/{epochs} - Loss: {train_loss:.4f}, Accuracy: {test_accuracy:.2f}%')

# Modeli kaydet
torch.save(model.state_dict(), 'mnist_model.pth')
print("\nModel 'mnist_model.pth' olarak kaydedildi!")

# Görselleştirme
plt.figure(figsize=(12, 4))

plt.subplot(1, 2, 1)
plt.plot(range(1, epochs+1), train_losses, 'b-o')
plt.xlabel('Epoch')
plt.ylabel('Loss')
plt.title('Eğitim Loss')
plt.grid(True)

plt.subplot(1, 2, 2)
plt.plot(range(1, epochs+1), test_accuracies, 'r-o')
plt.xlabel('Epoch')
plt.ylabel('Accuracy (%)')
plt.title('Test Accuracy')
plt.grid(True)

plt.tight_layout()
plt.savefig('training_results.png')
print("\nGörselleştirme 'training_results.png' olarak kaydedildi!")

print("\nEğitim tamamlandı! 🎉")

