import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { commuteApi, matchApi, connectionApi } from '../services/api';
import { CommuteRoute, Match } from '../types';
import { MatchCard } from '../components/matching/MatchCard';
import { MatchComparisonMap } from '../components/map/MatchComparisonMap';
import { ConnectModal } from '../components/matching/ConnectModal';
import {
  Sparkles,
  Filter,
  Compass,
  MapPin,
  Clock,
  Car,
  X,
  SlidersHorizontal,
  RefreshCw,
} from 'lucide-react';

export const MatchesPage: React.FC = () => {
  const navigate = useNavigate();

  const [commutes, setCommutes] = useState<CommuteRoute[]>([]);
  const [selectedCommute, setSelectedCommute] = useState<CommuteRoute | null>(null);

  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [minScore, setMinScore] = useState<number>(30);
  const [transportMode, setTransportMode] = useState<string>('any');
  const [roleFilter, setRoleFilter] = useState<string>('any');

  // Modals
  const [selectedMapMatch, setSelectedMapMatch] = useState<Match | null>(null);
  const [connectModalMatch, setConnectModalMatch] = useState<Match | null>(null);

  const loadCommutesAndMatches = async () => {
    setLoading(true);
    try {
      const commuteRes = await commuteApi.getMyCommutes();
      const myCommutes = commuteRes.data;
      setCommutes(myCommutes);

      if (myCommutes.length > 0) {
        const active = selectedCommute || myCommutes.find((c) => c.is_active) || myCommutes[0];
        setSelectedCommute(active);

        const matchRes = await matchApi.getMatches({
          commute_id: active.id,
          min_score: minScore,
          transport_mode: transportMode === 'any' ? undefined : transportMode,
        });
        setMatches(matchRes.data);
      }
    } catch (err) {
      console.error('Failed to load matches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommutesAndMatches();
  }, [minScore, transportMode]);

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
    await loadCommutesAndMatches();
  };

  // Client-side role filtering
  const filteredMatches = matches.filter((m) => {
    if (roleFilter === 'any') return true;
    return m.buddy_route.carpool_role.toLowerCase() === roleFilter.toLowerCase();
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-brand-600" />
            Discover Commute Buddies
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Matching commuters based on actual road corridor overlap, departure timing, and synergy
          </p>
        </div>

        {/* Commute Switcher Pill */}
        {commutes.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Matching for:</span>
            <select
              value={selectedCommute?.id || ''}
              onChange={(e) => {
                const target = commutes.find((c) => c.id === Number(e.target.value));
                if (target) {
                  setSelectedCommute(target);
                  matchApi
                    .getMatches({ commute_id: target.id, min_score: minScore })
                    .then((res) => setMatches(res.data));
                }
              }}
              className="text-xs font-bold py-1.5 px-3 rounded-xl border border-slate-300 bg-white shadow-sm outline-none"
            >
              {commutes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.departure_time})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Filter className="w-4 h-4 text-brand-600" />
            <span>Refine Corridor Matches</span>
          </div>
          <span className="text-xs font-bold text-slate-500">
            Showing {filteredMatches.length} Compatible Commuters
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          {/* Min Score Slider */}
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <span>Minimum Match Score:</span>
              <strong className="text-brand-600 font-bold">{minScore}%</strong>
            </div>
            <input
              type="range"
              min={20}
              max={80}
              step={5}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
          </div>

          {/* Transport Mode */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Transport Mode</label>
            <select
              value={transportMode}
              onChange={(e) => setTransportMode(e.target.value)}
              className="w-full text-xs font-semibold p-2 border border-slate-300 rounded-xl outline-none bg-white"
            >
              <option value="any">Any Transport Mode</option>
              <option value="car">Personal Car (Carpool)</option>
              <option value="metro">Delhi Metro</option>
              <option value="cab">Shared Cab</option>
            </select>
          </div>

          {/* Carpool Role */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Carpool Role</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full text-xs font-semibold p-2 border border-slate-300 rounded-xl outline-none bg-white"
            >
              <option value="any">All Roles</option>
              <option value="driver">Drivers Only (Offering seats)</option>
              <option value="passenger">Passengers Only (Seeking ride)</option>
              <option value="both">Both / Flexible</option>
            </select>
          </div>
        </div>
      </div>

      {/* Matches Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-brand-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Calculating Highway Corridor Overlaps...</p>
        </div>
      ) : filteredMatches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((match, idx) => (
            <MatchCard
              key={idx}
              match={match}
              myRoute={selectedCommute}
              onViewMap={(m) => setSelectedMapMatch(m)}
              onConnect={(m) => setConnectModalMatch(m)}
              onOpenChat={(connId) => navigate(`/chat?connectionId=${connId}`)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4 max-w-lg mx-auto">
          <Compass className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-extrabold text-slate-900 text-lg">No Commuters Matched Current Filters</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Try adjusting your minimum match threshold or widening your departure tolerance in your commute route settings.
          </p>
          <button
            onClick={() => {
              setMinScore(25);
              setTransportMode('any');
              setRoleFilter('any');
            }}
            className="px-4 py-2 text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-xl transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Map Comparison Modal */}
      {selectedMapMatch && selectedCommute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Shared Road Corridor: {selectedMapMatch.route_overlap_percentage}% Overlap ({selectedMapMatch.shared_distance_km} km)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Your route vs {selectedMapMatch.user.full_name}'s route along the transit corridor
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
                myRoute={selectedCommute}
                buddyRoute={selectedMapMatch.buddy_route}
                sharedCorridor={selectedMapMatch.shared_corridor_geometry}
                pickupPoint={selectedMapMatch.pickup_point}
                height="450px"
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
