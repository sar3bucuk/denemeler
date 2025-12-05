@echo off
echo ====================================
echo MNIST El Yazisi Sayi Tanima
echo ====================================
echo.

echo [1] Modeli egitmek icin: 1
echo [2] Web uygulamasini baslatmak icin: 2
echo [3] Cikis: 3
echo.
set /p secim="Seciminizi yapin (1/2/3): "

if "%secim%"=="1" goto train
if "%secim%"=="2" goto app
if "%secim%"=="3" goto end

:train
echo.
echo Model egitiliyor... Bu 10-15 dakika surebilir.
echo.
python train_model.py
pause
goto end

:app
echo.
echo Web uygulamasi baslatiliyor...
echo Tarayicinizda http://localhost:5000 adresini acin
echo.
python app.py
pause
goto end

:end
