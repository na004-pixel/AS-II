import asyncio
import logging

import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from agent import run_agent
from config import settings

logging.basicConfig(level=getattr(logging, settings.log_level.upper(), logging.INFO))
logger = logging.getLogger(__name__)

app = FastAPI(title="Carinae Agent", version="0.1.0")

sem = asyncio.Semaphore(settings.max_concurrent_sessions)

# In-memory session state: maps session_id -> last interaction id
_sessions: dict[str, str] = {}


class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None


class ChatResponse(BaseModel):
    reply: str
    session_id: str


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    async with sem:
        try:
            prev_id = _sessions.get(req.session_id) if req.session_id else None
            reply, new_id = run_agent(req.message, prev_id)

            sid = req.session_id or new_id
            _sessions[sid] = new_id

            return ChatResponse(reply=reply, session_id=sid)
        except Exception as e:
            logger.exception("Chat request failed")
            raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health():
    return {"status": "ok"}


def main():
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        log_level=settings.log_level,
    )


if __name__ == "__main__":
    main()
