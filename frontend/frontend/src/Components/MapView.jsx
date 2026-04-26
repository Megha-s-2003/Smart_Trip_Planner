import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const ICONS = {
  hotel: { color: '#f97316', emoji: '🏨' },
  restaurant: { color: '#0d9488', emoji: '🍽️' },
  place: { color: '#8b5cf6', emoji: '📍' },
  destination: { color: '#e11d48', emoji: '🗺️' },
};

function makeIcon(type) {
  const cfg = ICONS[type] || ICONS.place;

  return L.divIcon({
    className: '',
    html: `
      <div style="
        background:${cfg.color};
        color:#fff;
        width:36px;
        height:36px;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        display:flex;
        align-items:center;
        justify-content:center;
        border:2px solid white;
        box-shadow:0 4px 10px rgba(0,0,0,.25);
      ">
        <span style="transform:rotate(45deg);font-size:15px;">
          ${cfg.emoji}
        </span>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}

export default function MapView({
  markers = [],
  center = [20.5937, 78.9629],
  zoom = 5,
  height = '420px',
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerLayer = useRef([]);

  // Create map once
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    mapInstance.current = L.map(mapRef.current, {
      center,
      zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19,
    }).addTo(mapInstance.current);
  }, []);

  // Update markers
  useEffect(() => {
    if (!mapInstance.current) return;

    // remove old markers
    markerLayer.current.forEach((m) => m.remove());
    markerLayer.current = [];

    const validMarkers = markers.filter(
      (m) => m.lat !== undefined && m.lng !== undefined
    );

    validMarkers.forEach((m) => {
      const marker = L.marker([m.lat, m.lng], {
        icon: makeIcon(m.type),
      }).addTo(mapInstance.current);

      marker.bindPopup(`
        <div style="min-width:180px">
          <b>${m.name || 'Location'}</b><br/>
          ${m.popup || ''}
        </div>
      `);

      markerLayer.current.push(marker);
    });

    // Auto fit map
    if (validMarkers.length > 1) {
      const bounds = L.latLngBounds(
        validMarkers.map((m) => [m.lat, m.lng])
      );
      mapInstance.current.fitBounds(bounds, {
        padding: [40, 40],
      });
    } else if (validMarkers.length === 1) {
      mapInstance.current.setView(
        [validMarkers[0].lat, validMarkers[0].lng],
        14
      );
    } else {
      mapInstance.current.setView(center, zoom);
    }

    // Important fix for modal/tab blank map
    setTimeout(() => {
      mapInstance.current.invalidateSize();
    }, 500);
  }, [markers, center, zoom]);

  // Fix when map inside modal/tab
  useEffect(() => {
    const resizeMap = () => {
      setTimeout(() => {
        mapInstance.current?.invalidateSize();
      }, 300);
    };

    window.addEventListener('resize', resizeMap);

    return () => {
      window.removeEventListener('resize', resizeMap);
    };
  }, []);

  return (
    <div
      ref={mapRef}
      style={{
        width: '100%',
        height: height,
        borderRadius: '14px',
        overflow: 'hidden',
      }}
    />
  );
}