import pytest

def test_register_user_success(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "testuser@example.com",
            "full_name": "Test User",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "testuser@example.com"
    assert data["user"]["full_name"] == "Test User"
    assert "password" not in data["user"]

def test_register_password_mismatch(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "mismatch@example.com",
            "full_name": "Mismatch User",
            "password": "Password123!",
            "confirm_password": "DifferentPassword456!"
        }
    )
    assert response.status_code == 422

def test_register_duplicate_email(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "duplicate@example.com",
            "full_name": "First User",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
    )
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "duplicate@example.com",
            "full_name": "Second User",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
    )
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]

def test_login_success_and_me(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "loginuser@example.com",
            "full_name": "Login User",
            "password": "SecretPassword123!",
            "confirm_password": "SecretPassword123!"
        }
    )

    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "loginuser@example.com",
            "password": "SecretPassword123!"
        }
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    # Verify protected /me endpoint
    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "loginuser@example.com"

def test_login_invalid_credentials(client):
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "nonexistent@example.com",
            "password": "WrongPassword!"
        }
    )
    assert response.status_code == 401

def test_login_with_gmail_success(client):
    response = client.post(
        "/api/v1/auth/gmail",
        json={
            "email": "ncr.commuter@gmail.com",
            "password": "GmailPassword123!",
            "full_name": "NCR Commuter"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "ncr.commuter@gmail.com"
    assert data["user"]["is_verified"] is True
    assert data["user"]["auth_provider"] == "google"

    # Verify that the saved password also allows regular login
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "ncr.commuter@gmail.com",
            "password": "GmailPassword123!"
        }
    )
    assert login_res.status_code == 200
    assert login_res.json()["user"]["is_verified"] is True

def test_login_with_gmail_rejects_non_gmail(client):
    response = client.post(
        "/api/v1/auth/gmail",
        json={
            "email": "unverified@randomdomain.com",
            "password": "Password123!"
        }
    )
    assert response.status_code == 400
    assert "gmail.com" in response.json()["detail"].lower()
