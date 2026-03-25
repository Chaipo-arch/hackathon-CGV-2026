from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import time
from database import create_db_and_tables

app = FastAPI(
    title="ScanSafe API",
    description="Interface Backend pour l'analyse de CGV",
    version="0.1.0"
)

# SETUP DES CORS (Essentiel pour ton extension Chrome)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # À restreindre plus tard
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MIDDLEWARE DE LOGGING (Optionnel mais utile en hackathon)
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response

# ROUTE DE BASE (Health Check)
@app.get("/health")
async def health_check():
    return {"status": "ok", "timestamp": time.time()}

@app.on_event("startup")
def on_startup():
    create_db_and_tables()