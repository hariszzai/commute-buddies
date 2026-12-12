import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../services/api';
import { Profile } from '../types';
import {
  User,
  Briefcase,
  Building,
  Heart,
  Music,
  MessageCircle,
  Shield,
  Save,
  Check,
  AlertCircle,
  Car,
} from 'lucide-react';

const COMMON_INTERESTS = [
  'Tech',
  'Startups',
  'Podcasts',
  'Fintech',
  'Cricket',
  'Design',
  'AI',
  'Fitness',
  'Books',
  'Music',
  'Coffee',
  'Formula 1',
  'Photography',
  'Hiking',
  'Investing',
];

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();

  const [profession, setProfession] = useState('');
  const [company, setCompany] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [shortBio, setShortBio] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [preferredModes, setPreferredModes] = useState<string[]>(['carpool', 'metro']);
  const [carpoolRole, setCarpoolRole] = useState<'driver' | 'passenger' | 'both' | 'companion'>('both');
  const [musicPref, setMusicPref] = useState<'love_music' | 'podcasts' | 'quiet' | 'flexible'>('flexible');
  const [chatPref, setChatPref] = useState<'talkative' | 'moderate' | 'quiet'>('moderate');
  const [smokingAllowed, setSmokingAllowed] = useState(false);
  const [gender, setGender] = useState('');
  const [womenOnlyPref, setWomenOnlyPref] = useState(false);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user?.profile) {
      const p = user.profile;
      setProfession(p.profession || '');
      setCompany(p.company || '');
      setAgeRange(p.age_range || '');
      setShortBio(p.short_bio || '');
      setInterests(p.interests || []);
      setPreferredModes(p.preferred_modes || ['carpool', 'metro']);
      setCarpoolRole(p.carpool_role || 'both');
      setMusicPref(p.music_preference || 'flexible');
      setChatPref(p.chat_preference || 'moderate');
      setSmokingAllowed(p.smoking_allowed || false);
      setGender(p.gender || '');
      setWomenOnlyPref(p.women_only_preference || false);
    }
  }, [user]);

  const toggleInterest = (tag: string) => {
    if (interests.includes(tag)) {
      setInterests(interests.filter((t) => t !== tag));
    } else {
      setInterests([...interests, tag]);
    }
  };

  const toggleMode = (mode: string) => {
    if (preferredModes.includes(mode)) {
      if (preferredModes.length > 1) {
        setPreferredModes(preferredModes.filter((m) => m !== mode));
      }
    } else {
      setPreferredModes([...preferredModes, mode]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const payload: Partial<Profile> = {
      profession,
      company,
      age_range: ageRange,
      short_bio: shortBio,
      interests,
      preferred_modes: preferredModes,
      carpool_role: carpoolRole,
      music_preference: musicPref,
      chat_preference: chatPref,
      smoking_allowed: smokingAllowed,
      gender,
      women_only_preference: womenOnlyPref,
    };

    try {
      const res = await profileApi.updateProfile(payload);
      updateUser(res.data);
      setStatusMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <User className="w-7 h-7 text-brand-600" />
          Commuter Profile & Preferences
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Customize your professional bio, shared interests, and carpooling preferences
        </p>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <Check className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Module B Profile Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
            Professional Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                disabled
                value={user?.full_name || ''}
                className="w-full text-sm p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full text-sm p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Profession / Designation
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder="e.g. Lead Software Engineer"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Company / Workplace
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Fintech Labs"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Age Range (Optional)
              </label>
              <select
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="">Select age range</option>
                <option value="20-25">20-25 years</option>
                <option value="26-30">26-30 years</option>
                <option value="31-38">31-38 years</option>
                <option value="39-45">39-45 years</option>
                <option value="45+">45+ years</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Short Commuter Bio
            </label>
            <textarea
              rows={3}
              value={shortBio}
              onChange={(e) => setShortBio(e.target.value)}
              placeholder="Tell fellow commuters about your daily schedule, conversation style, or carpool expectations..."
              className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-slate-800"
            />
          </div>

          {/* Interests Tags */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Interests & Topics (Select all that apply)
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_INTERESTS.map((tag) => {
                const selected = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      selected
                        ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Commute Preferences Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
            Commute & Carpooling Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Preferred Travel Modes
              </label>
              <div className="flex gap-2">
                {[
                  { id: 'carpool', label: '🚗 Carpool' },
                  { id: 'metro', label: '🚇 Metro' },
                  { id: 'cab', label: '🚕 Shared Cab' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMode(m.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      preferredModes.includes(m.id)
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Carpool Role
              </label>
              <select
                value={carpoolRole}
                onChange={(e: any) => setCarpoolRole(e.target.value)}
                className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="driver">Driver (Offer empty seats)</option>
                <option value="passenger">Passenger (Seeking ride)</option>
                <option value="both">Both (Can alternate driving)</option>
                <option value="companion">Travel Companion (Public transit)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Audio / Music Style
              </label>
              <select
                value={musicPref}
                onChange={(e: any) => setMusicPref(e.target.value)}
                className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="flexible">Flexible / Any</option>
                <option value="love_music">Love Music (Radio/Playlists)</option>
                <option value="podcasts">Podcasts & News</option>
                <option value="quiet">Quiet / Silence</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Conversation Style
              </label>
              <select
                value={chatPref}
                onChange={(e: any) => setChatPref(e.target.value)}
                className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="moderate">Moderate / Friendly</option>
                <option value="talkative">Very Talkative / Networking</option>
                <option value="quiet">Quiet Commute</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full p-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="non_binary">Non-binary</option>
              </select>
            </div>
          </div>

          {/* Safety & Preferences Toggles */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={womenOnlyPref}
                onChange={(e) => setWomenOnlyPref(e.target.checked)}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Women-Only Commute Mode
                </span>
                <span className="text-[11px] text-slate-500">
                  Only show and match with verified female commuters along your route.
                </span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={smokingAllowed}
                onChange={(e) => setSmokingAllowed(e.target.checked)}
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Smoking Allowed in Car
                </span>
                <span className="text-[11px] text-slate-500">
                  Leave unchecked for non-smoking vehicles.
                </span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-xl font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 shadow-md shadow-brand-500/20 flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Profile...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
