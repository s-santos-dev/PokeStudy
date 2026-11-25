"""Contratos da geração de atividades a partir de conteúdo de estudo."""

from typing import Literal
from pydantic import BaseModel, Field, field_validator, model_validator


QuestionType = Literal["multiple_choice", "true_false", "discursive"]
Difficulty = Literal["easy", "medium", "hard"]
QuestionFormat = Literal["multiple_choice", "true_false", "discursive", "mixed"]


class ActivityGenerationRequest(BaseModel):
    subject_name: str = Field(min_length=1, max_length=120)
    content_title: str = Field(min_length=1, max_length=200)
    content_body: str = Field(min_length=20, max_length=12000)
    key_topics: list[str] = Field(default_factory=list, max_length=20)
    question_count: int = Field(ge=3, le=6)
    difficulty: Difficulty
    question_format: QuestionFormat


class GeneratedQuestion(BaseModel):
    type: QuestionType
    difficulty: Difficulty
    prompt: str = Field(min_length=10, max_length=1000)
    options: list[str] | None = Field(default=None, max_length=6)
    correct_answer: str = Field(min_length=1, max_length=1000)
    expected_keywords: list[str] = Field(default_factory=list, max_length=10)
    explanation: str = Field(min_length=5, max_length=1200)

    @field_validator("options")
    @classmethod
    def validate_options(cls, options: list[str] | None) -> list[str] | None:
        if options is not None and any(not item.strip() for item in options):
            raise ValueError("Alternativas não podem estar vazias.")
        return options

    @model_validator(mode="after")
    def validate_question_shape(self) -> "GeneratedQuestion":
        if self.type == "multiple_choice":
            if not self.options or len(self.options) != 4:
                raise ValueError("Questões de múltipla escolha precisam de 4 alternativas.")
            if self.correct_answer not in self.options:
                raise ValueError("A resposta correta precisa corresponder a uma alternativa.")
        elif self.type == "true_false":
            if self.options != ["Verdadeiro", "Falso"]:
                raise ValueError("Questões V/F precisam das alternativas padrão.")
            if self.correct_answer not in self.options:
                raise ValueError("A resposta V/F deve ser Verdadeiro ou Falso.")
        elif self.options is not None:
            raise ValueError("Questões discursivas não devem conter alternativas.")
        return self


class GeneratedActivity(BaseModel):
    questions: list[GeneratedQuestion]
