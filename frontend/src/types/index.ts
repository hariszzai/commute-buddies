export interface Profile {
  id?: number;
  user_id?: number;
  avatar_url?: string | null;
  age_range?: string | null;
  profession?: string | null;
  company?: string | null;
  short_bio?: string | null;
  interests: string[];
  preferred_modes: string[];
  carpool_role: 'driver' | 'passenger' | 'both' | 'companion';
  music_preference: 'love_music' | 'podcasts' | 'quiet' | 'flexible';
  chat_preference: 'talkative' | 'moderate' | 'quiet';
  smoking_allowed: boolean;
  gender?: string | null;
  women_only_preference: boolean;
  phone_number?: string | null;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  is_verified?: boolean;
  auth_provider?: string;
  created_at: string;
  profile?: Profile;
}

export interface UserBrief {
  id: number;
  email: string;
  full_name: string;
  is_verified?: boolean;
  auth_provider?: string;
  profile?: Profile;
}

export interface CommuteRoute {
  id: number;
  user_id: number;
  title: string;
  commute_type: 'morning' | 'evening' | 'flexible';
  origin_name: string;
  origin_lat: number;
  origin_lng: number;
  destination_name: string;
  destination_lat: number;
  destination_lng: number;
  departure_time: string;
  time_tolerance_minutes: number;
  days_of_week: number[];
  transport_mode: 'car' | 'metro' | 'cab' | 'any';
  carpool_role: 'driver' | 'passenger' | 'both' | 'companion';
  route_geometry?: [number, number][];
  distance_km: number;
  estimated_duration_mins: number;
  is_active: boolean;
}

export interface Match {
  user: UserBrief;
  buddy_route: CommuteRoute;
  overall_score: number;
  route_overlap_percentage: number;
  time_difference_minutes: number;
  shared_distance_km: number;
  shared_corridor_geometry: [number, number][];
  pickup_point?: [number, number] | null;
  dropoff_point?: [number, number] | null;
  shared_interests: string[];
  compatibility_reasons: string[];
  connection_status?: 'pending' | 'accepted' | 'rejected' | null;
  connection_id?: number | null;
}

export interface Connection {
  id: number;
  requester_id: number;
  receiver_id: number;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  intro_note?: string | null;
  overlap_percentage?: number | null;
  match_score?: number | null;
  created_at: string;
  updated_at: string;
  other_user?: UserBrief;
}

export interface Message {
  id: number;
  connection_id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
}
