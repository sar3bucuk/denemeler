@echo off
cls
echo ============================================
echo   MNIST El Yazisi Sayi Tanima - Egitim
echo ============================================
echo.
echo ONEMLI: Model egitilmis degil!
echo.
echo Bu islem 10-15 dakika surebilir.
echo Lutfen kapatmayin ve bekleyin!
echo.
echo Baslamak icin herhangi bir tusa basin...
pause >nul
echo.
echo Model egitiliyor...
echo.

python train_model.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================
    echo   Egitim Tamamlandi!
    echo ============================================
    echo.
    echo Simdi BASLA.bat dosyasini calistirip
    echo 2 numarali secenegi secerek uygulamayi baslatabilirsiniz.
    echo.
) else (
    echo.
    echo ============================================
    echo   HATA OLUSTU!
    echo ============================================
    echo.
    echo Lutfen hata mesajini kontrol edin.
    echo Gerekirse KURULUM.bat dosyasini calistirin.
    echo.
)

pause
