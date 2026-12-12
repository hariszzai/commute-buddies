import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Lock, Mail, ArrowRight, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { GmailAuthModal, GoogleLogo } from '../components/auth/GmailAuthModal';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to log in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl border border-slate-200 shadow-xl">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center mx-auto shadow-md shadow-brand-500/20 mb-3">
            <Car className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Log in to Commute Buddies
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Connect with professionals along your daily NCR commute route
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Continue with Google Button */}
        <div>
          <button
            type="button"
            onClick={() => setIsGmailModalOpen(true)}
            className="w-full py-2.5 px-4 text-xs sm:text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 border-2 border-slate-200 rounded-xl shadow-sm flex items-center justify-center gap-2.5 transition-all"
          >
            <GoogleLogo className="w-4 h-4" />
            <span>Continue with Google / Gmail</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 ml-auto" />
          </button>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-[11px] font-bold text-slate-400">
                Or with Email & Password
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 transition-all mt-2"
          >
            {loading ? 'Logging in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Logins Pill Box */}
        <div className="border-t border-slate-200 pt-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Instant Demo Commuter Accounts:</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('aarav@example.com')}
              className="p-2 text-left rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
            >
              <span className="block text-[11px] font-bold text-emerald-900 truncate">Aarav</span>
              <span className="text-[10px] text-emerald-700">Driver</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('priya@example.com')}
              className="p-2 text-left rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
            >
              <span className="block text-[11px] font-bold text-blue-900 truncate">Priya</span>
              <span className="text-[10px] text-blue-700">Passenger</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('rohan@example.com')}
              className="p-2 text-left rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-colors"
            >
              <span className="block text-[11px] font-bold text-purple-900 truncate">Rohan</span>
              <span className="text-[10px] text-purple-700">Both</span>
            </button>
          </div>
        </div>

        <div className="text-center pt-2">
          <p className="text-xs text-slate-600">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>
        </div>

        <GmailAuthModal
          isOpen={isGmailModalOpen}
          onClose={() => setIsGmailModalOpen(false)}
          onSuccess={() => {
            setIsGmailModalOpen(false);
            navigate('/dashboard');
          }}
          mode="login"
        />
      </div>
    </div>
  );
};
