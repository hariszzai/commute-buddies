import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { commuteApi } from '../services/api';
import { CommuteRoute } from '../types';
import { LocationPickerMap } from '../components/map/LocationPickerMap';
import { RouteMap } from '../components/map/RouteMap';
import {
  MapPin,
  Clock,
  Car,
  Calendar,
  Save,
  Check,
  AlertCircle,
  Sparkles,
  Compass,
  Trash2,
} from 'lucide-react';

const NCR_LANDMARKS = [
  { name: 'DLF Cyber City, Building 10, Gurgaon', lat: 28.4950, lng: 77.0895, type: 'office' },
  { name: 'Cyber Hub, DLF Phase 2, Gurgaon', lat: 28.4980, lng: 77.0920, type: 'office' },
  { name: 'One Horizon Center, Golf Course Rd, Gurgaon', lat: 28.4720, lng: 77.0980, type: 'office' },
  { name: 'Stellar IT Park, Sector 62, Noida', lat: 28.6280, lng: 77.3660, type: 'office' },
  { name: 'Habitat Centre, Indirapuram, Ghaziabad', lat: 28.6385, lng: 77.3695, type: 'residential' },
  { name: 'Sector 4, Vaishali, Ghaziabad', lat: 28.6480, lng: 77.3410, type: 'residential' },
  { name: 'South Extension Part 2, New Delhi', lat: 28.5680, lng: 77.2210, type: 'residential' },
  { name: 'Dwarka Sector 21 Metro Station, New Delhi', lat: 28.5520, lng: 77.0580, type: 'residential' },
  { name: 'Connaught Place, Central Delhi', lat: 28.6315, lng: 77.2167, type: 'office' },
];

