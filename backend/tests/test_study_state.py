"""Testes de persistência e isolamento do progresso por conta."""

from fastapi.testclient import TestClient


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
        "contents": [],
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
