from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from app.api.v1.endpoints import router
import os

app = FastAPI(title="Complaint Router API", version="1.0.0")

# Templates ve static files için dizinleri ayarla
templates = Jinja2Templates(directory="templates")

# Static dosyalar için (CSS, JS, resimler vb.)
if os.path.exists("static"):
    app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(router, prefix="/api/v1", tags=["analysis"])

@app.get("/", response_class=HTMLResponse)
async def root(request: Request):
    """Ana web arayüzü sayfası"""
    return templates.TemplateResponse("index.html", {"request": request})

if __name__ == "__main__":
    import uvicorn
    print("=" * 50)
    print("🌐 Sunucu başlatılıyor...")
    print("=" * 50)
    print("📱 Web arayüzü için tarayıcınızda şu adresi açın:")
    print("   👉 http://localhost:8000")
    print("=" * 50)
    uvicorn.run(app, host="127.0.0.1", port=8000)

