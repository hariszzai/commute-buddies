import React from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  Users,
  Compass,
  MapPin,
  Clock,
  Shield,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Coffee,
  Leaf,
} from 'lucide-react';
import { RouteMap } from '../components/map/RouteMap';

export const LandingPage: React.FC = () => {
  // Realistic sample route from Indirapuram to DLF Cyber City
  const sampleOrigin = {
    lat: 28.6385,
    lng: 77.3695,
    name: 'Habitat Centre, Indirapuram, Ghaziabad',
  };
  const sampleDest = {
    lat: 28.4950,
    lng: 77.0895,
    name: 'DLF Cyber City, Building 10, Gurgaon',
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/60 via-white to-slate-50 pt-16 pb-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Hero Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-100 text-brand-800 text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                Delhi NCR's 1st Route-Based Commute Companion Platform
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
                Never Commute Alone Between{' '}
                <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">
                  Noida, Gurgaon & Delhi
                </span>
              </h1>

              <p className="text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Thousands of professionals travel alone along identical highway corridors every morning.
                Commute Buddies matches you by <strong>actual road corridor overlap</strong>, <strong>timing</strong>, and <strong>mutual compatibility</strong> — regardless of your company.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                >
                  Find My Commute Buddies
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/login"
                  className="w-full sm:w-auto px-7 py-3.5 text-base font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-all"
                >
                  Explore Demo Buddies
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 max-w-lg mx-auto lg:mx-0">
                <div className="text-left">
                  <div className="text-xl font-extrabold text-slate-900">70-90%</div>
                  <div className="text-xs text-slate-500">Shared Corridor Overlap</div>
                </div>
                <div className="text-left">
                  <div className="text-xl font-extrabold text-brand-600">&#8377;4,000+</div>
                  <div className="text-xs text-slate-500">Monthly Fuel Saved</div>
                </div>
                <div className="text-left">
                  <div className="text-xl font-extrabold text-slate-900">100%</div>
                  <div className="text-xs text-slate-500">Verified Profiles</div>
                </div>
              </div>
            </div>

            {/* Right Column: Live Corridor Visualizer Card */}
            <div className="lg:col-span-5">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xl relative">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 block">
                      Live Corridor Engine
                    </span>
                    <h4 className="text-sm font-bold text-slate-800">
                      NH-24 &rarr; Ring Road &rarr; NH-48 Corridor
                    </h4>
                  </div>
                  <span className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    84% Overlap
                  </span>
                </div>

                <RouteMap
                  origin={sampleOrigin}
                  destination={sampleDest}
                  height="340px"
                  zoom={10}
                />

                <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Aarav (Indirapuram &rarr; Cyber City):</span>
                    <strong className="text-slate-800">08:30 AM (Driver)</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Priya (Vaishali &rarr; Cyber Hub):</span>
                    <strong className="text-slate-800">08:35 AM (Passenger)</strong>
                  </div>
                  <p className="text-[11px] text-emerald-700 font-semibold pt-1 border-t border-slate-200">
                    🎯 Compatible: Shared transit corridor along Outer Ring Road & NH-48.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Core Problem & Solution */}
      <section id="how-it-works" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-brand-600 mb-2">
              The Product Philosophy
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Why Traditional Matching Fails & How We Fixed It
            </h3>
            <p className="text-base text-slate-600 mt-4 leading-relaxed">
              Matching people because they live in the same neighborhood or work in the same tech park
              ignores how Delhi NCR actually commutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Compass className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">
                1. Road Corridor Overlap
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Our engine projects both commuting trajectories and measures the exact shared kilometer
                stretch along expressways and arterial routes like NH-48, DND Flyway, and Ring Road.
              </p>
            </div>

            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Clock className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">
                2. Precise Departure Timing
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Leaving at 8:15 AM vs 9:30 AM are completely different commutes. We match commuters
                within strict 15–30 minute tolerance windows that match real morning schedules.
              </p>
            </div>

            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">
                3. Role Synergy & Culture
              </h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Connect Drivers with Passengers looking for carpooling, or Metro commuters traveling together.
                Match based on conversation preference, podcasts, and industry interests.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Corridors */}
      <section id="routes" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-brand-600 mb-2">
              High Traffic Hubs
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900">
              Active Commuter Corridors in Delhi NCR
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Indirapuram &rarr; Cyber City',
                via: 'via NH-24 & Outer Ring Road',
                overlap: '85% Overlap',
                time: '08:15 - 08:45 AM',
                tag: 'High Demand',
              },
              {
                title: 'Noida Sec 62 &rarr; Golf Course Rd',
                via: 'via DND Flyway & Faridabad Rd',
                overlap: '76% Overlap',
                time: '08:30 - 09:00 AM',
                tag: 'Active',
              },
              {
                title: 'South Delhi &rarr; Cyber Hub',
                via: 'via Rao Tula Ram & NH-48',
                overlap: '92% Overlap',
                time: '08:40 - 09:10 AM',
                tag: 'Popular',
              },
              {
                title: 'Dwarka &rarr; Udyog Vihar',
                via: 'via Dwarka Expressway / Old Delhi Rd',
                overlap: '78% Overlap',
                time: '08:45 - 09:15 AM',
                tag: 'Growing',
              },
            ].map((route, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-brand-50 text-brand-700">
                    {route.tag}
                  </span>
                  <span className="text-xs font-extrabold text-emerald-600">{route.overlap}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">{route.title}</h4>
                <p className="text-xs text-slate-500 mb-3">{route.via}</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{route.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-20 bg-gradient-to-br from-brand-900 via-slate-900 to-slate-950 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold">
            <Leaf className="w-3.5 h-3.5" /> Greener, smarter and social commute
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            Ready to Transform Your Daily NCR Commute?
          </h2>
          <p className="text-base text-slate-300 max-w-xl mx-auto">
            Create your profile in 60 seconds, enter your commute, and discover fellow professionals traveling your exact corridor tomorrow morning.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-slate-900 bg-brand-400 hover:bg-brand-300 rounded-xl shadow-lg transition-transform hover:scale-105"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-7 py-3.5 text-base font-semibold text-white hover:text-slate-200 border border-slate-700 rounded-xl"
            >
              Log In to My Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
