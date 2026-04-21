import { useState } from 'react';
import { MapPin, Phone, Navigation } from 'lucide-react';
import { COLORS, HOSPITALS, HOSPITAL_TYPES } from '../constants/index.js';
import { Btn, Pill, Card } from './Shared.jsx';

export function HospitalsScreen() {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const filtered = filter === 'All' ? HOSPITALS : HOSPITALS.filter(h => h.type === filter);

  return (
    <div style={{ height: 'calc(100vh - 65px)', display: 'flex', flexDirection: 'column', background: COLORS.bg }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg,${COLORS.teal},${COLORS.green})`,
        padding: '20px 20px 24px'
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.65)', letterSpacing: 0.5, marginBottom: 4 }}>
          NEARBY FACILITIES
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'white' }}>Hospitals & Clinics</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#a7f3d0',
            animation: 'pulse 2s infinite'
          }} />
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,.8)' }}>Live location active</span>
        </div>
      </div>

      {/* SVG Map */}
      <div style={{ margin: '16px 16px 0', borderRadius: 20, overflow: 'hidden', position: 'relative', boxShadow: '0 4px 20px rgba(0,0,0,.12)' }}>
        <svg width="100%" viewBox="0 0 100 90" style={{ display: 'block', background: '#e8f5e9' }}>
          {/* Roads */}
          <line x1="0" y1="50" x2="100" y2="50" stroke="#c8e6c9" strokeWidth="4" />
          <line x1="50" y1="0" x2="50" y2="90" stroke="#c8e6c9" strokeWidth="4" />
          <line x1="0" y1="25" x2="100" y2="25" stroke="#dcedc8" strokeWidth="2.5" />
          <line x1="25" y1="0" x2="25" y2="90" stroke="#dcedc8" strokeWidth="2" />
          <line x1="75" y1="0" x2="75" y2="90" stroke="#dcedc8" strokeWidth="2" />
          {/* Buildings */}
          {[[5, 5, 8, 6], [15, 55, 6, 5], [35, 35, 7, 6], [60, 15, 9, 7], [80, 70, 6, 5], [88, 30, 5, 6], [40, 78, 8, 5]].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} rx={0.5} fill="#b2dfdb" opacity={0.7} />
          ))}
          {/* User location */}
          <circle cx="50" cy="50" r="4" fill={COLORS.ind2} opacity={0.2} style={{ animation: 'pulseRing 2s infinite' }} />
          <circle cx="50" cy="50" r="3.5" fill="white" stroke={COLORS.ind2} strokeWidth="2" />
          <circle cx="50" cy="50" r="1.5" fill={COLORS.ind2} />
          <text x="50" y="46" textAnchor="middle" fontSize="3" fill={COLORS.ind2} fontWeight="bold">YOU</text>
          {/* Hospital markers */}
          {HOSPITALS.map(h => (
            <g key={h.id} onClick={() => setSelected(selected?.id === h.id ? null : h)} style={{ cursor: 'pointer' }}>
              <circle cx={h.mx} cy={h.my} r="5" fill={selected?.id === h.id ? 'white' : h.col} stroke={h.col} strokeWidth={selected?.id === h.id ? "2" : "0"} />
              <text x={h.mx} y={h.my + 1} textAnchor="middle" fontSize="4.5" dominantBaseline="middle">
                {h.type === 'Pharmacy' ? '💊' : h.type === 'Hospital' ? '🏥' : '🏪'}
              </text>
              {selected?.id === h.id && (
                <text x={h.mx} y={h.my - 8} textAnchor="middle" fontSize="2.5" fill={COLORS.text} fontWeight="bold">
                  {h.name.split(' ').slice(0, 2).join(' ')}
                </text>
              )}
            </g>
          ))}
        </svg>
        {selected && (
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'white',
            borderRadius: '20px 20px 0 0',
            padding: '14px 16px',
            animation: 'slideUp .2s ease',
            boxShadow: '0 -4px 20px rgba(0,0,0,.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: COLORS.text }}>{selected.name}</div>
                <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>
                  {selected.dist} away • {selected.beds > 0 ? `${selected.beds} beds` : ''} • {selected.services}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {selected.phone && <Btn sm col={COLORS.green}><Phone size={12} /></Btn>}
                <Btn sm col={COLORS.ind2}><Navigation size={12} /></Btn>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div style={{ padding: '12px 16px 8px', display: 'flex', gap: 8, overflowX: 'auto' }}>
        {HOSPITAL_TYPES.map(t => <Pill key={t} active={filter === t} onClick={() => setFilter(t)} small>{t}</Pill>)}
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map((h, i) => (
          <Card key={h.id} style={{ animation: `slideUp .3s ease ${i * 0.07}s both`, padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: h.col + '25',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                flexShrink: 0
              }}>
                {h.type === 'Pharmacy' ? '💊' : h.type === 'Hospital' ? '🏥' : '🏪'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontWeight: 600,
                  fontSize: 14,
                  color: COLORS.text,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>{h.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3, flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: 11,
                    background: h.col + '22',
                    color: h.col,
                    padding: '2px 8px',
                    borderRadius: 99,
                    fontWeight: 600
                  }}>{h.type}</span>
                  <span style={{ fontSize: 11, color: COLORS.muted, display: 'flex', alignItems: 'center', gap: 3 }}>
                    <MapPin size={10} />{h.dist}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: h.open ? COLORS.green : COLORS.red }}>
                    {h.open ? 'Open' : 'Closed'}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                {h.phone && (
                  <button style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: COLORS.greenL,
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}>
                    <Phone size={15} color={COLORS.green} />
                  </button>
                )}
                <button style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: COLORS.indL,
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}>
                  <Navigation size={15} color={COLORS.ind2} />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
