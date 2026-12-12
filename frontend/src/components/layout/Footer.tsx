import React from 'react';
import { Car, Heart, Shield, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center">
                <Car className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg text-white">Commute Buddies</span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm mb-4 leading-relaxed">
              Connecting daily commuters across Delhi NCR based on actual highway corridor overlap,
              departure schedules, and shared professional interests.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-brand-400" /> Verified Professionals
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-400" /> Route-Corridor Matching
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-slate-300 mb-3">
              NCR Corridors
            </h4>
            <ul className="space-y-2 text-sm">
              <li>Indirapuram &rarr; Cyber City Gurgaon</li>
              <li>Vaishali &rarr; Cyber Hub</li>
              <li>Noida Sec 62 &rarr; Golf Course Road</li>
              <li>South Delhi &rarr; DLF Cyber City</li>
              <li>Dwarka &rarr; Udyog Vihar</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-slate-300 mb-3">
              Safety & Trust
            </h4>
            <ul className="space-y-2 text-sm">
              <li>Corporate Email Verification</li>
              <li>Women-Only Commute Mode</li>
              <li>In-App Connection Requests</li>
              <li>No Contact Number Sharing Required</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Commute Buddies Inc. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Engineered with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for Delhi NCR professionals.
          </p>
        </div>
      </div>
    </footer>
  );
};
