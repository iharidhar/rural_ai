import { COLORS } from '../constants/index.js';

export function Pill({ children, active, onClick, col = COLORS.ind2, small = false }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: small ? '5px 12px' : '7px 16px',
        borderRadius: 99,
        border: 'none',
        background: active ? col : 'white',
        color: active ? 'white' : COLORS.muted,
        fontSize: small ? 11 : 13,
        fontWeight: active ? 600 : 400,
        boxShadow: active ? `0 2px 8px ${col}50` : '0 0 0 1px ' + COLORS.border,
        transition: 'all .2s',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}

export function Btn({ children, onClick, col = COLORS.ind2, full = false, sm = false, outline = false, disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: sm ? '8px 16px' : '12px 20px',
        borderRadius: 14,
        border: outline ? `1.5px solid ${col}` : 'none',
        background: disabled ? COLORS.muted : (outline ? 'transparent' : col),
        color: disabled ? COLORS.light : (outline ? col : 'white'),
        fontSize: sm ? 12 : 14,
        fontWeight: 600,
        width: full ? '100%' : 'auto',
        boxShadow: disabled ? 'none' : (outline ? 'none' : `0 3px 12px ${col}40`),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'transform .12s, opacity .12s',
      }}
    >
      {children}
    </button>
  );
}

export function Card({ children, style = {}, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: COLORS.card,
        borderRadius: 20,
        padding: '16px',
        boxShadow: '0 1px 3px rgba(0,0,0,.06),0 4px 20px rgba(0,0,0,.06)',
        border: `1px solid ${COLORS.border}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function SpeechWaves() {
  return (
    <div style={{ display: 'flex', gap: 3, alignItems: 'center', height: 28 }}>
      {[1, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7, 0.6, 0.95, 0.5].map((h, i) => (
        <div
          key={i}
          style={{
            width: 3,
            borderRadius: 2,
            background: 'white',
            height: 4 + h * 20,
            animation: `waveBar .6s ease-in-out ${i * 0.06}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div
      style={{
        width: 18,
        height: 18,
        border: '2.5px solid rgba(255,255,255,.3)',
        borderTopColor: 'white',
        borderRadius: '50%',
        animation: 'spin .6s linear infinite',
      }}
    />
  );
}

export function AnimatedDots() {
  return (
    <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
      {[0, 0.15, 0.3].map((d) => (
        <div
          key={d}
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: COLORS.ind3,
            animation: `dot .6s ease-in-out ${d}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
