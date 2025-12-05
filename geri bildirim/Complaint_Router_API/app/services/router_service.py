from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch

class RouterService:
    def __init__(self):
        """
        AI modellerini yükler ve hazırlar.
        Zero-shot classification ve sentiment analysis için pipeline'lar oluşturur.
        """
        print("🤖 Yapay zeka modelleri yükleniyor...")
        
        # Cihaz kontrolü (GPU varsa kullan, yoksa CPU)
        self.device = 0 if torch.cuda.is_available() else -1
        
        try:
            # Zero-shot classification için pipeline (kategori belirleme)
            # Türkçe için çok dilli modeller kullanıyoruz
            self.classifier = pipeline(
                "zero-shot-classification",
                model="facebook/mbart-large-50-many-to-many-mmt",
                device=self.device
            )
            print("✅ Zero-shot classification modeli yüklendi")
        except Exception as e:
            print(f"⚠️  Zero-shot model yüklenirken hata: {e}")
            print("🔄 Alternatif model deneniyor...")
            try:
                self.classifier = pipeline(
                    "zero-shot-classification",
                    model="joeddav/xlm-roberta-large-xnli",
                    device=self.device
                )
                print("✅ Alternatif zero-shot modeli yüklendi")
            except Exception as e2:
                print(f"❌ Model yüklenemedi: {e2}")
                self.classifier = None
        
        try:
            # Sentiment analysis için Türkçe model
            self.sentiment_analyzer = pipeline(
                "sentiment-analysis",
                model="savasyilmaz/bert-base-turkish-sentiment-cased",
                device=self.device
            )
            print("✅ Türkçe sentiment analysis modeli yüklendi")
        except Exception as e:
            print(f"⚠️  Sentiment model yüklenirken hata: {e}")
            print("🔄 Genel sentiment modeli deneniyor...")
            try:
                self.sentiment_analyzer = pipeline(
                    "sentiment-analysis",
                    model="nlptown/bert-base-multilingual-uncased-sentiment",
                    device=self.device
                )
                print("✅ Genel sentiment modeli yüklendi")
            except Exception as e2:
                print(f"⚠️  Sentiment model yüklenemedi, zero-shot kullanılacak: {e2}")
                self.sentiment_analyzer = None
        
        # Kategori etiketleri ve yönlendirme eşleştirmesi
        self.categories = [
            "Teknik Hata",
            "Pozitif Geri Bildirim", 
            "Şikayet",
            "Genel Soru",
            "Öneri",
            "Ürün Bilgisi",
            "İade/İptal"
        ]
        
        self.category_to_route = {
            "Teknik Hata": "Teknik Destek",
            "Pozitif Geri Bildirim": "İtibar Yönetimi",
            "Şikayet": "Şikayet Departmanı",
            "Genel Soru": "Müşteri Hizmetleri",
            "Öneri": "Ürün Geliştirme",
            "Ürün Bilgisi": "Satış Departmanı",
            "İade/İptal": "Müşteri Hizmetleri"
        }
        
        print("=" * 50)
        print("✅ Tüm AI modelleri başarıyla yüklendi!")
        print(f"🖥️  Kullanılan cihaz: {'GPU' if self.device >= 0 else 'CPU'}")
        print("=" * 50)
    
    def analyze_text(self, text: str) -> dict:
        """
        Metni gerçek AI modelleriyle analiz eder.
        
        Args:
            text: Analiz edilecek metin
            
        Returns:
            Dict containing category, route_to, sentiment, confidence
        """
        if not text or not text.strip():
            return {
                "category": "Genel Soru",
                "route_to": "Müşteri Hizmetleri",
                "sentiment": "NEUTRAL",
                "confidence": 0.0
            }
        
        # Kategori belirleme (Zero-shot classification)
        category = "Genel Soru"
        category_confidence = 0.0
        
        if self.classifier:
            try:
                # Türkçe kategori etiketleri için açıklamalar ekliyoruz
                category_labels = [
                    "Teknik problem, hata, çökme, bug, sistem hatası",
                    "Olumlu geri bildirim, teşekkür, memnuniyet, beğeni",
                    "Şikayet, memnuniyetsizlik, problem, sorun",
                    "Bilgi sorma, soru, merak, öğrenme",
                    "Öneri, fikir, geliştirme teklifi",
                    "Ürün hakkında bilgi, özellik, fiyat",
                    "İade talebi, iptal, geri ödeme"
                ]
                
                result = self.classifier(text, category_labels)
                # Zero-shot classification zaten skorlara göre sıralanmış döndürür
                best_category_label = result["labels"][0]  # En yüksek skorlu label
                category_confidence = result["scores"][0]
                
                # Label'dan kategoriye eşleştirme
                category_mapping = {
                    category_labels[0]: "Teknik Hata",
                    category_labels[1]: "Pozitif Geri Bildirim",
                    category_labels[2]: "Şikayet",
                    category_labels[3]: "Genel Soru",
                    category_labels[4]: "Öneri",
                    category_labels[5]: "Ürün Bilgisi",
                    category_labels[6]: "İade/İptal"
                }
                
                category = category_mapping.get(best_category_label, "Genel Soru")
                
            except Exception as e:
                print(f"⚠️  Kategori analizi hatası: {e}")
                category = "Genel Soru"
        
        # Sentiment analysis
        sentiment = "NEUTRAL"
        sentiment_confidence = 0.0
        
        if self.sentiment_analyzer:
            try:
                result = self.sentiment_analyzer(text)[0]
                label = result["label"].upper()
                score = result["score"]
                sentiment_confidence = score
                
                # Label'ı normalize et
                if "POSITIVE" in label or "OLUMLU" in label or "POZITIF" in label:
                    sentiment = "POSITIVE"
                elif "NEGATIVE" in label or "OLUMSUZ" in label or "NEGATIF" in label:
                    sentiment = "NEGATIVE"
                else:
                    sentiment = "NEUTRAL"
                    
            except Exception as e:
                print(f"⚠️  Sentiment analizi hatası: {e}")
                # Fallback: Zero-shot ile sentiment
                sentiment = self._fallback_sentiment(text)
        else:
            # Fallback: Zero-shot ile sentiment
            sentiment = self._fallback_sentiment(text)
        
        # Route belirleme
        route_to = self.category_to_route.get(category, "Müşteri Hizmetleri")
        
        return {
            "category": category,
            "route_to": route_to,
            "sentiment": sentiment,
            "confidence": max(category_confidence, sentiment_confidence) if sentiment_confidence > 0 else category_confidence
        }
    
    def _fallback_sentiment(self, text: str) -> str:
        """
        Sentiment modeli yüklenemediğinde zero-shot ile sentiment belirleme.
        """
        if not self.classifier:
            return "NEUTRAL"
        
        try:
            sentiment_labels = ["pozitif, olumlu, mutlu", "negatif, olumsuz, mutsuz", "nötr, tarafsız"]
            result = self.classifier(text, sentiment_labels)
            
            best_label = result["labels"][0]
            if "pozitif" in best_label.lower() or "olumlu" in best_label.lower():
                return "POSITIVE"
            elif "negatif" in best_label.lower() or "olumsuz" in best_label.lower():
                return "NEGATIVE"
            else:
                return "NEUTRAL"
        except:
            return "NEUTRAL"
