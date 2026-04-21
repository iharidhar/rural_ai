import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Loader } from 'lucide-react';
import { COLORS } from '../constants/index.js';

export function LiveMap({ hospitals = [], onSelectHospital = null }) {
  const mapRef = useRef(null);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [permission, setPermission] = useState(false);

  // Initialize Map
  useEffect(() => {
    // For now, using a simple canvas-based map simulation
    // To use real Leaflet, run: npm install leaflet react-leaflet
    // Then import and use the Leaflet map component

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setPermission(true);
          setLoading(false);
        },
        (error) => {
          console.warn('Location access denied, using default location');
          // Default location (center of India)
          setUserLocation({ lat: 20.5937, lng: 78.9629 });
          setLoading(false);
        }
      );
    } else {
      setUserLocation({ lat: 20.5937, lng: 78.9629 });
      setLoading(false);
    }
  }, []);

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '300px',
        background: '#f5f5f5',
        borderRadius: 16,
        gap: 12
      }}>
        <Loader size={24} color={COLORS.ind2} style={{ animation: 'spin 1s linear infinite' }} />
        <span style={{ color: COLORS.muted }}>Detecting your location...</span>
      </div>
    );
  }

  const nearbyHospitals = hospitals
    .map(h => ({
      ...h,
      distance: calculateDistance(
        userLocation.lat,
        userLocation.lng,
        h.latitude || 20.5937 + Math.random() * 0.1,
        h.longitude || 78.9629 + Math.random() * 0.1
      )
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);

  return (
    <div style={{
      background: 'white',
      borderRadius: 16,
      overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0,0,0,.12)',
      marginBottom: 16
    }}>
      {/* Map Container */}
      <div ref={mapRef} style={{
        width: '100%',
        height: '300px',
        background: 'linear-gradient(135deg, #e0f2f1 0%, #b2dfdb 100%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
      }}>
        {/* Canvas-based simple map */}
        <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
          {/* Grid background */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#80cbc4" strokeWidth="0.5" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Draw nearby hospitals */}
          {nearbyHospitals.map((h, idx) => {
            const x = 50 + (idx - 2) * 20;
            const y = 40 + Math.sin(idx) * 20;
            return (
              <g key={h.id}>
                <circle cx={`${x}%`} cy={`${y}%`} r="15" fill={h.col} opacity="0.2" />
                <circle cx={`${x}%`} cy={`${y}%`} r="10" fill={h.col} stroke="white" strokeWidth="2" style={{ cursor: 'pointer' }} />
                <text x={`${x}%`} y={`${y}%`} textAnchor="middle" dominantBaseline="middle" fontSize="16">
                  {h.type === 'Pharmacy' ? '💊' : '🏥'}
                </text>
              </g>
            );
          })}

          {/* User location (center) */}
          <circle cx="50%" cy="50%" r="12" fill={COLORS.ind2} opacity="0.2" style={{ animation: 'pulse 2s infinite' }} />
          <circle cx="50%" cy="50%" r="8" fill="white" stroke={COLORS.ind2} strokeWidth="2" />
          <circle cx="50%" cy="50%" r="4" fill={COLORS.ind2} />
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fontSize="14">📍</text>
        </svg>

        {/* Overlay Info */}
        <div style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: 'white',
          padding: '8px 12px',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 600,
          boxShadow: '0 2px 8px rgba(0,0,0,.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          zIndex: 10
        }}>
          <div style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: COLORS.green,
            animation: 'pulse 2s infinite'
          }} />
          Live
        </div>

        {/* Location indicator */}
        {permission && (
          <div style={{
            position: 'absolute',
            bottom: 12,
            left: 12,
            background: COLORS.ind2,
            color: 'white',
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 11,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            zIndex: 10
          }}>
            <MapPin size={12} />
            Location enabled
          </div>
        )}
      </div>

      {/* Nearby Hospitals List */}
      <div style={{ padding: '16px' }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 12 }}>
          🏥 Nearby Health Services
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {nearbyHospitals.map(h => (
            <div
              key={h.id}
              onClick={() => onSelectHospital?.(h)}
              style={{
                padding: '12px 14px',
                background: h.col + '15',
                border: `1.5px solid ${h.col}33`,
                borderRadius: 12,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                ':hover': { background: h.col + '25' }
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = h.col + '25'}
              onMouseLeave={(e) => e.currentTarget.style.background = h.col + '15'}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.text }}>
                  {h.type === 'Pharmacy' ? '💊' : '🏥'} {h.name}
                </div>
                <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4, display: 'flex', gap: 8 }}>
                  <span>📍 {h.distance?.toFixed(1)}km away</span>
                  <span>🕐 {h.open ? '🟢 Open' : '🔴 Closed'}</span>
                </div>
              </div>
              <button
                style={{
                  width: 36,
                  height: 36,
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
                  transition: 'transform 0.2s'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (h.latitude && h.longitude) {
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}`;
                    window.open(url, '_blank');
                  }
                }}
                title="Get directions"
              >
                🧭
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{
        padding: '12px 16px',
        background: '#f5f5f5',
        borderTop: '1px solid #efefef',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 12,
        fontSize: 12
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: COLORS.ind2, fontSize: 14 }}>{nearbyHospitals.length}</div>
          <div style={{ color: COLORS.muted, marginTop: 2 }}>Services nearby</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: COLORS.green, fontSize: 14 }}>
            {nearbyHospitals.filter(h => h.open).length}
          </div>
          <div style={{ color: COLORS.muted, marginTop: 2 }}>Currently open</div>
        </div>
      </div>
    </div>
  );
}
