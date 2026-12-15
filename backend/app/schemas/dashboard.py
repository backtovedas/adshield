"""Pydantic models for history, dashboard and samples."""
from typing import Literal

from pydantic import BaseModel


class HistoryItem(BaseModel):
    id: int
    created_at: str
    source_type: str
    title: str
    trust_score: int
    risk_level: Literal["low", "medium", "high"]
    findings_count: int
    ai_used: bool


class HistoryResponse(BaseModel):
    total: int
    items: list[HistoryItem]


class TrendPoint(BaseModel):
    id: int
    created_at: str
    trust_score: int


class DashboardStats(BaseModel):
    total: int
    low: int
    medium: int
    high: int
    average_score: float
    dimension_average: dict[str, float]
    issue_counts: dict[str, int]
    recent: list[HistoryItem]
    trend: list[TrendPoint]


class Sample(BaseModel):
    id: str
    title: str
    category: str
    description: str
    expected_risk: Literal["low", "medium", "high"]
    text: str
