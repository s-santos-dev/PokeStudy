"""Testes de persistência e isolamento do progresso por conta."""

from fastapi.testclient import TestClient
from sqlalchemy import func, select

from app.models.academic import (
    ActivityQuestionRecord,
    StudyActivityRecord,
    StudyContentRecord,
    StudySubject,
)


def register(client: TestClient, email: str) -> str:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Estudante de Teste",
            "email": email,
            "password": "SenhaForte@2026",
        },
    )
    assert response.status_code == 201
    return response.json()["access_token"]


def test_new_account_starts_empty_at_level_one_and_saves_state(client: TestClient) -> None:
    first_token = register(client, "primeira-conta@example.com")
    first_headers = {"Authorization": f"Bearer {first_token}"}

    initial = client.get("/api/v1/study-state", headers=first_headers)
    assert initial.status_code == 200
    assert initial.json()["state"] == {
        "subjects": [],
        "contents": [],
        "activities": [],
        "companion": None,
        "totalXp": 0,
        "claimedActivityIds": [],
        "xpHistory": [],
    }

    progress = {
        "subjects": [
            {
                "id": "subject-test",
                "name": "Matemática",
                "description": "",
                "color": "blue",
                "icon": "book",
                "createdAt": "2026-11-28T00:00:00.000Z",
            }
        ],
        "contents": [{
            "id": "content-test",
            "subjectId": "subject-test",
            "title": "Frações",
            "type": "text",
            "body": "Material de exemplo para teste de persistência relacional.",
            "keyTopics": ["frações"],
            "createdAt": "2026-11-28T00:00:00.000Z",
            "updatedAt": "2026-11-28T00:00:00.000Z",
        }],
        "activities": [],
        "companion": {
            "speciesId": "charmander",
            "nickname": "Charmander",
            "selectedAt": "2026-11-28T00:00:00.000Z",
        },
        "totalXp": 0,
        "claimedActivityIds": [],
        "xpHistory": [],
    }
    saved = client.put(
        "/api/v1/study-state", headers=first_headers, json=progress
    )
    assert saved.status_code == 200

    reloaded = client.get("/api/v1/study-state", headers=first_headers)
    assert reloaded.status_code == 200
    assert reloaded.json()["state"] == progress

    second_token = register(client, "segunda-conta@example.com")
    second = client.get(
        "/api/v1/study-state",
        headers={"Authorization": f"Bearer {second_token}"},
    )
    assert second.status_code == 200
    assert second.json()["state"]["subjects"] == []
    assert second.json()["state"]["companion"] is None
    assert second.json()["state"]["totalXp"] == 0


def test_relational_state_isolates_accounts_rejects_broken_fk_and_deletes(client, db_session) -> None:
    token = register(client, "crud@example.com")
    headers = {"Authorization": f"Bearer {token}"}
    base = {
        "subjects": [{
            "id": "crud-subject", "name": "Biologia", "description": "",
            "color": "teal", "icon": "flask", "createdAt": "2026-11-28T00:00:00.000Z",
        }],
        "contents": [{
            "id": "crud-content", "subjectId": "crud-subject", "title": "Célula",
            "type": "note", "body": "Conteúdo de exemplo para validar relacionamento no banco.",
            "keyTopics": [], "createdAt": "2026-11-28T00:00:00.000Z", "updatedAt": "2026-11-28T00:00:00.000Z",
        }],
        "activities": [{
            "id": "crud-activity", "subjectId": "crud-subject", "contentId": "crud-content",
            "title": "Quiz de célula", "difficulty": "easy", "format": "multiple_choice",
            "questions": [{
                "id": "crud-question", "type": "multiple_choice", "difficulty": "easy",
                "prompt": "Qual estrutura guarda o DNA?", "options": ["Núcleo", "Parede", "Ribossomo", "Membrana"],
                "correctAnswer": "Núcleo", "expectedKeywords": [],
                "explanation": "O núcleo contém o material genético da célula eucariótica.",
                "userAnswer": "Núcleo", "isCorrect": True, "xpEarned": 10,
            }],
            "currentIndex": 0, "status": "completed", "correctCount": 1,
            "totalQuestions": 1, "xpEarned": 30, "xpClaimed": True,
            "createdAt": "2026-11-28T00:00:00.000Z", "completedAt": "2026-11-28T00:00:00.000Z",
        }], "companion": None, "totalXp": 45,
        "claimedActivityIds": [], "xpHistory": [],
    }
    assert client.put("/api/v1/study-state", headers=headers, json=base).status_code == 200
    assert db_session.scalar(select(func.count()).select_from(StudySubject)) == 1
    assert db_session.scalar(select(func.count()).select_from(StudyContentRecord)) == 1
    assert db_session.scalar(select(func.count()).select_from(StudyActivityRecord)) == 1
    assert db_session.scalar(select(func.count()).select_from(ActivityQuestionRecord)) == 1
    saved = client.get("/api/v1/study-state", headers=headers).json()["state"]
    assert saved["activities"][0]["questions"][0]["correctAnswer"] == "Núcleo"

    updated = {**base, "subjects": [{**base["subjects"][0], "name": "Biologia celular"}]}
    assert client.put("/api/v1/study-state", headers=headers, json=updated).status_code == 200
    saved = client.get("/api/v1/study-state", headers=headers).json()["state"]
    assert saved["subjects"][0]["name"] == "Biologia celular"
    assert saved["activities"][0]["questions"][0]["correctAnswer"] == "Núcleo"

    invalid = {**base, "contents": [{**base["contents"][0], "subjectId": "missing"}]}
    response = client.put("/api/v1/study-state", headers=headers, json=invalid)
    assert response.status_code == 422
    assert db_session.scalar(select(func.count()).select_from(StudySubject)) == 1

    deleted = {
        "subjects": [], "contents": [], "activities": [], "companion": None,
        "totalXp": 45, "claimedActivityIds": [], "xpHistory": [],
    }
    response = client.put("/api/v1/study-state", headers=headers, json=deleted)
    assert response.status_code == 200
    assert response.json()["state"]["subjects"] == []
    assert response.json()["state"]["totalXp"] == 45
    assert db_session.scalar(select(func.count()).select_from(StudySubject)) == 0
    assert db_session.scalar(select(func.count()).select_from(StudyContentRecord)) == 0
    assert db_session.scalar(select(func.count()).select_from(StudyActivityRecord)) == 0
    assert db_session.scalar(select(func.count()).select_from(ActivityQuestionRecord)) == 0
