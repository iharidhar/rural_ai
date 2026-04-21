import { useState, useEffect } from 'react';
import { MapPin, Navigation, Phone, Loader, Navigation2, X } from 'lucide-react';
import { COLORS, HOSPITALS } from '../constants/index.js';

export function MapScreen({ onClose }) {
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [nearbyHospitals, setNearbyHospitals] = useState([]);

  // Initialize Leaflet map
  useEffect(() => {
    // Load Leaflet CSS
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
      document.head.appendChild(link);
    }

    // Load Leaflet JS
    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      script.onload = () => initMap();
      document.body.appendChild(script);
    } else {
      initMap();
    }
  }, []);

  const initMap = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          const loc = { lat: latitude, lng: longitude, accuracy };
          setUserLocation(loc);
          setLoading(false);
          
          // Initialize map with user location
          setTimeout(() => createMap(loc), 100);
        },
        (error) => {
          console.warn('Location error:', error);
          // Fallback to default location (Hyderabad, India)
          const defaultLoc = { lat: 17.3850, lng: 78.4867, accuracy: null };
          setUserLocation(defaultLoc);
          setLoading(false);
          setTimeout(() => createMap(defaultLoc), 100);
        }
      );
    }
  };

  const createMap = (location) => {
    const mapContainer = document.getElementById('live-map-container');
    if (!mapContainer || !window.L) return;

    // Clear previous map if exists
    if (mapContainer._leaflet_map) {
      mapContainer._leaflet_map.remove();
    }

    // Create new map
    const map = window.L.map('live-map-container', {
      center: [location.lat, location.lng],
      zoom: 15,
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true
    });

    // Add OpenStreetMap tiles
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      minZoom: 5
    }).addTo(map);

    // Add user location marker
    const userIcon = window.L.divIcon({
      html: `
        <div style="
          width: 32px;
          height: 32px;
          background: ${COLORS.ind2};
          border: 3px solid white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          animation: pulse 2s infinite;
          font-size: 16px;
        ">📍</div>
      `,
      className: 'user-marker',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    window.L.marker([location.lat, location.lng], { icon: userIcon })
      .bindPopup(`<div style="font-weight: 600; text-align: center;">Your Location<br/><span style="font-size: 12px; color: #666;">${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}</span></div>`)
      .addTo(map);

    // Add accuracy circle
    if (location.accuracy) {
      window.L.circle([location.lat, location.lng], {
        radius: location.accuracy,
        color: COLORS.ind2,
        fillColor: COLORS.ind2,
        fillOpacity: 0.05,
        weight: 2,
        dashArray: '5, 5'
      }).addTo(map);
    }

    // Add hospital markers
    const hospitals = HOSPITALS.map(h => ({
      ...h,
      latitude: h.latitude || location.lat + (Math.random() - 0.5) * 0.05,
      longitude: h.longitude || location.lng + (Math.random() - 0.5) * 0.05,
      distance: calculateDistance(
        location.lat,
        location.lng,
        h.latitude || location.lat + (Math.random() - 0.5) * 0.05,
        h.longitude || location.lng + (Math.random() - 0.5) * 0.05
      )
    })).sort((a, b) => a.distance - b.distance);

    setNearbyHospitals(hospitals.slice(0, 10));

    hospitals.forEach(h => {
      const hospitalIcon = window.L.divIcon({
        html: `
          <div style="
            width: 40px;
            height: 40px;
            background: ${h.col};
            border: 3px solid white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            cursor: pointer;
            font-size: 20px;
            transition: transform 0.2s;
          " onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'">
            ${h.type === 'Pharmacy' ? '💊' : '🏥'}
          </div>
        `,
        className: 'hospital-marker',
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });

      const marker = window.L.marker([h.latitude, h.longitude], { icon: hospitalIcon })
        .bindPopup(`
          <div style="min-width: 200px;">
            <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">${h.name}</div>
            <div style="font-size: 12px; color: #666; margin-bottom: 8px;">
              <div>📍 ${h.distance.toFixed(2)} km away</div>
              <div>🕐 ${h.open ? '🟢 Open' : '🔴 Closed'}</div>
              ${h.beds > 0 ? `<div>🛏️ ${h.beds} beds</div>` : ''}
              <div>📞 ${h.phone || 'N/A'}</div>
            </div>
            <button style="
              width: 100%;
              padding: 8px 12px;
              background: ${COLORS.ind2};
              color: white;
              border: none;
              border-radius: 6px;
              cursor: pointer;
              font-weight: 600;
              font-size: 12px;
            " onclick="window.open('https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}', '_blank')">
              🧭 Get Directions
            </button>
          </div>
        `)
        .addTo(map);

      marker.on('click', () => setSelectedHospital(h));
    });

    // Fit bounds to show all markers
    const group = window.L.featureGroup([
      window.L.marker([location.lat, location.lng]),
      ...hospitals.slice(0, 5).map(h => window.L.marker([h.latitude, h.longitude]))
    ]);
    map.fitBounds(group.getBounds().pad(0.1), { maxZoom: 15 });

    mapContainer._leaflet_map = map;
    setMapReady(true);
  };

  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  if (loading) {
    return (
      <div style={{
        height: 'calc(100vh - 65px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: COLORS.bg,
        flexDirection: 'column',
        gap: 16
      }}>
        <Loader size={40} color={COLORS.ind2} style={{ animation: 'spin 1s linear infinite' }} />
        <div style={{ fontSize: 16, fontWeight: 600, color: COLORS.text }}>
          Accessing your location...
        </div>
        <div style={{ fontSize: 12, color: COLORS.muted }}>
          Please allow location access
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: 'calc(100vh - 65px)', display: 'flex', flexDirection: 'column', background: COLORS.bg }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.ind2}, ${COLORS.teal})`,
        padding: '16px 20px',
        color: 'white',
        zIndex: 100,
        boxShadow: '0 2px 8px rgba(0,0,0,.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start'
      }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.9, letterSpacing: 0.5, marginBottom: 4 }}>
            LIVE LOCATION NAVIGATION
          </div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Health Services Map</div>
          {userLocation && (
            <div style={{ fontSize: 11, opacity: 0.85, marginTop: 6 }}>
              📍 {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
            </div>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.25)',
              border: 'none',
              color: 'white',
              width: 36,
              height: 36,
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(4px)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.35)'}
            onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.25)'}
            title="Close map"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Map Container - Full Size */}
      <div
        id="live-map-container"
        style={{
          flex: 1,
          width: '100%',
          position: 'relative',
          background: '#e0e0e0'
        }}
      />

      {/* Bottom Panel - Nearby Hospitals */}
      <div style={{
        background: 'white',
        borderTop: `3px solid ${COLORS.ind2}`,
        maxHeight: '30vh',
        overflowY: 'auto',
        padding: '16px',
        animation: 'slideUp 0.3s ease'
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 12 }}>
          🏥 Nearby Health Services ({nearbyHospitals.length})
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {nearbyHospitals.slice(0, 5).map((h, idx) => (
            <div
              key={h.id}
              onClick={() => setSelectedHospital(h)}
              style={{
                padding: '12px 14px',
                background: selectedHospital?.id === h.id ? h.col + '20' : 'white',
                border: `2px solid ${selectedHospital?.id === h.id ? h.col : '#e0e0e0'}`,
                borderRadius: 12,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 18 }}>
                    {h.type === 'Pharmacy' ? '💊' : '🏥'}
                  </span>
                  <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.text }}>
                    {h.name}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: COLORS.muted, display: 'flex', gap: 12 }}>
                  <span>📍 {h.distance.toFixed(2)} km</span>
                  <span>{h.open ? '🟢 Open' : '🔴 Closed'}</span>
                  {h.phone && <span>📞 {h.phone}</span>}
                </div>
              </div>
              <button
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: COLORS.ind2,
                  border: 'none',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: 16,
                  marginLeft: 8,
                  transition: 'all 0.2s'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(
                    `https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}`,
                    '_blank'
                  );
                }}
                title="Get directions"
              >
                🧭
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div style={{
        position: 'fixed',
        bottom: 'calc(35vh + 80px)',
        right: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        zIndex: 50
      }}>
        {/* Recenter to user location */}
        <button
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: COLORS.ind2,
            border: 'none',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: 24,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            transition: 'all 0.2s'
          }}
          onClick={() => {
            const map = document.getElementById('live-map-container')._leaflet_map;
            if (map && userLocation) {
              map.setView([userLocation.lat, userLocation.lng], 15, { animate: true });
            }
          }}
          title="Center on my location"
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        >
          📍
        </button>

        {/* Zoom in */}
        <button
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'white',
            border: `2px solid ${COLORS.ind2}`,
            color: COLORS.ind2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: 20,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            transition: 'all 0.2s'
          }}
          onClick={() => {
            const map = document.getElementById('live-map-container')._leaflet_map;
            if (map) map.zoomIn();
          }}
          title="Zoom in"
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        >
          +
        </button>

        {/* Zoom out */}
        <button
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'white',
            border: `2px solid ${COLORS.ind2}`,
            color: COLORS.ind2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: 24,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            transition: 'all 0.2s'
          }}
          onClick={() => {
            const map = document.getElementById('live-map-container')._leaflet_map;
            if (map) map.zoomOut();
          }}
          title="Zoom out"
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        >
          −
        </button>
      </div>

      {/* Pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(63, 81, 181, 0.7); }
          50% { box-shadow: 0 0 0 10px rgba(63, 81, 181, 0); }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
