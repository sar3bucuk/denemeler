"""
MNIST El Yazısı Sayı Tanıma - Web Uygulaması
Flask ile interaktif web arayüzü
"""

from flask import Flask, render_template, request, jsonify, send_from_directory
import torch
import torch.nn as nn
from torchvision import transforms
from PIL import Image
import io
import os

app = Flask(__name__)

# Model yapısı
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

# Global model değişkeni
model = None

def load_model():
    """Modeli yükle"""
    global model
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    model = NeuralNetwork().to(device)
    
    model_path = 'mnist_model.pth'
    if os.path.exists(model_path):
        try:
            model.load_state_dict(torch.load(model_path, map_location=device))
            model.eval()
            print(f"✅ Model başarıyla yüklendi: {model_path}")
            return True
        except Exception as e:
            print(f"❌ Model yüklenirken hata: {e}")
            print("💡 Model dosyası bozuk olabilir. Lütfen yeniden eğitin: HIZLI_BASLA.bat")
            return False
    else:
        print(f"⚠️ Model dosyası bulunamadı: {model_path}")
        print("💡 Modeli eğitmek için: HIZLI_BASLA.bat dosyasını çalıştırın!")
        return False

# Modeli başlangıçta yükle
load_model()

@app.route('/')
def index():
    """Ana sayfa"""
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    """Görüntüden tahmin yap"""
    if model is None:
        return jsonify({'error': 'Model yüklenemedi. Lütfen önce modeli eğitin.'}), 500
    
    if 'image' not in request.files:
        return jsonify({'error': 'Görüntü bulunamadı'}), 400
    
    try:
        # Görüntüyü al
        file = request.files['image']
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes))
        
        # Görüntüyü ön işle
        transform = transforms.Compose([
            transforms.Grayscale(),
            transforms.Resize((28, 28)),
            transforms.ToTensor(),
            transforms.Normalize((0.1307,), (0.3081,))
        ])
        
        image_tensor = transform(image).unsqueeze(0)
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        image_tensor = image_tensor.to(device)
        
        # Tahmin yap
        with torch.no_grad():
            output = model(image_tensor)
            probabilities = torch.nn.functional.softmax(output, dim=1)
            confidence, predicted = torch.max(probabilities, 1)
        
        predicted_digit = predicted.item()
        confidence_score = confidence.item()
        
        # Tüm sınıfların olasılıklarını al
        all_probs = probabilities[0].cpu().numpy().tolist()
        
        # Model eğitim kontrolü - Güven düşükse uyar
        model_status = "✅ Eğitilmiş"
        if confidence_score < 0.5:
            model_status = "⚠️ Model düşük güven gösteriyor. Modeli yeniden eğitin!"
        
        return jsonify({
            'predicted_digit': int(predicted_digit),
            'confidence': float(confidence_score),
            'all_probabilities': all_probs,
            'model_status': model_status
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

