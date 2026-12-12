def test_route_matching_and_connection_flow(client):
    # 1. Register User A (Driver, Indirapuram -> Cyber City)
    reg_a = client.post(
        "/api/v1/auth/register",
        json={
            "email": "aarav.test@example.com",
            "full_name": "Aarav Driver",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
    )
    token_a = reg_a.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    client.post(
        "/api/v1/commutes/",
        headers=headers_a,
        json={
            "title": "Morning Highway Commute",
            "commute_type": "morning",
            "origin_name": "Indirapuram, Ghaziabad",
            "origin_lat": 28.6385,
            "origin_lng": 77.3695,
            "destination_name": "Cyber City, Gurgaon",
            "destination_lat": 28.4950,
            "destination_lng": 77.0895,
            "departure_time": "08:30",
            "time_tolerance_minutes": 25,
            "days_of_week": [1, 2, 3, 4, 5],
            "transport_mode": "car",
            "carpool_role": "driver"
        }
    )

    # 2. Register User B (Passenger, Vaishali -> Cyber Hub, 5 min time diff)
    reg_b = client.post(
        "/api/v1/auth/register",
        json={
            "email": "priya.test@example.com",
            "full_name": "Priya Passenger",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
    )
    user_b_id = reg_b.json()["user"]["id"]
    token_b = reg_b.json()["access_token"]
    headers_b = {"Authorization": f"Bearer {token_b}"}

    client.post(
        "/api/v1/commutes/",
        headers=headers_b,
        json={
            "title": "Vaishali to Cyber Hub",
            "commute_type": "morning",
            "origin_name": "Vaishali, Ghaziabad",
            "origin_lat": 28.6480,
            "origin_lng": 77.3410,
            "destination_name": "Cyber Hub, Gurgaon",
            "destination_lat": 28.4980,
            "destination_lng": 77.0920,
            "departure_time": "08:35",
            "time_tolerance_minutes": 20,
            "days_of_week": [1, 2, 3, 4, 5],
            "transport_mode": "car",
            "carpool_role": "passenger"
        }
    )

    # 3. User A queries matches
    matches_res = client.get("/api/v1/matches/", headers=headers_a)
    assert matches_res.status_code == 200
    matches = matches_res.json()
    assert len(matches) >= 1
    
    top_match = matches[0]
    assert top_match["overall_score"] > 50
    assert top_match["route_overlap_percentage"] > 50
    assert top_match["time_difference_minutes"] <= 10
    assert len(top_match["compatibility_reasons"]) > 0

    # 4. User A sends connection request to User B
    conn_req = client.post(
        "/api/v1/connections/",
        headers=headers_a,
        json={
            "receiver_id": user_b_id,
            "intro_note": "Hey Priya! Our routes along NH-24 and NH-48 have high overlap. Would love to carpool!",
            "overlap_percentage": top_match["route_overlap_percentage"],
            "match_score": top_match["overall_score"]
        }
    )
    assert conn_req.status_code == 201
    conn_id = conn_req.json()["id"]

    # 5. User B receives the request and accepts it
    accept_res = client.put(
        f"/api/v1/connections/{conn_id}",
        headers=headers_b,
        json={"status": "accepted"}
    )
    assert accept_res.status_code == 200
    assert accept_res.json()["status"] == "accepted"

    # 6. Messaging: User A sends a message in the newly unlocked chat
    msg_res = client.post(
        f"/api/v1/messages/{conn_id}",
        headers=headers_a,
        json={"content": "Hi Priya! Glad to connect. I can pick you up near Vaishali Metro at 8:35 AM."}
    )
    assert msg_res.status_code == 201
    assert msg_res.json()["content"] == "Hi Priya! Glad to connect. I can pick you up near Vaishali Metro at 8:35 AM."

    # 7. User B reads messages
    inbox_res = client.get(f"/api/v1/messages/{conn_id}", headers=headers_b)
    assert inbox_res.status_code == 200
    assert len(inbox_res.json()) == 1
