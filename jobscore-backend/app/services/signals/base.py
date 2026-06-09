"""Abstract base for all signal adapters."""
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any


@dataclass
class SignalResult:
    name: str
    raw_value: dict
    normalized: float   # 0.0 (worst) → 1.0 (best)
    trend: str = "flat"
    confidence: float = 1.0
    data_points: list[str] | None = None


class SignalAdapter(ABC):
    name: str = ""
    timeout: float = 8.0

    @abstractmethod
    async def fetch(self, posting_data: dict) -> SignalResult:
        """Fetch signal for the given posting. Must not raise — return fallback on error."""
        ...

    def fallback(self) -> SignalResult:
        return SignalResult(
            name=self.name,
            raw_value={},
            normalized=0.5,
            trend="flat",
            confidence=0.0,
        )
