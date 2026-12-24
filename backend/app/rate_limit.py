import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


class RateLimiter:
    """Limite le nombre de requêtes par clé (IP) sur une fenêtre glissante."""

    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str) -> None:
        now = time.monotonic()
        hits = self._hits[key]
        while hits and now - hits[0] > self.window_seconds:
            hits.popleft()
        if len(hits) >= self.max_requests:
            raise HTTPException(status_code=429, detail="Too many messages, try again later")
        hits.append(now)

    def reset(self) -> None:
        self._hits.clear()


contact_limiter = RateLimiter(max_requests=5, window_seconds=3600)


def client_ip(request: Request) -> str:
    """IP réelle du visiteur : derrière le proxy de Render, elle est dans X-Forwarded-For."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"
