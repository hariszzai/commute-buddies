import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { originIcon, destinationIcon, buddyOriginIcon, buddyDestinationIcon, pickupIcon } from './mapIcons';
import { CommuteRoute } from '../../types';

interface MatchComparisonMapProps {
  myRoute: CommuteRoute;
  buddyRoute: CommuteRoute;
  sharedCorridor: [number, number][];
  pickupPoint?: [number, number] | null;
  height?: string;
}

const FitAllBounds: React.FC<{ allPoints: [number, number][] }> = ({ allPoints }) => {
  const map = useMap();

  useEffect(() => {
    if (allPoints.length > 0) {
      const bounds = L.latLngBounds(allPoints.map((pt) => L.latLng(pt[0], pt[1])));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, allPoints]);

  return null;
};

export const MatchComparisonMap: React.FC<MatchComparisonMapProps> = ({
  myRoute,
  buddyRoute,
  sharedCorridor = [],
  pickupPoint,
  height = '420px',
}) => {
  const myPoints = myRoute.route_geometry || [
    [myRoute.origin_lat, myRoute.origin_lng],
    [myRoute.destination_lat, myRoute.destination_lng],
  ];

  const buddyPoints = buddyRoute.route_geometry || [
    [buddyRoute.origin_lat, buddyRoute.origin_lng],
    [buddyRoute.destination_lat, buddyRoute.destination_lng],
  ];

  const allPoints: [number, number][] = [...myPoints, ...buddyPoints];

  return (
    <div style={{ height, width: '100%' }} className="relative overflow-hidden rounded-xl border border-slate-200 shadow-md">
      {/* Legend Badge */}
      <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-md border border-slate-200 text-xs flex flex-col gap-1.5 font-medium">
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-1 bg-blue-600 rounded"></span>
          <span>Your Route</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-1 bg-purple-500 rounded"></span>
          <span>Buddy Route</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-1.5 bg-emerald-500 rounded ring-1 ring-emerald-300"></span>
          <span className="font-bold text-emerald-800">Shared Corridor</span>
        </div>
        {pickupPoint && (
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-700"></span>
            <span>Suggested Pickup</span>
          </div>
        )}
      </div>

      <MapContainer
        center={[28.55, 77.2]}
        zoom={11}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* My Route (Blue) */}
        <Polyline
          positions={myPoints}
          pathOptions={{
            color: '#2563eb',
            weight: 4,
            opacity: 0.65,
          }}
        />

        {/* Buddy Route (Purple) */}
        <Polyline
          positions={buddyPoints}
          pathOptions={{
            color: '#a855f7',
            weight: 4,
            opacity: 0.65,
            dashArray: '6, 6',
          }}
        />

        {/* Overlapping Shared Road Corridor (Vibrant Green Glowing Highlight) */}
        {sharedCorridor && sharedCorridor.length > 1 && (
          <Polyline
            positions={sharedCorridor}
            pathOptions={{
              color: '#10b981',
              weight: 7,
              opacity: 0.95,
              lineCap: 'round',
            }}
          />
        )}

        {/* My Origin & Destination */}
        <Marker position={[myRoute.origin_lat, myRoute.origin_lng]} icon={originIcon}>
          <Popup>
            <div className="p-1 font-sans text-xs">
              <strong className="text-blue-700">Your Origin:</strong> {myRoute.origin_name}
            </div>
          </Popup>
        </Marker>
        <Marker position={[myRoute.destination_lat, myRoute.destination_lng]} icon={destinationIcon}>
          <Popup>
            <div className="p-1 font-sans text-xs">
              <strong className="text-red-700">Your Destination:</strong> {myRoute.destination_name}
            </div>
          </Popup>
        </Marker>

        {/* Buddy Origin & Destination */}
        <Marker position={[buddyRoute.origin_lat, buddyRoute.origin_lng]} icon={buddyOriginIcon}>
          <Popup>
            <div className="p-1 font-sans text-xs">
              <strong className="text-purple-700">Buddy Origin:</strong> {buddyRoute.origin_name}
            </div>
          </Popup>
        </Marker>
        <Marker position={[buddyRoute.destination_lat, buddyRoute.destination_lng]} icon={buddyDestinationIcon}>
          <Popup>
            <div className="p-1 font-sans text-xs">
              <strong className="text-pink-700">Buddy Destination:</strong> {buddyRoute.destination_name}
            </div>
          </Popup>
        </Marker>

        {/* Suggested Pickup Point */}
        {pickupPoint && (
          <Marker position={[pickupPoint[0], pickupPoint[1]]} icon={pickupIcon}>
            <Popup>
              <div className="p-1 font-sans text-xs">
                <strong className="text-emerald-700">Recommended Pickup Point</strong>
                <p className="text-slate-600 mt-0.5">Along shared transit corridor</p>
              </div>
            </Popup>
          </Marker>
        )}

        <FitAllBounds allPoints={allPoints} />
      </MapContainer>
    </div>
  );
};
