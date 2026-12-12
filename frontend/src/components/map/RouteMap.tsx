import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { originIcon, destinationIcon } from './mapIcons';

interface RouteMapProps {
  origin: { lat: number; lng: number; name: string };
  destination: { lat: number; lng: number; name: string };
  routeGeometry?: [number, number][];
  height?: string;
  zoom?: number;
}

const FitBounds: React.FC<{ points: [number, number][] }> = ({ points }) => {
  const map = useMap();

  useEffect(() => {
    if (points && points.length > 0) {
      const bounds = L.latLngBounds(points.map((pt) => L.latLng(pt[0], pt[1])));
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [map, points]);

  return null;
};

export const RouteMap: React.FC<RouteMapProps> = ({
  origin,
  destination,
  routeGeometry = [],
  height = '350px',
  zoom = 11,
}) => {
  const centerLat = (origin.lat + destination.lat) / 2 || 28.55;
  const centerLng = (origin.lng + destination.lng) / 2 || 77.2;

  const polylineCoords =
    routeGeometry && routeGeometry.length > 0
      ? routeGeometry
      : [
          [origin.lat, origin.lng] as [number, number],
          [destination.lat, destination.lng] as [number, number],
        ];

  return (
    <div style={{ height, width: '100%' }} className="relative overflow-hidden rounded-xl border border-slate-200 shadow-inner">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={zoom}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Route Polyline */}
        <Polyline
          positions={polylineCoords}
          pathOptions={{
            color: '#16a34a',
            weight: 5,
            opacity: 0.85,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />

        {/* Origin Marker */}
        <Marker position={[origin.lat, origin.lng]} icon={originIcon}>
          <Popup>
            <div className="p-1 font-sans">
              <span className="inline-block px-1.5 py-0.5 text-xs font-semibold text-white bg-green-600 rounded mb-1">
                Origin
              </span>
              <p className="text-sm font-medium text-slate-800">{origin.name}</p>
            </div>
          </Popup>
        </Marker>

        {/* Destination Marker */}
        <Marker position={[destination.lat, destination.lng]} icon={destinationIcon}>
          <Popup>
            <div className="p-1 font-sans">
              <span className="inline-block px-1.5 py-0.5 text-xs font-semibold text-white bg-red-600 rounded mb-1">
                Destination
              </span>
              <p className="text-sm font-medium text-slate-800">{destination.name}</p>
            </div>
          </Popup>
        </Marker>

        <FitBounds points={polylineCoords} />
      </MapContainer>
    </div>
  );
};
