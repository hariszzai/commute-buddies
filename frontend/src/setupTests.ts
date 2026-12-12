import '@testing-library/jest-dom';
import React from 'react';
import { vi } from 'vitest';

// Provide reliable mock for localStorage in jsdom environment
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

// Mock Leaflet and React-Leaflet for headless JSDOM environments
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children?: React.ReactNode }) =>
    React.createElement('div', { 'data-testid': 'mock-map-container' }, children),
  TileLayer: () => React.createElement('div', { 'data-testid': 'mock-tile-layer' }),
  Polyline: () => React.createElement('div', { 'data-testid': 'mock-polyline' }),
  Marker: ({ children }: { children?: React.ReactNode }) =>
    React.createElement('div', { 'data-testid': 'mock-marker' }, children),
  Popup: ({ children }: { children?: React.ReactNode }) =>
    React.createElement('div', { 'data-testid': 'mock-popup' }, children),
  useMap: () => ({
    fitBounds: vi.fn(),
    flyTo: vi.fn(),
  }),
  useMapEvents: () => null,
}));

vi.mock('leaflet', () => ({
  default: {
    latLng: (lat: number, lng: number) => ({ lat, lng }),
    latLngBounds: () => ({
      extend: vi.fn(),
    }),
    divIcon: () => ({}),
  },
  latLng: (lat: number, lng: number) => ({ lat, lng }),
  latLngBounds: () => ({
    extend: vi.fn(),
  }),
  divIcon: () => ({}),
}));
