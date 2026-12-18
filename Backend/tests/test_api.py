# TEST 1: Homepage
def test_homepage(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to EventCheck API!"}


# TEST 2: Health check
def test_health(client):
    response = client.get("/health")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "healthy"
    assert data["application"] == "EventCheck"
