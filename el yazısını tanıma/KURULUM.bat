@echo off
echo ====================================
echo Gerekli Paketler Yukleniyor...
echo ====================================
echo.

pip install torch torchvision flask pillow numpy matplotlib

echo.
echo ====================================
echo Kurulum Tamamlandi!
echo ====================================
echo.
echo Simdi BASLA.bat dosyasini calistirarak 
echo modeli egitebilir veya uygulamayi baslatabilirsiniz.
echo.
pause
