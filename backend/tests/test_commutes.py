def test_create_and_fetch_commute(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "commuter1@example.com",
            "full_name": "Commuter One",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    create_res = client.post(
        "/api/v1/commutes/",
        headers=headers,
        json={
            "title": "Indirapuram to Cyber City",
            "commute_type": "morning",
            "origin_name": "Indirapuram Habitat Centre",
            "origin_lat": 28.6385,
            "origin_lng": 77.3695,
            "destination_name": "DLF Cyber City Building 10",
            "destination_lat": 28.4950,
            "destination_lng": 77.0895,
            "departure_time": "08:30",
            "time_tolerance_minutes": 25,
            "days_of_week": [1, 2, 3, 4, 5],
            "transport_mode": "car",
            "carpool_role": "driver"
        }
    )
    assert create_res.status_code == 201
    commute_data = create_res.json()
    assert commute_data["distance_km"] > 0
    assert len(commute_data["route_geometry"]) > 0

    # Fetch list
    list_res = client.get("/api/v1/commutes/", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 1
