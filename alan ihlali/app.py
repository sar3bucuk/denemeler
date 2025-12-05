"""
15 Saniyelik Sokak Videosunda Yüz Bulanıklaştırma
Video dosyasındaki insanları tespit edip yüzlerini bulanıklaştırarak anonimleştirme.
"""

import cv2
import numpy as np
from ultralytics import YOLO
from pathlib import Path
from typing import Tuple, List
import os

class FaceBlurrer:
    """Video içindeki yüzleri bulanıklaştıran sınıf"""
    
    def __init__(self, model_path: str = 'yolov8n.pt'):
        """
        Yüz bulanıklaştırıcıyı başlatır.
        
        Args:
            model_path: YOLOv8 model dosyası yolu
        """
        print("🎯 YOLOv8 modeli yükleniyor...")
        self.model = YOLO(model_path)
        print("✅ Model başarıyla yüklendi!")
        
        # Person sınıfı ID'si YOLOv8'de 0
        self.PERSON_CLASS_ID = 0
        
    def get_face_region(self, person_bbox: Tuple[int, int, int, int]) -> Tuple[int, int, int, int]:
        """
        İnsan bounding box'ının üst kısmından yüz bölgesini tahmin eder.
        
        Args:
            person_bbox: (x1, y1, x2, y2) formatında insan bounding box'ı
        
        Returns:
            Yüz bölgesi (x1, y1, x2, y2)
        """
        x1, y1, x2, y2 = person_bbox
        width = x2 - x1
        height = y2 - y1
        
        # Yüz genellikle insanın üst 1/3'ünde yer alır
        # Genişlik olarak da ortalanmış bir alan
        face_height = int(height * 0.35)  # Üst %35
        face_width = int(width * 0.8)     # Genişliğin %80'i
        face_x_center = (x1 + x2) // 2
        
        face_x1 = max(x1, face_x_center - face_width // 2)
        face_y1 = y1
        face_x2 = min(x2, face_x_center + face_width // 2)
        face_y2 = min(y2, y1 + face_height)
        
        return (face_x1, face_y1, face_x2, face_y2)
    
    def blur_face(self, frame: np.ndarray, face_bbox: Tuple[int, int, int, int], 
                  blur_strength: int = 25) -> np.ndarray:
        """
        Belirtilen bölgeyi bulanıklaştırır.
        
        Args:
            frame: Video frame'i
            face_bbox: Bulanıklaştırılacak bölge (x1, y1, x2, y2)
            blur_strength: Bulanıklaştırma gücü (tek sayı olmalı)
        
        Returns:
            Bulanıklaştırılmış frame
        """
        x1, y1, x2, y2 = face_bbox
        
        # Frame sınırlarını kontrol et
        frame_height, frame_width = frame.shape[:2]
        x1 = max(0, min(x1, frame_width))
        y1 = max(0, min(y1, frame_height))
        x2 = max(x1, min(x2, frame_width))
        y2 = max(y1, min(y2, frame_height))
        
        # Geçerli bir bölge varsa bulanıklaştır
        if x2 > x1 and y2 > y1:
            # Bölgeyi çıkar
            face_region = frame[y1:y2, x1:x2]
            
            # Blur strength'in tek sayı olduğundan emin ol
            if blur_strength % 2 == 0:
                blur_strength += 1
            
            # Gaussian blur uygula
            blurred_face = cv2.GaussianBlur(face_region, (blur_strength, blur_strength), 0)
            
            # Blur'lanmış bölgeyi geri koy
            frame[y1:y2, x1:x2] = blurred_face
        
        return frame
    
    def process_frame(self, frame: np.ndarray, blur_strength: int = 25) -> np.ndarray:
        """
        Bir video frame'inde insanları tespit edip yüzlerini bulanıklaştırır.
        
        Args:
            frame: Video frame'i (BGR formatında)
            blur_strength: Bulanıklaştırma gücü
        
        Returns:
            İşlenmiş frame
        """
        # YOLOv8 ile nesne tespiti
        results = self.model(frame, verbose=False)
        
        processed_frame = frame.copy()
        
        for result in results:
            boxes = result.boxes
            for box in boxes:
                # Sadece person sınıfını işle
                class_id = int(box.cls[0])
                if class_id == self.PERSON_CLASS_ID:
                    # Bounding box koordinatlarını al
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)
                    
                    # Yüz bölgesini tahmin et
                    face_bbox = self.get_face_region((x1, y1, x2, y2))
                    
                    # Yüzü bulanıklaştır
                    processed_frame = self.blur_face(processed_frame, face_bbox, blur_strength)
        
        return processed_frame
    
    def process_video(self, input_path: str, output_path: str, 
                     blur_strength: int = 25, max_duration: int = 15):
        """
        Video dosyasını işleyip yüzleri bulanıklaştırır.
        
        Args:
            input_path: Giriş video dosyası yolu
            output_path: Çıkış video dosyası yolu
            blur_strength: Bulanıklaştırma gücü
            max_duration: Maksimum işlenecek süre (saniye)
        """
        if not os.path.exists(input_path):
            raise FileNotFoundError(f"Video dosyası bulunamadı: {input_path}")
        
        print(f"📹 Video açılıyor: {input_path}")
        cap = cv2.VideoCapture(input_path)
        
        if not cap.isOpened():
            raise ValueError(f"Video açılamadı: {input_path}")
        
        # Video özelliklerini al
        fps = int(cap.get(cv2.CAP_PROP_FPS))
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        video_duration = total_frames / fps if fps > 0 else 0
        
        print(f"📊 Video Bilgileri:")
        print(f"   Çözünürlük: {width}x{height}")
        print(f"   FPS: {fps}")
        print(f"   Süre: {video_duration:.2f} saniye")
        print(f"   Toplam Frame: {total_frames}")
        
        # İşlenecek maksimum frame sayısı
        max_frames = min(total_frames, int(max_duration * fps))
        
        # Video yazıcı oluştur
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
        
        print(f"\n🎬 Video işleniyor (maksimum {max_duration} saniye)...")
        print(f"⏳ Lütfen bekleyin, bu işlem biraz zaman alabilir...\n")
        
        frame_count = 0
        processed_count = 0
        
        try:
            while True:
                ret, frame = cap.read()
                
                if not ret:
                    break
                
                frame_count += 1
                
                # Maksimum süre kontrolü
                if frame_count > max_frames:
                    break
                
                # Frame'i işle
                processed_frame = self.process_frame(frame, blur_strength)
                
                # İşlenmiş frame'i yaz
                out.write(processed_frame)
                processed_count += 1
                
                # İlerleme göster
                if frame_count % (fps // 2) == 0:  # Her 0.5 saniyede bir
                    progress = (frame_count / max_frames) * 100
                    elapsed_time = frame_count / fps
                    print(f"⏩ İlerleme: {progress:.1f}% ({elapsed_time:.1f}/{max_duration:.1f} saniye)")
            
            print(f"\n✅ Video işleme tamamlandı!")
            print(f"   İşlenen frame sayısı: {processed_count}")
            print(f"   Çıkış dosyası: {output_path}")
        
        finally:
            cap.release()
            out.release()
            print("🔒 Video kaynakları serbest bırakıldı.")


def main():
    """Ana fonksiyon - otomatik olarak sokakvideosu.mp4 dosyasını işler"""
    print("=" * 60)
    print("🎭 15 Saniyelik Sokak Videosunda Yüz Bulanıklaştırma")
    print("=" * 60)
    print()
    
    # Otomatik olarak sokakvideosu.mp4 dosyasını bul
    default_video = "sokakvideosu.mp4"
    current_dir = Path(".")
    
    # Farklı uzantılarla deneme
    video_extensions = [".mp4", ".avi", ".mov", ".mkv"]
    input_video = None
    
    for ext in video_extensions:
        video_path = current_dir / f"sokakvideosu{ext}"
        if video_path.exists():
            input_video = str(video_path)
            break
    
    # Eğer bulunamazsa, sadece sokakvideosu.mp4'ü dene
    if not input_video:
        input_video = default_video
        if not Path(input_video).exists():
            print(f"❌ Hata: '{default_video}' dosyası bulunamadı!")
            print(f"   Lütfen video dosyasının adının 'sokakvideosu.mp4' olduğundan emin olun.")
            return
    
    print(f"📁 Video dosyası bulundu: {input_video}")
    
    # Çıkış dosyası adı
    input_path = Path(input_video)
    output_video = str(input_path.parent / f"{input_path.stem}_blurred{input_path.suffix}")
    
    # Varsayılan parametreler
    blur_strength = 25
    max_duration = 15
    
    print(f"🔧 Bulanıklaştırma gücü: {blur_strength}")
    print(f"⏱️  Maksimum süre: {max_duration} saniye")
    print()
    
    try:
        # FaceBlurrer oluştur
        blurrer = FaceBlurrer()
        
        # Videoyu işle
        blurrer.process_video(
            input_path=input_video,
            output_path=output_video,
            blur_strength=blur_strength,
            max_duration=max_duration
        )
        
        print(f"\n🎉 Başarılı! Bulanıklaştırılmış video kaydedildi: {output_video}")
        
    except Exception as e:
        print(f"\n❌ Hata oluştu: {str(e)}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
