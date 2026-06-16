"""
RAG utilities — embed text chunks and retrieve top-k relevant sections.
Uses sentence-transformers for local embeddings (no external API cost for retrieval).
"""
from __future__ import annotations

import re
import numpy as np

_model = None


def _get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model


def chunk_text(text: str, max_words: int = 80) -> list[str]:
    """Split text into overlapping word-chunks for retrieval."""
    words = text.split()
    chunks, step = [], max(1, max_words // 2)
    for i in range(0, len(words), step):
        chunk = " ".join(words[i : i + max_words])
        if chunk.strip():
            chunks.append(chunk)
    return chunks


def embed(texts: list[str]) -> np.ndarray:
    model = _get_model()
    return model.encode(texts, normalize_embeddings=True, show_progress_bar=False)


def retrieve(query: str, corpus_chunks: list[str], top_k: int = 5) -> list[tuple[str, float]]:
    """Return top_k (chunk, score) pairs most similar to query."""
    if not corpus_chunks:
        return []
    q_vec = embed([query])
    c_vecs = embed(corpus_chunks)
    scores = (c_vecs @ q_vec.T).squeeze()
    if scores.ndim == 0:
        scores = np.array([float(scores)])
    top_idx = np.argsort(scores)[::-1][:top_k]
    return [(corpus_chunks[i], float(scores[i])) for i in top_idx]
