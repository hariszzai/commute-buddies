import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('Commute Buddies Frontend', () => {
  it('renders landing page hero with NCR commute tagline', () => {
    render(<App />);
    const headings = screen.getAllByText(/Commute Buddies/i);
    expect(headings.length).toBeGreaterThan(0);
    expect(screen.getByText(/Find My Commute Buddies/i)).toBeInTheDocument();
  });
});
