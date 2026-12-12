import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents, useMap } from 'react-leaflet';
import { originIcon, destinationIcon, currentLocationIcon } from './mapIcons';
import { Search, Loader2, MapPin, Navigation, X, Crosshair, CheckCircle2 } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface LocationPickerProps {
  originLat: number;
  originLng: number;
  originName: string;
  destLat: number;
  destLng: number;
  destName: string;
  onOriginChange: (lat: number, lng: number, name: string) => void;
  onDestChange: (lat: number, lng: number, name: string) => void;
  pickingMode?: 'origin' | 'destination';
  onPickingModeChange?: (mode: 'origin' | 'destination') => void;
  height?: string;
}

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type: string;
  importance: number;
}

// ─── Nominatim Geocoding Helpers ─────────────────────────────────────────────

const NOMINATIM = 'https://nominatim.openstreetmap.org';

async function forwardGeocode(query: string): Promise<NominatimResult[]> {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: '6',
    countrycodes: 'in',
    viewbox: '76.8,28.3,77.6,28.9', // Delhi NCR bounding box
    bounded: '0',
    addressdetails: '1',
  });
  const res = await fetch(`${NOMINATIM}/search?${params}`, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'CommuteBuddies/1.0' },
  });
  if (!res.ok) throw new Error('Geocode failed');
  return res.json();
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lon: lng.toString(),
    format: 'json',
    zoom: '16',
    addressdetails: '1',
  });
  const res = await fetch(`${NOMINATIM}/reverse?${params}`, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'CommuteBuddies/1.0' },
  });
  if (!res.ok) return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  const data = await res.json();
  const name: string = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  return name.length > 80 ? name.slice(0, 77) + '...' : name;
}

// ─── Map sub-components ───────────────────────────────────────────────────────

/** Fly the map to a new centre smoothly */
const FlyToLocation: React.FC<{ lat: number; lng: number; trigger: number }> = ({ lat, lng, trigger }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lng && map.flyTo) {
      map.flyTo([lat, lng], 14, { duration: 1 });
    }
  }, [trigger, lat, lng, map]);
  return null;
};

/** Capture map clicks */
const MapClickHandler: React.FC<{
  pickingMode: 'origin' | 'destination';
  onOriginChange: (lat: number, lng: number, name: string) => void;
  onDestChange: (lat: number, lng: number, name: string) => void;
  setReverseLoading: (v: boolean) => void;
}> = ({ pickingMode, onOriginChange, onDestChange, setReverseLoading }) => {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setReverseLoading(true);
      reverseGeocode(lat, lng)
        .then((name) => {
          if (pickingMode === 'origin') onOriginChange(lat, lng, name);
          else onDestChange(lat, lng, name);
        })
        .finally(() => setReverseLoading(false));
    },
  });
  return null;
};

// ─── Address Search Box with Real-Time Geocoding & GPS ───────────────────────

