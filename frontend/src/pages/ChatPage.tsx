import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { connectionApi, messageApi } from '../services/api';
import { Connection, Message } from '../types';
import {
  MessageSquare,
  Send,
  Users,
  CheckCheck,
  ShieldCheck,
  Car,
  Clock,
  Sparkles,
} from 'lucide-react';

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputContent, setInputContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConnections = async () => {
    try {
      const res = await connectionApi.getConnections('accepted');
      setConnections(res.data);

      const targetId = searchParams.get('connectionId');
      if (targetId) {
        const found = res.data.find((c) => c.id === Number(targetId));
        if (found) {
          setSelectedConnection(found);
          return;
        }
      }

      if (res.data.length > 0 && !selectedConnection) {
        setSelectedConnection(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to load chat connections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, [searchParams]);

  const fetchMessages = async (connectionId: number) => {
    try {
      const res = await messageApi.getMessages(connectionId);
      setMessages(res.data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  };

  useEffect(() => {
    if (selectedConnection) {
      fetchMessages(selectedConnection.id);
      const interval = setInterval(() => {
        fetchMessages(selectedConnection.id);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [selectedConnection]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputContent.trim() || !selectedConnection || sending) return;

    setSending(true);
    try {
      const res = await messageApi.sendMessage(selectedConnection.id, inputContent);
      setMessages([...messages, res.data]);
      setInputContent('');
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  const partner = selectedConnection?.other_user;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-[calc(100vh-180px)] flex">
        {/* Left Sidebar: Conversations List */}
        <div className="w-full sm:w-80 border-r border-slate-200 flex flex-col h-full bg-slate-50">
          <div className="p-4 border-b border-slate-200 bg-white">
            <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-brand-600" />
              Commute Chats
            </h2>
            <p className="text-xs text-slate-500 font-medium">Coordinate routes & pickup spots</p>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-500">Loading chats...</div>
            ) : connections.length > 0 ? (
              connections.map((c) => {
                const isSelected = selectedConnection?.id === c.id;
                const buddy = c.other_user;
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedConnection(c)}
                    className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                      isSelected ? 'bg-brand-50/70 border-r-4 border-brand-600' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-200 text-brand-900 font-bold flex items-center justify-center shrink-0">
                      {buddy?.full_name?.charAt(0) || 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-baseline">
                        <h4 className="font-bold text-xs text-slate-900 truncate">
                          {buddy?.full_name}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {buddy?.profile?.profession || 'Commuter'}
                      </p>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs space-y-2">
                <Users className="w-8 h-8 mx-auto text-slate-300" />
                <p>No active chats yet. Accept connections to unlock chat.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Main Pane: Active Chat */}
        <div className="flex-1 flex flex-col h-full bg-white">
          {selectedConnection && partner ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 text-white font-extrabold flex items-center justify-center">
                    {partner.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      {partner.full_name}
                      {partner.profile?.company && (
                        <span className="text-[10px] text-slate-500 font-normal">
                          &bull; {partner.profile.company}
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {partner.profile?.profession || 'Daily Commuter'}
                      {selectedConnection.overlap_percentage && (
                        <span className="text-emerald-700 font-bold ml-1.5">
                          ({selectedConnection.overlap_percentage}% route overlap)
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 bg-slate-50/50">
                {/* Intro welcome note */}
                <div className="text-center my-2">
                  <span className="text-[11px] font-medium text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                    🔒 Connected. End-to-end coordinated for Delhi NCR commute.
                  </span>
                </div>

                {messages.map((msg) => {
                  const isMe = msg.sender_id === user?.id;
                  const time = new Date(msg.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-md px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                          isMe
                            ? 'bg-brand-600 text-white rounded-br-sm'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">{time}</span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex gap-2">
                <input
                  type="text"
                  value={inputContent}
                  onChange={(e) => setInputContent(e.target.value)}
                  placeholder="Type message to coordinate pickup spot or timing..."
                  className="flex-1 text-sm px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputContent.trim() || sending}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-brand-500/20"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8 text-slate-400 space-y-2">
              <div>
                <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700">Select a conversation</h3>
                <p className="text-xs text-slate-500">Pick an accepted buddy from the list to start coordinating.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
