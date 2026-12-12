import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MatchCard } from './MatchCard';
import { Match } from '../../types';

describe('MatchCard Component', () => {
  const dummyMatch: Match = {
    user: {
      id: 2,
      full_name: 'Priya Malhotra',
      email: 'priya@example.com',
      profile: {
        profession: 'Senior Product Designer',
        company: 'DesignHub',
        short_bio: 'Looking for friendly commuters travelling from Vaishali to Cyber City.',
        interests: ['Design', 'Startups', 'Podcasts'],
        preferred_modes: ['carpool'],
        carpool_role: 'passenger',
        music_preference: 'love_music',
        chat_preference: 'talkative',
        smoking_allowed: false,
        women_only_preference: false,
      },
    },
    buddy_route: {
      id: 2,
      user_id: 2,
      title: 'Daily Ride to Cyber Hub',
      commute_type: 'morning',
      origin_name: 'Sector 4, Vaishali, Ghaziabad',
      origin_lat: 28.648,
      origin_lng: 77.341,
      destination_name: 'Cyber Hub, DLF Phase 2, Gurgaon',
      destination_lat: 28.498,
      destination_lng: 77.092,
      departure_time: '08:35',
      time_tolerance_minutes: 20,
      days_of_week: [1, 2, 3, 4, 5],
      transport_mode: 'car',
      carpool_role: 'passenger',
      distance_km: 38.5,
      estimated_duration_mins: 75,
      is_active: true,
    },
    overall_score: 88,
    route_overlap_percentage: 84.5,
    time_difference_minutes: 5,
    shared_distance_km: 32.5,
    shared_corridor_geometry: [[28.648, 77.341], [28.498, 77.092]],
    pickup_point: [28.648, 77.341],
    dropoff_point: [28.498, 77.092],
    shared_interests: ['Design', 'Podcasts'],
    compatibility_reasons: [
      '85% route overlap along shared corridor',
      'Departure times align within 5 mins',
    ],
    connection_status: null,
    connection_id: null,
  };

  it('renders match card with full commuter details, overlap %, and connect action', () => {
    const onViewMap = vi.fn();
    const onConnect = vi.fn();
    const onOpenChat = vi.fn();

    render(
      <MatchCard
        match={dummyMatch}
        onViewMap={onViewMap}
        onConnect={onConnect}
        onOpenChat={onOpenChat}
      />
    );

    expect(screen.getByText('Priya Malhotra')).toBeInTheDocument();
    expect(screen.getByText('Senior Product Designer')).toBeInTheDocument();
    expect(screen.getByText(/88% MATCH/i)).toBeInTheDocument();
    expect(screen.getByText(/84.5%/i)).toBeInTheDocument();
    expect(screen.getByText('08:35')).toBeInTheDocument();
    expect(screen.getByText('5 min')).toBeInTheDocument();

    const connectBtn = screen.getByRole('button', { name: /Connect/i });
    fireEvent.click(connectBtn);
    expect(onConnect).toHaveBeenCalledWith(dummyMatch);

    const viewMapBtn = screen.getByRole('button', { name: /View Route Map/i });
    fireEvent.click(viewMapBtn);
    expect(onViewMap).toHaveBeenCalledWith(dummyMatch);
  });
});