const AddressSearchBox: React.FC<{
  label: string;
  color: 'green' | 'red';
  value: string;
  onSelect: (lat: number, lng: number, name: string) => void;
  onFocus: () => void;
  active: boolean;
  onUseGps: () => void;
  gpsLoading: boolean;
}> = ({ label, color, value, onSelect, onFocus, active, onUseGps, gpsLoading }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleInput = (val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const hits = await forwardGeocode(val + ' Delhi NCR India');
        setResults(hits);
        setOpen(hits.length > 0);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);
  };

  const colorRing =
    color === 'green'
      ? 'ring-green-400 border-green-400 bg-green-50/50'
      : 'ring-red-400 border-red-400 bg-red-50/50';
  const colorLabel =
    color === 'green' ? 'text-green-800 bg-green-100' : 'text-red-800 bg-red-100';
  const icon = color === 'green' ? '🟢' : '🔴';

  return (
    <div ref={boxRef} className="relative">
      {/* Top Header Bar for each input */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span
            className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${colorLabel}`}
          >
            {icon} {label}
          </span>
          {active && (
            <span className="text-[10px] text-slate-500 font-medium">
              (Active on map)
            </span>
          )}
        </div>

        {/* Real-Time GPS / Locate Me button for this field */}
        <button
          type="button"
          onClick={onUseGps}
          disabled={gpsLoading}
          className="flex items-center gap-1 text-[11px] font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 px-2 py-0.5 rounded-lg transition-colors disabled:opacity-50"
          title="Detect live GPS location for this point"
        >
          {gpsLoading ? (
            <Loader2 className="w-3 h-3 animate-spin text-brand-600" />
          ) : (
            <Crosshair className="w-3 h-3 text-brand-600" />
          )}
          <span>{gpsLoading ? 'Detecting GPS…' : 'Live GPS'}</span>
        </button>
      </div>

      {/* Current Address Readout Pill */}
      {value && (
        <div className="text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 mb-1.5 flex items-center gap-1.5 truncate">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">{value}</span>
        </div>
      )}

      {/* Search Typeahead Box */}
      <div
        className={`flex items-center gap-2 border rounded-xl px-3 py-2 transition-all ${
          active ? colorRing + ' ring-2 shadow-sm' : 'border-slate-300 bg-white'
        }`}
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin shrink-0" />
        ) : (
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        )}
        <input
          type="text"
          value={query}
          onFocus={onFocus}
          onChange={(e) => handleInput(e.target.value)}
          placeholder={`Type address, landmark or metro in NCR…`}
          className="flex-1 text-xs bg-transparent outline-none text-slate-800 placeholder:text-slate-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              setOpen(false);
            }}
          >
            <X className="w-3 h-3 text-slate-400 hover:text-slate-700" />
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {open && results.length > 0 && (
        <div className="absolute z-[2000] left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto">
          {results.map((r) => (
            <button
              key={r.place_id}
              type="button"
              className="w-full text-left px-3 py-2.5 text-xs hover:bg-brand-50 border-b border-slate-100 last:border-b-0 transition-colors"
              onClick={() => {
                const lat = parseFloat(r.lat);
                const lng = parseFloat(r.lon);
                const name =
                  r.display_name.length > 80
                    ? r.display_name.slice(0, 77) + '...'
                    : r.display_name;
                onSelect(lat, lng, name);
                setQuery('');
                setResults([]);
                setOpen(false);
              }}
            >
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-brand-600 shrink-0" />
                <span className="text-slate-800 leading-snug">{r.display_name}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export const LocationPickerMap: React.FC<LocationPickerProps> = ({
  originLat,
  originLng,
  originName,
  destLat,
  destLng,
  destName,
  onOriginChange,
  onDestChange,
  pickingMode: pickingModeProp,
  onPickingModeChange,
  height = '420px',
}) => {
  const [internalMode, setInternalMode] = useState<'origin' | 'destination'>('origin');
  const pickingMode = pickingModeProp ?? internalMode;
  const setPickingMode = (m: 'origin' | 'destination') => {
    setInternalMode(m);
    onPickingModeChange?.(m);
  };

  const [reverseLoading, setReverseLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Live real-time user GPS position
  const [userLivePos, setUserLivePos] = useState<[number, number] | null>(null);
  const [flyTrigger, setFlyTrigger] = useState(0);
  const [flyTarget, setFlyTarget] = useState<[number, number]>([
    originLat || 28.55,
    originLng || 77.2,
  ]);

  const flyTo = useCallback((lat: number, lng: number) => {
    setFlyTarget([lat, lng]);
    setFlyTrigger((t) => t + 1);
  }, []);

  const handleOriginSelect = (lat: number, lng: number, name: string) => {
    onOriginChange(lat, lng, name);
    flyTo(lat, lng);
  };

  const handleDestSelect = (lat: number, lng: number, name: string) => {
    onDestChange(lat, lng, name);
    flyTo(lat, lng);
  };

  // Real-Time GPS Detection function
  const handleDetectLiveLocation = (target: 'origin' | 'destination') => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser or device.');
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLivePos([lat, lng]);

        try {
          const addressName = await reverseGeocode(lat, lng);
          if (target === 'origin') {
            handleOriginSelect(lat, lng, addressName);
          } else {
            handleDestSelect(lat, lng, addressName);
          }
        } catch {
          const fallback = `Live Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
          if (target === 'origin') {
            handleOriginSelect(lat, lng, fallback);
          } else {
            handleDestSelect(lat, lng, fallback);
          }
        } finally {
          setGpsLoading(false);
        }
      },
      (error) => {
        setGpsLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('Location permission denied. Please allow location access in your browser.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGpsError('Real-time location information is currently unavailable.');
        } else {
          setGpsError('Could not retrieve GPS location within timeout.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      }
    );
  };

  // Build route polyline between pins when both are set
  const routeLine: [number, number][] =
    originLat && originLng && destLat && destLng
      ? [
          [originLat, originLng],
          [destLat, destLng],
        ]
      : [];

  return (
    <div className="space-y-4">
      {/* Real-Time Address Search & Live GPS Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <AddressSearchBox
          label="Origin (Start / Home)"
          color="green"
          value={originName}
          active={pickingMode === 'origin'}
          onFocus={() => setPickingMode('origin')}
          onSelect={handleOriginSelect}
          onUseGps={() => handleDetectLiveLocation('origin')}
          gpsLoading={gpsLoading && pickingMode === 'origin'}
        />

        <AddressSearchBox
          label="Destination (End / Office)"
          color="red"
          value={destName}
          active={pickingMode === 'destination'}
          onFocus={() => setPickingMode('destination')}
          onSelect={handleDestSelect}
          onUseGps={() => handleDetectLiveLocation('destination')}
          gpsLoading={gpsLoading && pickingMode === 'destination'}
        />
      </div>

      {gpsError && (
        <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center gap-2">
          <span>⚠️ {gpsError}</span>
        </div>
      )}

      {/* Mode Toggle & Live Map Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-600 font-semibold">Map click sets:</span>
          <button
            type="button"
            onClick={() => setPickingMode('origin')}
            className={`px-3 py-1 text-[11px] font-bold rounded-lg border transition-all ${
              pickingMode === 'origin'
                ? 'bg-green-600 text-white border-green-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-green-50'
            }`}
          >
            🟢 Origin
          </button>
          <button
            type="button"
            onClick={() => setPickingMode('destination')}
            className={`px-3 py-1 text-[11px] font-bold rounded-lg border transition-all ${
              pickingMode === 'destination'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-red-50'
            }`}
          >
            🔴 Destination
          </button>
        </div>

        {/* Global Locate Me Button */}
        <div className="flex items-center gap-2 ml-auto">
          {reverseLoading && (
            <span className="flex items-center gap-1 text-[11px] text-brand-600 font-semibold animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin" />
              Reverse Geocoding…
            </span>
          )}

          <button
            type="button"
            onClick={() => handleDetectLiveLocation(pickingMode)}
            disabled={gpsLoading}
            className="flex items-center gap-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-3 py-1 rounded-lg shadow-sm transition-colors disabled:opacity-50"
          >
            {gpsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Crosshair className="w-3.5 h-3.5" />
            )}
            <span>Locate Me (GPS)</span>
          </button>
        </div>
      </div>

      {/* Leaflet Map Display */}
      <div
        style={{ height, width: '100%' }}
        className="relative overflow-hidden rounded-2xl border-2 border-slate-200 shadow-sm"
      >
        {/* Floating guidance banner */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold shadow-lg backdrop-blur-md border ${
              pickingMode === 'origin'
                ? 'bg-green-600/90 text-white border-green-500'
                : 'bg-red-600/90 text-white border-red-500'
            }`}
          >
            <Navigation className="w-3 h-3" />
            Click or drag marker to set{' '}
            {pickingMode === 'origin' ? 'Origin (Home 🟢)' : 'Destination (Office 🔴)'}
          </div>
        </div>

        <MapContainer
          center={[originLat || 28.55, originLng || 77.2]}
          zoom={11}
          scrollWheelZoom={true}
          className="w-full h-full"
          style={{ cursor: 'crosshair' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Smooth FlyTo Animation */}
          <FlyToLocation lat={flyTarget[0]} lng={flyTarget[1]} trigger={flyTrigger} />

          {/* Map Click Handler */}
          <MapClickHandler
            pickingMode={pickingMode}
            onOriginChange={handleOriginSelect}
            onDestChange={handleDestSelect}
            setReverseLoading={setReverseLoading}
          />

          {/* Real-Time User GPS Position Marker */}
          {userLivePos && (
            <Marker position={userLivePos} icon={currentLocationIcon}>
              <Popup>
                <div className="text-xs font-semibold p-1">
                  🎯 Your Real-Time GPS Location
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {userLivePos[0].toFixed(5)}, {userLivePos[1].toFixed(5)}
                  </div>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Draggable Origin Marker */}
          {originLat !== 0 && originLng !== 0 && (
            <Marker
              position={[originLat, originLng]}
              icon={originIcon}
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  setReverseLoading(true);
                  reverseGeocode(lat, lng)
                    .then((name) => onOriginChange(lat, lng, name))
                    .finally(() => setReverseLoading(false));
                },
              }}
            >
              <Popup>
                <div className="text-xs font-bold text-green-700">Origin (Start)</div>
                <div className="text-[11px] text-slate-600">{originName}</div>
              </Popup>
            </Marker>
          )}

          {/* Draggable Destination Marker */}
          {destLat !== 0 && destLng !== 0 && (
            <Marker
              position={[destLat, destLng]}
              icon={destinationIcon}
              draggable={true}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  setReverseLoading(true);
                  reverseGeocode(lat, lng)
                    .then((name) => onDestChange(lat, lng, name))
                    .finally(() => setReverseLoading(false));
                },
              }}
            >
              <Popup>
                <div className="text-xs font-bold text-red-700">Destination (Work)</div>
                <div className="text-[11px] text-slate-600">{destName}</div>
              </Popup>
            </Marker>
          )}

          {/* Real-Time Route Polyline */}
          {routeLine.length === 2 && (
            <Polyline
              positions={routeLine}
              pathOptions={{
                color: '#4f46e5',
                weight: 3,
                dashArray: '6,6',
                opacity: 0.8,
              }}
            />
          )}
        </MapContainer>
      </div>

      {/* Coordinate & Accuracy Bar */}
      <div className="grid grid-cols-2 gap-3 text-xs font-mono">
        <div className="bg-green-50 border border-green-200 rounded-xl p-2.5">
          <div className="flex items-center justify-between text-green-800 font-bold mb-0.5">
            <span>🟢 Origin Coords</span>
            <span className="text-[10px] font-normal text-green-600">Drag pin to refine</span>
          </div>
          <div className="text-slate-700 font-semibold">
            {originLat ? `${originLat.toFixed(5)}, ${originLng.toFixed(5)}` : 'Not set'}
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-2.5">
          <div className="flex items-center justify-between text-red-800 font-bold mb-0.5">
            <span>🔴 Destination Coords</span>
            <span className="text-[10px] font-normal text-red-600">Drag pin to refine</span>
          </div>
          <div className="text-slate-700 font-semibold">
            {destLat ? `${destLat.toFixed(5)}, ${destLng.toFixed(5)}` : 'Not set'}
          </div>
        </div>
      </div>
    </div>
  );
};