export const CommuteSetupPage: React.FC = () => {
  const navigate = useNavigate();

  const [commutes, setCommutes] = useState<CommuteRoute[]>([]);
  const [selectedCommuteId, setSelectedCommuteId] = useState<number | null>(null);

  // Form State
  const [title, setTitle] = useState('Morning Commute to Cyber City');
  const [commuteType, setCommuteType] = useState<'morning' | 'evening' | 'flexible'>('morning');
  const [originName, setOriginName] = useState('Habitat Centre, Indirapuram, Ghaziabad');
  const [originLat, setOriginLat] = useState(28.6385);
  const [originLng, setOriginLng] = useState(77.3695);

  const [destinationName, setDestinationName] = useState('DLF Cyber City, Building 10, Gurgaon');
  const [destLat, setDestLat] = useState(28.4950);
  const [destLng, setDestLng] = useState(77.0895);

  const [departureTime, setDepartureTime] = useState('08:30');
  const [timeTolerance, setTimeTolerance] = useState(25);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 2, 3, 4, 5]);
  const [transportMode, setTransportMode] = useState<'car' | 'metro' | 'cab' | 'any'>('car');
  const [carpoolRole, setCarpoolRole] = useState<'driver' | 'passenger' | 'both' | 'companion'>('driver');

  const [pickingMode, setPickingMode] = useState<'origin' | 'destination'>('origin');
  const [previewGeometry, setPreviewGeometry] = useState<[number, number][]>([]);
  const [distanceKm, setDistanceKm] = useState<number>(0);
  const [durationMins, setDurationMins] = useState<number>(0);

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadCommutes = async () => {
    try {
      const res = await commuteApi.getMyCommutes();
      setCommutes(res.data);
      if (res.data.length > 0 && selectedCommuteId === null) {
        populateForm(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to load commutes:', err);
    }
  };

  useEffect(() => {
    loadCommutes();
  }, []);

  const populateForm = (commute: CommuteRoute) => {
    setSelectedCommuteId(commute.id);
    setTitle(commute.title);
    setCommuteType(commute.commute_type);
    setOriginName(commute.origin_name);
    setOriginLat(commute.origin_lat);
    setOriginLng(commute.origin_lng);
    setDestinationName(commute.destination_name);
    setDestLat(commute.destination_lat);
    setDestLng(commute.destination_lng);
    setDepartureTime(commute.departure_time);
    setTimeTolerance(commute.time_tolerance_minutes);
    setDaysOfWeek(commute.days_of_week);
    setTransportMode(commute.transport_mode);
    setCarpoolRole(commute.carpool_role);
    setPreviewGeometry(commute.route_geometry || []);
    setDistanceKm(commute.distance_km);
    setDurationMins(commute.estimated_duration_mins);
  };

  const handleResetForNew = () => {
    setSelectedCommuteId(null);
    setTitle('New Commute Route');
    setOriginName('Sector 4, Vaishali, Ghaziabad');
    setOriginLat(28.6480);
    setOriginLng(77.3410);
    setDestinationName('DLF Cyber City, Building 10, Gurgaon');
    setDestLat(28.4950);
    setDestLng(77.0895);
    setDepartureTime('08:35');
    setPreviewGeometry([]);
    setDistanceKm(0);
  };

  const toggleDay = (day: number) => {
    if (daysOfWeek.includes(day)) {
      if (daysOfWeek.length > 1) {
        setDaysOfWeek(daysOfWeek.filter((d) => d !== day));
      }
    } else {
      setDaysOfWeek([...daysOfWeek, day].sort());
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);

    const payload = {
      title,
      commute_type: commuteType,
      origin_name: originName,
      origin_lat: originLat,
      origin_lng: originLng,
      destination_name: destinationName,
      destination_lat: destLat,
      destination_lng: destLng,
      departure_time: departureTime,
      time_tolerance_minutes: timeTolerance,
      days_of_week: daysOfWeek,
      transport_mode: transportMode,
      carpool_role: carpoolRole,
    };

    try {
      if (selectedCommuteId) {
        const res = await commuteApi.updateCommute(selectedCommuteId, payload);
        populateForm(res.data);
        setStatusMessage({ type: 'success', text: 'Commute route updated successfully!' });
      } else {
        const res = await commuteApi.createCommute(payload);
        populateForm(res.data);
        setStatusMessage({ type: 'success', text: 'New commute route created and highway corridor calculated!' });
      }
      await loadCommutes();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to save commute route.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this commute route?')) {
      try {
        await commuteApi.deleteCommute(id);
        await loadCommutes();
        handleResetForNew();
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Compass className="w-7 h-7 text-brand-600" />
            Commute Route Setup
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Define your daily highway corridor to discover compatible commuters along your path
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetForNew}
            className="px-4 py-2 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-xl transition-colors"
          >
            + Add Another Route
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <Check className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Routes List Pill Tabs if multiple */}
      {commutes.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {commutes.map((c) => (
            <button
              key={c.id}
              onClick={() => populateForm(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-2 whitespace-nowrap ${
                selectedCommuteId === c.id
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{c.title}</span>
              <span className="text-[10px] opacity-80">({c.departure_time})</span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form: Details & Inputs */}
        <div className="lg:col-span-6 space-y-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          {/* Title & Commute Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Route Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Morning Highway Commute"
                className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Commute Type
              </label>
              <select
                value={commuteType}
                onChange={(e: any) => setCommuteType(e.target.value)}
                className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="morning">Morning (Home &rarr; Work)</option>
                <option value="evening">Evening (Work &rarr; Home)</option>
                <option value="flexible">Flexible / Any</option>
              </select>
            </div>
          </div>

          {/* Origin Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Origin (Start Location)
              </label>
              <button
                type="button"
                onClick={() => setPickingMode('origin')}
                className={`text-xs font-bold px-2 py-0.5 rounded ${
                  pickingMode === 'origin'
                    ? 'bg-green-100 text-green-800 ring-1 ring-green-400'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                📌 Pick on Map
              </button>
            </div>
            <input
              type="text"
              required
              value={originName}
              onChange={(e) => setOriginName(e.target.value)}
              placeholder="e.g. Habitat Centre, Indirapuram, Ghaziabad"
              className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
            />
            <span className="text-[11px] text-slate-400 font-mono block">
              Coords: {originLat.toFixed(4)}, {originLng.toFixed(4)}
            </span>
          </div>

          {/* Destination Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Destination (Work Location)
              </label>
              <button
                type="button"
                onClick={() => setPickingMode('destination')}
                className={`text-xs font-bold px-2 py-0.5 rounded ${
                  pickingMode === 'destination'
                    ? 'bg-red-100 text-red-800 ring-1 ring-red-400'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                📌 Pick on Map
              </button>
            </div>
            <input
              type="text"
              required
              value={destinationName}
              onChange={(e) => setDestinationName(e.target.value)}
              placeholder="e.g. DLF Cyber City, Building 10, Gurgaon"
              className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
            />
            <span className="text-[11px] text-slate-400 font-mono block">
              Coords: {destLat.toFixed(4)}, {destLng.toFixed(4)}
            </span>
          </div>

          {/* NCR Landmark Quick Select Presets */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Popular NCR Landmarks (Click to set as {pickingMode.toUpperCase()}):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {NCR_LANDMARKS.map((lm, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (pickingMode === 'origin') {
                      setOriginName(lm.name);
                      setOriginLat(lm.lat);
                      setOriginLng(lm.lng);
                    } else {
                      setDestinationName(lm.name);
                      setDestLat(lm.lat);
                      setDestLng(lm.lng);
                    }
                  }}
                  className="px-2 py-1 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-slate-700 truncate max-w-[200px]"
                >
                  {lm.name.split(',')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Departure Time & Tolerance */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Departure Time
              </label>
              <input
                type="time"
                required
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Flexibility Window
              </label>
              <select
                value={timeTolerance}
                onChange={(e) => setTimeTolerance(Number(e.target.value))}
                className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value={15}>&plusmn; 15 mins</option>
                <option value={20}>&plusmn; 20 mins</option>
                <option value={30}>&plusmn; 30 mins (Recommended)</option>
                <option value={45}>&plusmn; 45 mins</option>
              </select>
            </div>
          </div>

          {/* Days of Week */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Commute Days
            </label>
            <div className="flex gap-1.5">
              {dayNames.map((d, index) => {
                const dayNum = index + 1;
                const isSelected = daysOfWeek.includes(dayNum);
                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => toggleDay(dayNum)}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transport Mode & Role */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Transport Mode
              </label>
              <select
                value={transportMode}
                onChange={(e: any) => setTransportMode(e.target.value)}
                className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="car">Personal Car</option>
                <option value="metro">Delhi Metro</option>
                <option value="cab">Shared Cab / Uber / Ola</option>
                <option value="any">Any / Flexible</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Carpool Role
              </label>
              <select
                value={carpoolRole}
                onChange={(e: any) => setCarpoolRole(e.target.value)}
                className="w-full text-sm p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              >
                <option value="driver">Driver (I offer empty seats)</option>
                <option value="passenger">Passenger (Seeking ride)</option>
                <option value="both">Both (Can alternate driving)</option>
                <option value="companion">Travel Companion (Metro/Cab)</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-200">
            {selectedCommuteId ? (
              <button
                type="button"
                onClick={() => handleDelete(selectedCommuteId)}
                className="p-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                title="Delete Route"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            ) : (
              <div></div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 shadow-md shadow-brand-500/20 flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              {loading ? 'Routing & Saving...' : 'Save & Calculate Corridor'}
            </button>
          </div>
        </div>

        {/* Right Column: Interactive Map & Live Stats */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-600" />
                Interactive NCR Map Picker
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                Active: <strong className={pickingMode === 'origin' ? 'text-green-700' : 'text-red-700'}>{pickingMode.toUpperCase()}</strong>
              </span>
            </div>

            <LocationPickerMap
              originLat={originLat}
              originLng={originLng}
              originName={originName}
              destLat={destLat}
              destLng={destLng}
              destName={destinationName}
              onOriginChange={(lat, lng, name) => {
                setOriginLat(lat);
                setOriginLng(lng);
                if (name) setOriginName(name);
              }}
              onDestChange={(lat, lng, name) => {
                setDestLat(lat);
                setDestLng(lng);
                if (name) setDestinationName(name);
              }}
              pickingMode={pickingMode}
              onPickingModeChange={(mode) => setPickingMode(mode)}
              height="420px"
            />

            {/* Calculated Distance & Duration */}
            {distanceKm > 0 && (
              <div className="p-3 bg-brand-50 rounded-xl border border-brand-200 text-xs flex items-center justify-between">
                <div>
                  <span className="text-brand-900 font-bold block">Estimated Road Route:</span>
                  <span className="text-brand-700">Calculated via NCR Expressway Network</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-brand-900">{distanceKm} km</span>
                  <span className="text-[11px] text-brand-700 block">~{durationMins} mins</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
