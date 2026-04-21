import { COLORS } from '../constants/index.js';
import { Check } from 'lucide-react';

export function BottomNav({ active, onChange }) {
  const items = [
    { id: 'chat', label: 'AI Chat', icon: '💬' },
    { id: 'hospitals', label: 'Nearby', icon: '🏥' },
    { id: 'map', label: 'Map', icon: '🗺️' },
    { id: 'emergency', label: 'SOS', icon: '🚨' },
    { id: 'consult', label: 'Consult', icon: '👨‍⚕️' },
    { id: 'profile', label: 'Profile', icon: '👤' },
  ];

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%',
      maxWidth: 430,
      background: 'white',
      borderTop: `1px solid ${COLORS.border}`,
      display: 'flex',
      justifyContent: 'space-around',
      padding: '6px 0 10px',
      zIndex: 100,
      boxShadow: '0 -4px 20px rgba(0,0,0,.06)'
    }}>
      {items.map(item => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            padding: '4px 12px',
            borderRadius: 12,
            background: 'none',
            border: 'none',
            minWidth: 56,
            cursor: 'pointer'
          }}
        >
          <div style={{
            fontSize: item.id === 'emergency' ? 26 : 22,
            filter: item.id === 'emergency' ? `drop-shadow(0 0 8px ${COLORS.red}80)` : 'none',
            animation: item.id === 'emergency' ? 'pulse 2s infinite' : 'none',
            transform: active === item.id && item.id !== 'emergency' ? 'translateY(-2px)' : 'none',
            transition: 'transform .2s',
          }}>
            {item.icon}
          </div>
          <span style={{
            fontSize: 10,
            fontWeight: active === item.id ? 700 : 400,
            color: active === item.id ? COLORS.ind2 : COLORS.light,
            transition: 'color .2s'
          }}>
            {item.label}
          </span>
          {active === item.id && (
            <div style={{
              width: 4,
              height: 4,
              borderRadius: '50%',
              background: COLORS.ind2,
              animation: 'popIn .2s ease both'
            }} />
          )}
        </button>
      ))}
    </div>
  );
}
