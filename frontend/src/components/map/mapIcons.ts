import L from 'leaflet';

export const createCustomIcon = (
  colorBg: string = '#16a34a',
  label: string = 'A',
  size: number = 32
) => {
  return L.divIcon({
    className: 'custom-map-marker',
    html: `
      <div style="
        background-color: ${colorBg};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
        border: 2px solid white;
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-weight: 700;
          font-size: 11px;
          line-height: 1;
        ">${label}</span>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

export const originIcon = createCustomIcon('#16a34a', 'A');
export const destinationIcon = createCustomIcon('#dc2626', 'B');
export const buddyOriginIcon = createCustomIcon('#8b5cf6', 'B1');
export const buddyDestinationIcon = createCustomIcon('#ec4899', 'B2');
export const pickupIcon = createCustomIcon('#2563eb', 'P');
export const dropoffIcon = createCustomIcon('#059669', 'D');

export const currentLocationIcon = L.divIcon({
  className: 'custom-live-marker',
  html: `
    <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
      <div style="position: absolute; width: 24px; height: 24px; border-radius: 50%; background-color: rgba(59, 130, 246, 0.4); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
      <div style="position: relative; width: 14px; height: 14px; border-radius: 50%; background-color: #2563eb; border: 2.5px solid #ffffff; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});
