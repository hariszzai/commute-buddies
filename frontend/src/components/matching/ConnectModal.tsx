import React, { useState } from 'react';
import { Match } from '../../types';
import { X, Send, Sparkles } from 'lucide-react';

interface ConnectModalProps {
  match: Match | null;
  onClose: () => void;
  onSend: (receiverId: number, introNote: string, overlapPct: number, matchScore: number) => Promise<void>;
}

export const ConnectModal: React.FC<ConnectModalProps> = ({ match, onClose, onSend }) => {
  if (!match) return null;

  const defaultNote = `Hey ${match.user.full_name}! Our commute routes have ${match.route_overlap_percentage}% overlap along the corridor. Would love to connect and coordinate traveling together!`;
  const [note, setNote] = useState(defaultNote);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSend(
        match.user.id,
        note,
        match.route_overlap_percentage,
        match.overall_score
      );
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Connect with {match.user.full_name}</h3>
              <p className="text-xs text-slate-500 font-medium">
                {match.route_overlap_percentage}% route overlap &bull; {match.overall_score}% compatibility
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Introductory Message
            </label>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full text-sm p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none text-slate-800"
              placeholder="Introduce yourself, your commute schedule, or carpool preference..."
            />
          </div>

          <div className="bg-brand-50 p-3 rounded-xl border border-brand-200 text-xs text-brand-800 space-y-1">
            <p className="font-bold">✨ Tip for high acceptance rate:</p>
            <p>Mention your departure time flexibility and preferred meetup landmark near the corridor.</p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl flex items-center gap-1.5 shadow-md shadow-brand-500/20"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Sending...' : 'Send Connection Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
