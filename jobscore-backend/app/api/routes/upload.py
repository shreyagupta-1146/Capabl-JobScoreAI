"""POST /api/upload — secure résumé / JD upload."""
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from app.config import get_settings
from app.services.upload.parser import extract_text
from app.services.upload.storage import save_upload

router = APIRouter(prefix="/api/upload", tags=["upload"])


class UploadResponse(BaseModel):
    upload_id: str
    filename: str
    char_count: int
    preview: str


ALLOWED_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
}


@router.post("", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    settings = get_settings()

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, detail=f"Unsupported file type: {file.content_type}. Use PDF, DOCX, or TXT.")

    content = await file.read()
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(413, detail="File exceeds 10 MB limit.")

    try:
        text = extract_text(content, file.filename or "upload.txt")
    except Exception as e:
        raise HTTPException(422, detail=f"Could not extract text: {e}")

    upload_id = save_upload(content, file.filename or "upload.txt")

    return UploadResponse(
        upload_id=upload_id,
        filename=file.filename or "upload",
        char_count=len(text),
        preview=text[:300].replace("\n", " "),
    )
