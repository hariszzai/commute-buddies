import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { commuteApi, matchApi, connectionApi } from '../services/api';
import { CommuteRoute, Match, Connection } from '../types';
import { RouteMap } from '../components/map/RouteMap';
import { MatchCard } from '../components/matching/MatchCard';
import { MatchComparisonMap } from '../components/map/MatchComparisonMap';
import { ConnectModal } from '../components/matching/ConnectModal';
import {
  Compass,
  MapPin,
  Clock,
  Sparkles,
  Users,
  Car,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Shield,
  X,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [commutes, setCommutes] = useState<CommuteRoute[]>([]);
  const [activeCommute, setActiveCommute] = useState<CommuteRoute | null>(null);
  const [topMatches, setTopMatches] = useState<Match[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedMapMatch, setSelectedMapMatch] = useState<Match | null>(null);
  const [connectModalMatch, setConnectModalMatch] = useState<Match | null>(null);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [commuteRes, connRes] = await Promise.all([
        commuteApi.getMyCommutes(),
        connectionApi.getConnections(),
      ]);

      const myCommutes = commuteRes.data;
      setCommutes(myCommutes);
      setConnections(connRes.data);

      if (myCommutes.length > 0) {
        const primary = myCommutes.find((c) => c.is_active) || myCommutes[0];
        setActiveCommute(primary);

        // Fetch matches for active commute
        const matchRes = await matchApi.getMatches({ commute_id: primary.id, min_score: 25 });
        setTopMatches(matchRes.data.slice(0, 3));
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleSendConnection = async (
    receiverId: number,
    introNote: string,
    overlapPct: number,
    matchScore: number
  ) => {
    await connectionApi.sendRequest({
      receiver_id: receiverId,
      intro_note: introNote,
      overlap_percentage: overlapPct,
      match_score: matchScore,
    });
    await loadDashboardData();
  };

  const acceptedCount = connections.filter((c) => c.status === 'accepted').length;
  const pendingCount = connections.filter((c) => c.status === 'pending' && c.receiver_id === user?.id).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-brand-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold border border-brand-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>NCR Commuter Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed font-normal">
            Your corridor matching engine is active. Discover professionals traveling between{' '}
            <span className="text-white font-semibold">Gurgaon, Noida, and Delhi</span> along your daily highway route.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/matches"
              className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-bold text-xs text-white shadow-md transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Explore All Matches ({topMatches.length}+)
            </Link>
            <Link
              to="/commute"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 font-semibold text-xs text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <MapPin className="w-4 h-4" />
              Manage Commute Routes
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Route Overlap</span>
            <span className="text-xl font-black text-slate-900">
              {topMatches[0] ? `${topMatches[0].route_overlap_percentage}%` : 'N/A'}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Buddies Discovered</span>
            <span className="text-xl font-black text-slate-900">{topMatches.length}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Accepted Buddies</span>
            <span className="text-xl font-black text-slate-900">{acceptedCount}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Pending Requests</span>
            <span className="text-xl font-black text-slate-900">{pendingCount}</span>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Active Route Card & Top Matches */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Active Commute & Route Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-600" />
                <h3 className="font-bold text-slate-900 text-base">Your Active Commute</h3>
              </div>
              <Link
                to="/commute"
                className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                Edit Route &rarr;
              </Link>
            </div>

            {activeCommute ? (
              <div className="space-y-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="font-bold text-slate-800 text-sm">{activeCommute.title}</div>
                  <div className="flex items-start gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 shrink-0"></span>
                    <span className="text-slate-700 truncate">{activeCommute.origin_name}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 mt-1 shrink-0"></span>
                    <span className="text-slate-700 truncate">{activeCommute.destination_name}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Departure</span>
                      <strong className="text-slate-800">{activeCommute.departure_time}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Distance</span>
                      <strong className="text-slate-800">{activeCommute.distance_km} km</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium">Role</span>
                      <strong className="text-brand-700 uppercase text-[11px] font-bold">
                        {activeCommute.carpool_role}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Map Display */}
                <RouteMap
                  origin={{
                    lat: activeCommute.origin_lat,
                    lng: activeCommute.origin_lng,
                    name: activeCommute.origin_name,
                  }}
                  destination={{
                    lat: activeCommute.destination_lat,
                    lng: activeCommute.destination_lng,
                    name: activeCommute.destination_name,
                  }}
                  routeGeometry={activeCommute.route_geometry}
                  height="260px"
                />
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300 space-y-3">
                <Car className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-600">You haven't set up your primary commute route yet.</p>
                <Link
                  to="/commute"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white font-bold text-xs"
                >
                  <PlusCircle className="w-4 h-4" /> Set Up Commute Route
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Top Compatible Commute Buddies */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-600" />
                Top Compatible Commuters
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Ranked by spatial highway corridor overlap, departure timing, and synergy
              </p>
            </div>
            <Link
              to="/matches"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              View All ({topMatches.length}) &rarr;
            </Link>
          </div>

          {topMatches.length > 0 ? (
            <div className="space-y-4">
              {topMatches.map((match, idx) => (
                <MatchCard
                  key={idx}
                  match={match}
                  myRoute={activeCommute}
                  onViewMap={(m) => setSelectedMapMatch(m)}
                  onConnect={(m) => setConnectModalMatch(m)}
                  onOpenChat={(connId) => navigate(`/chat?connectionId=${connId}`)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
              <Users className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800 text-sm">Searching for Compatible Buddies</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No matching commuters found yet for your exact corridor and time window. Make sure your commute route is active.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Map Comparison Modal */}
      {selectedMapMatch && activeCommute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Route Corridor Overlap &bull; {selectedMapMatch.route_overlap_percentage}% Shared
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Comparing your commute with {selectedMapMatch.user.full_name} ({selectedMapMatch.buddy_route.departure_time})
                </p>
              </div>
              <button
                onClick={() => setSelectedMapMatch(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <MatchComparisonMap
                myRoute={activeCommute}
                buddyRoute={selectedMapMatch.buddy_route}
                sharedCorridor={selectedMapMatch.shared_corridor_geometry}
                pickupPoint={selectedMapMatch.pickup_point}
                height="420px"
              />
            </div>
          </div>
        </div>
      )}

      {/* Connect Modal */}
      {connectModalMatch && (
        <ConnectModal
          match={connectModalMatch}
          onClose={() => setConnectModalMatch(null)}
          onSend={handleSendConnection}
        />
      )}
    </div>
  );
};
