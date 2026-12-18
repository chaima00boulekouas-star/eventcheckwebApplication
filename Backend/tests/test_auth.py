# =====================================
# 1. SUCCESSFUL REGISTRATION
# =====================================


def test_register_success(client):
    response = client.post(
        "/auth/register",
        json={
            "name": "Ahmed",
            "email": "ahmed@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Ahmed"
    assert data["email"] == "ahmed@example.com"
    assert data["role"] == "participant"


# =====================================
# 2. DUPLICATE EMAIL
# =====================================


def test_register_duplicate_email(client):
    user_data = {
        "name": "Ahmed",
        "email": "ahmed@example.com",
        "password": "password123",
    }

    first_response = client.post("/auth/register", json=user_data)
    second_response = client.post("/auth/register", json=user_data)

    assert first_response.status_code == 201
    assert second_response.status_code == 400
    assert second_response.json()["detail"] == "Email already registered"


# =====================================
# 3. INVALID REGISTRATION DATA
# =====================================


def test_register_invalid_password(client):
    response = client.post(
        "/auth/register",
        json={
            "name": "Ahmed",
            "email": "ahmed@example.com",
            "password": "123",
        },
    )

    assert response.status_code == 422


# =====================================
# 4. SUCCESSFUL LOGIN
# =====================================


def test_login_success(client):
    client.post(
        "/auth/register",
        json={
            "name": "Ahmed",
            "email": "ahmed@example.com",
            "password": "password123",
        },
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "ahmed@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


# =====================================
# 5. WRONG PASSWORD
# =====================================


def test_login_wrong_password(client):
    client.post(
        "/auth/register",
        json={
            "name": "Ahmed",
            "email": "ahmed@example.com",
            "password": "password123",
        },
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "ahmed@example.com",
            "password": "wrongpassword",
        },
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"


# =====================================
# 6. UNKNOWN EMAIL
# =====================================


def test_login_unknown_email(client):
    response = client.post(
        "/auth/login",
        json={
            "email": "unknown@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 401
