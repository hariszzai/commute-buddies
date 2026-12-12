def test_profile_update(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "profileuser@example.com",
            "full_name": "Profile Tester",
            "password": "Password123!",
            "confirm_password": "Password123!"
        }
    )
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Fetch initial profile
    res = client.get("/api/v1/profile/me", headers=headers)
    assert res.status_code == 200

    # Update profile
    update_res = client.put(
        "/api/v1/profile/me",
        headers=headers,
        json={
            "profession": "Senior Staff Engineer",
            "company": "Commute Buddies Tech",
            "short_bio": "Passionate about reducing traffic congestion and eco-friendly commutes.",
            "interests": ["Clean Tech", "Python", "Hiking"],
            "carpool_role": "driver",
            "preferred_modes": ["carpool", "metro"]
        }
    )
    assert update_res.status_code == 200
    user_data = update_res.json()
    assert user_data["profile"]["profession"] == "Senior Staff Engineer"
    assert "Clean Tech" in user_data["profile"]["interests"]
    assert user_data["profile"]["carpool_role"] == "driver"
