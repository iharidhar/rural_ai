import { useState } from 'react';
import { Star, Phone, Video } from 'lucide-react';
import { COLORS, DOCTORS, SPECIALIZATIONS } from '../constants/index.js';
import { Btn, Pill, Card } from './Shared.jsx';
import { ConsultationModal } from './JitsiMeeting.jsx';
import { initConsultation } from '../utils/api.js';

export function ConsultScreen() {
  const [spec, setSpec] = useState('All');
  const [calling, setCalling] = useState(null);
  const [loadingConsult, setLoadingConsult] = useState(false);
  const filtered = spec === 'All' ? DOCTORS : DOCTORS.filter(d => d.spec.includes(spec.replace('ics', '').replace('ogy', '')));

  const handleStartConsultation = async (doctor, mode) => {
    setLoadingConsult(true);
    try {
      // Call backend to create consultation
      const result = await initConsultation(doctor.id, mode);
      setCalling({ ...doctor, mode, meetingId: result.meeting_id });
    } catch (error) {
      console.error('Failed to start consultation:', error);
      alert('Failed to start consultation. Please try again.');
    } finally {
      setLoadingConsult(false);
    }
  };

  const handleConsultationEnd = async (result) => {
    try {
      // Log consultation end to backend
      console.log('Consultation ended:', result);
      setCalling(null);
      alert(`Consultation completed. Duration: ${Math.floor(result.duration / 60)} minutes`);
    } catch (error) {
      console.error('Error ending consultation:', error);
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 65px)', display: 'flex', flexDirection: 'column', background: COLORS.bg }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg,#7c3aed,${COLORS.ind2})`,
        padding: '20px 20px 24px'
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.65)', letterSpacing: 0.5, marginBottom: 4 }}>
          TELEMEDICINE
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'white' }}>Doctor Consultation</div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,.7)', marginTop: 4 }}>
          Video & voice calls with verified doctors
        </div>
      </div>

      {/* Filters */}
      <div style={{ padding: '12px 16px 8px', display: 'flex', gap: 8, overflowX: 'auto' }}>
        {SPECIALIZATIONS.slice(0, 5).map(s => (
          <Pill key={s} active={spec === s} onClick={() => setSpec(s)} small col="#7c3aed">
            {s}
          </Pill>
        ))}
      </div>

      {/* Doctors List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((doc, i) => (
          <Card key={doc.id} style={{ animation: `slideUp .3s ease ${i * 0.08}s both` }}>
            <div style={{ display: 'flex', gap: 14 }}>
              <div style={{
                width: 54,
                height: 54,
                borderRadius: 16,
                background: doc.col,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.ind,
                flexShrink: 0
              }}>
                {doc.abbr}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{doc.name}</div>
                <div style={{ fontSize: 13, color: COLORS.muted }}>{doc.spec} · {doc.exp} yrs</div>
                <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>
                  {doc.experience}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <Star size={12} fill="#f59e0b" color="#f59e0b" />
                  <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.amber }}>{doc.rating}</span>
                  <span style={{ fontSize: 11, color: COLORS.light, marginLeft: 4 }}>{doc.langs.join(' · ')}</span>
                </div>
              </div>
              <div style={{ flexShrink: 0 }}>
                <span style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: 99,
                  background: doc.available ? COLORS.greenL : COLORS.border,
                  color: doc.available ? COLORS.green : COLORS.light
                }}>
                  {doc.available ? 'Available' : 'Busy'}
                </span>
              </div>
            </div>
            {doc.available && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
                <Btn sm col={COLORS.teal} onClick={() => handleStartConsultation(doc, 'voice')} disabled={loadingConsult}>
                  <Phone size={13} /> {loadingConsult ? 'Connecting...' : 'Voice Call'}
                </Btn>
                <Btn sm col='#7c3aed' onClick={() => handleStartConsultation(doc, 'video')} disabled={loadingConsult}>
                  <Video size={13} /> {loadingConsult ? 'Connecting...' : 'Video Call'}
                </Btn>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Consultation Modal */}
      {calling && (
        <ConsultationModal 
          doctor={calling} 
          mode={calling.mode}
          onEnd={handleConsultationEnd}
        />
      )}
    </div>
  );
}
