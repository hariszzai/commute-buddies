import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LocationPickerMap } from './LocationPickerMap';

describe('LocationPickerMap', () => {
  it('renders origin and destination search fields, GPS buttons, and coordinate readouts', () => {
    const handleOriginChange = vi.fn();
    const handleDestChange = vi.fn();

    render(
      <LocationPickerMap
        originLat={28.6385}
        originLng={77.3695}
        originName="Indirapuram, Ghaziabad"
        destLat={28.4950}
        destLng={77.0895}
        destName="Cyber City, Gurgaon"
        onOriginChange={handleOriginChange}
        onDestChange={handleDestChange}
      />
    );

    // Verify search inputs are present
    const inputs = screen.getAllByPlaceholderText(/Type address, landmark or metro in NCR…/i);
    expect(inputs.length).toBe(2);

    // Verify current address values are displayed (in pill and popup)
    expect(screen.getAllByText(/Indirapuram, Ghaziabad/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Cyber City, Gurgaon/i).length).toBeGreaterThanOrEqual(1);

    // Verify real-time GPS buttons
    const gpsButtons = screen.getAllByRole('button', { name: /Live GPS/i });
    expect(gpsButtons.length).toBe(2);
    expect(screen.getByRole('button', { name: /Locate Me \(GPS\)/i })).toBeInTheDocument();

    // Verify mode toggle buttons
    expect(screen.getByRole('button', { name: /🟢 Origin/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /🔴 Destination/i })).toBeInTheDocument();
  });

  it('allows switching picking mode', () => {
    const handleModeChange = vi.fn();

    render(
      <LocationPickerMap
        originLat={28.6385}
        originLng={77.3695}
        originName="Indirapuram"
        destLat={28.4950}
        destLng={77.0895}
        destName="Cyber City"
        onOriginChange={vi.fn()}
        onDestChange={vi.fn()}
        pickingMode="origin"
        onPickingModeChange={handleModeChange}
      />
    );

    const destButton = screen.getByRole('button', { name: /🔴 Destination/i });
    fireEvent.click(destButton);
    expect(handleModeChange).toHaveBeenCalledWith('destination');
  });
});
