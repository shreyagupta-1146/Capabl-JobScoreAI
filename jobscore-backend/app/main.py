from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

from app.config import get_settings
from app.core.logging import setup_logging, logger
from app.api.routes import score, history, upload, auth, export
from app.api.routes import ai as ai_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    logger.info("JobScore AI API starting up")
    yield
    logger.info("JobScore AI API shutting down")


settings = get_settings()

app = FastAPI(
    title="JobScore AI API",
    description="Per-posting job authenticity scoring engine",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(score.router)
app.include_router(history.router)
app.include_router(upload.router)
app.include_router(auth.router)
app.include_router(export.router)
app.include_router(ai_routes.router)


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok", "version": "0.1.0"}


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled error: %s", exc)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})
