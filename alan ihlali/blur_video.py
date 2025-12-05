"""
Komut satırı argümanları ile video bulanıklaştırma scripti
Kullanım: python blur_video.py input_video.mp4 [output_video.mp4] [--blur 25] [--duration 15]
"""

import argparse
from app import FaceBlurrer

def main():
    parser = argparse.ArgumentParser(
        description='15 Saniyelik Sokak Videosunda Yüz Bulanıklaştırma',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Örnekler:
  python blur_video.py video.mp4
  python blur_video.py video.mp4 output.mp4
  python blur_video.py video.mp4 --blur 35 --duration 10
  python blur_video.py video.mp4 output.mp4 --blur 30 --duration 20
        """
    )
    
    parser.add_argument('input', type=str, help='Giriş video dosyası yolu')
    parser.add_argument('output', type=str, nargs='?', default=None,
                       help='Çıkış video dosyası yolu (opsiyonel)')
    parser.add_argument('--blur', type=int, default=25,
                       help='Bulanıklaştırma gücü (15-50, varsayılan: 25)')
    parser.add_argument('--duration', type=int, default=15,
                       help='Maksimum işlenecek süre - saniye (varsayılan: 15)')
    
    args = parser.parse_args()
    
    # Çıkış dosyası belirtilmediyse otomatik oluştur
    if args.output is None:
        from pathlib import Path
        input_path = Path(args.input)
        args.output = str(input_path.parent / f"{input_path.stem}_blurred{input_path.suffix}")
    
    # Bulanıklaştırma gücünü sınırla
    blur_strength = max(15, min(50, args.blur))
    
    print("=" * 60)
    print("🎭 15 Saniyelik Sokak Videosunda Yüz Bulanıklaştırma")
    print("=" * 60)
    print(f"📁 Giriş: {args.input}")
    print(f"📁 Çıkış: {args.output}")
    print(f"🔧 Bulanıklaştırma: {blur_strength}")
    print(f"⏱️  Maksimum Süre: {args.duration} saniye")
    print()
    
    try:
        # FaceBlurrer oluştur
        blurrer = FaceBlurrer()
        
        # Videoyu işle
        blurrer.process_video(
            input_path=args.input,
            output_path=args.output,
            blur_strength=blur_strength,
            max_duration=args.duration
        )
        
        print(f"\n🎉 Başarılı! Bulanıklaştırılmış video kaydedildi: {args.output}")
        
    except Exception as e:
        print(f"\n❌ Hata oluştu: {str(e)}")
        import traceback
        traceback.print_exc()
        exit(1)

if __name__ == "__main__":
    main()

