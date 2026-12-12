import React from 'react';
import { Match, CommuteRoute } from '../../types';
import {
  Clock,
  Compass,
  MapPin,
  Car,
  Sparkles,
  CheckCircle2,
  Send,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

interface MatchCardProps {
  match: Match;
  myRoute?: CommuteRoute | null;
  onViewMap: (match: Match) => void;
  onConnect: (match: Match) => void;
  onOpenChat: (connectionId: number) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  myRoute,
  onViewMap,
  onConnect,
  onOpenChat,
}) => {
  const { user, buddy_route, overall_score, route_overlap_percentage, time_difference_minutes, compatibility_reasons, shared_interests, connection_status, connection_id } = match;

  const scoreColor =
    overall_score >= 80
      ? 'from-emerald-500 to-green-600 text-white'
      : overall_score >= 60
      ? 'from-blue-500 to-indigo-600 text-white'
      : 'from-amber-500 to-orange-600 text-white';

  const roleBadge = (role: string) => {
    switch (role.toLowerCase()) {
      case 'driver':
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">🚗 Driver</span>;
      case 'passenger':
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">🚶 Passenger</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">🔄 Driver / Rider</span>;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between">
      {/* Top Header Card */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 text-brand-900 font-extrabold text-lg flex items-center justify-center border border-brand-300">
              {user.full_name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">{user.full_name}</h3>
                {user.profile?.company && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-500 font-medium">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    {user.profile.company}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {user.profile?.profession || 'Commuter in Delhi NCR'}
              </p>
            </div>
          </div>

          {/* Compatibility Score */}
          <div className="flex flex-col items-end">
            <div className={`px-2.5 py-1 rounded-lg text-xs font-black shadow-sm bg-gradient-to-r ${scoreColor} flex items-center gap-1`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{overall_score}% MATCH</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-1">Route & Schedule</span>
          </div>
        </div>

        {/* Bio */}
        {user.profile?.short_bio && (
          <p className="text-xs text-slate-600 mt-3 line-clamp-2 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
            "{user.profile.short_bio}"
          </p>
        )}

        {/* Route Details Box */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
          <div className="flex items-start gap-2 text-xs">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">From</span>
              <span className="text-slate-800 font-semibold truncate block">{buddy_route.origin_name}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs">
            <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">To</span>
              <span className="text-slate-800 font-semibold truncate block">{buddy_route.destination_name}</span>
            </div>
          </div>

          {/* Key Metrics Row */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center">
            <div className="p-1 rounded bg-white border border-slate-200/60">
              <span className="block text-[10px] text-slate-500 font-medium">Route Overlap</span>
              <span className="text-xs font-extrabold text-emerald-600">{route_overlap_percentage}%</span>
            </div>
            <div className="p-1 rounded bg-white border border-slate-200/60">
              <span className="block text-[10px] text-slate-500 font-medium">Leaves At</span>
              <span className="text-xs font-extrabold text-slate-800">{buddy_route.departure_time}</span>
            </div>
            <div className="p-1 rounded bg-white border border-slate-200/60">
              <span className="block text-[10px] text-slate-500 font-medium">Time Diff</span>
              <span className="text-xs font-extrabold text-blue-600">{time_difference_minutes} min</span>
            </div>
          </div>
        </div>

        {/* Why you match */}
        <div className="mt-3 space-y-1">
          {compatibility_reasons.slice(0, 2).map((reason, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">{reason}</span>
            </div>
          ))}
        </div>

        {/* Shared Interests & Role */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {roleBadge(buddy_route.carpool_role)}
          {shared_interests.map((interest, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
            >
              #{interest}
            </span>
          ))}
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
        <button
          onClick={() => onViewMap(match)}
          className="flex-1 py-2 px-3 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
        >
          <Compass className="w-3.5 h-3.5 text-blue-600" />
          View Route Map
        </button>

        {connection_status === 'accepted' ? (
          <button
            onClick={() => connection_id && onOpenChat(connection_id)}
            className="flex-1 py-2 px-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Chat Now
          </button>
        ) : connection_status === 'pending' ? (
          <button
            disabled
            className="flex-1 py-2 px-3 text-xs font-bold text-slate-500 bg-slate-200 rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed"
          >
            <Clock className="w-3.5 h-3.5" />
            Request Sent
          </button>
        ) : (
          <button
            onClick={() => onConnect(match)}
            className="flex-1 py-2 px-3 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Connect
          </button>
        )}
      </div>
    </div>
  );
};
