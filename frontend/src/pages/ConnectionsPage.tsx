import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { connectionApi } from '../services/api';
import { Connection } from '../types';
import {
  Users,
  MessageSquare,
  Check,
  X,
  Clock,
  ShieldCheck,
  Send,
  UserCheck,
} from 'lucide-react';

export const ConnectionsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [connections, setConnections] = useState<Connection[]>([]);
  const [activeTab, setActiveTab] = useState<'accepted' | 'received' | 'sent'>('accepted');
  const [loading, setLoading] = useState(true);

  const fetchConnections = async () => {
    setLoading(true);
    try {
      const res = await connectionApi.getConnections();
      setConnections(res.data);
    } catch (err) {
      console.error('Failed to load connections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  const handleUpdateStatus = async (id: number, status: 'accepted' | 'rejected') => {
    try {
      await connectionApi.updateStatus(id, status);
      await fetchConnections();
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  const accepted = connections.filter((c) => c.status === 'accepted');
  const received = connections.filter((c) => c.status === 'pending' && c.receiver_id === user?.id);
  const sent = connections.filter((c) => c.status === 'pending' && c.requester_id === user?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Users className="w-7 h-7 text-brand-600" />
          Commute Connections
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Manage your verified commute partners, accept requests, and initiate chat
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('accepted')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'accepted'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Connected Buddies ({accepted.length})
        </button>

        <button
          onClick={() => setActiveTab('received')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'received'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          Received Requests ({received.length})
        </button>

        <button
          onClick={() => setActiveTab('sent')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'sent'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Send className="w-4 h-4" />
          Sent ({sent.length})
        </button>
      </div>

      {/* Tab Panels */}
      {loading ? (
        <div className="py-16 text-center text-slate-500 text-sm">Loading connections...</div>
      ) : activeTab === 'accepted' ? (
        accepted.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accepted.map((conn) => {
              const partner = conn.other_user;
              if (!partner) return null;
              return (
                <div
                  key={conn.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-800 font-extrabold text-lg flex items-center justify-center">
                        {partner.full_name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{partner.full_name}</h3>
                        <p className="text-xs text-slate-500 font-medium">
                          {partner.profile?.profession || 'Delhi NCR Commuter'}
                        </p>
                      </div>
                    </div>

                    {partner.profile?.short_bio && (
                      <p className="text-xs text-slate-600 line-clamp-2 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        "{partner.profile.short_bio}"
                      </p>
                    )}

                    <div className="flex items-center gap-3 text-xs pt-1">
                      {conn.overlap_percentage && (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                          {conn.overlap_percentage}% Route Overlap
                        </span>
                      )}
                      <span className="text-slate-400">Connected</span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100">
                    <button
                      onClick={() => navigate(`/chat?connectionId=${conn.id}`)}
                      className="w-full py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Chat & Coordinate Commute
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3 max-w-md mx-auto">
            <Users className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">No Accepted Buddies Yet</h3>
            <p className="text-xs text-slate-500">
              Browse compatible commuters along your corridor and send connection requests to start traveling together.
            </p>
          </div>
        )
      ) : activeTab === 'received' ? (
        received.length > 0 ? (
          <div className="space-y-4 max-w-2xl">
            {received.map((conn) => {
              const sender = conn.other_user;
              if (!sender) return null;
              return (
                <div
                  key={conn.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 font-extrabold flex items-center justify-center">
                        {sender.full_name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{sender.full_name}</h4>
                        <span className="text-xs text-slate-500">{sender.profile?.profession || 'Commuter'}</span>
                      </div>
                    </div>

                    {conn.intro_note && (
                      <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200 italic">
                        "{conn.intro_note}"
                      </p>
                    )}

                    {conn.overlap_percentage && (
                      <span className="inline-block text-[11px] font-bold text-emerald-700">
                        🎯 {conn.overlap_percentage}% Highway Corridor Overlap
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                    <button
                      onClick={() => handleUpdateStatus(conn.id, 'accepted')}
                      className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(conn.id, 'rejected')}
                      className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3 max-w-md mx-auto">
            <Clock className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">No Pending Requests</h3>
            <p className="text-xs text-slate-500">You're all caught up! New requests from fellow commuters will appear here.</p>
          </div>
        )
      ) : sent.length > 0 ? (
        <div className="space-y-4 max-w-2xl">
          {sent.map((conn) => {
            const receiver = conn.other_user;
            if (!receiver) return null;
            return (
              <div
                key={conn.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 font-extrabold flex items-center justify-center">
                    {receiver.full_name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{receiver.full_name}</h4>
                    <span className="text-xs text-slate-500">{receiver.profile?.profession || 'Commuter'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Awaiting Acceptance</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3 max-w-md mx-auto">
          <Send className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">No Outgoing Requests</h3>
          <p className="text-xs text-slate-500">Send requests to commuters from the Find Matches page.</p>
        </div>
      )}
    </div>
  );
};
