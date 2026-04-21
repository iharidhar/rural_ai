import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LogOut, Plus, Phone, Globe, Check } from 'lucide-react';
import { COLORS, LANGUAGES, HEALTH_HISTORY, MEDICATIONS, DOCTORS } from '../constants/index.js';
import { Btn, Card } from './Shared.jsx';

export function ProfileScreen({ user, lang, onLangChange, onLogout }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const items = [
    { label: t('profile.bloodType') || 'Blood Type', value: user.blood || 'Not specified', icon: '🩸' },
    { label: t('profile.phone') || 'Phone', value: user.phone, icon: '📱' },
  ];

  return (
    <div style={{ height: 'calc(100vh - 65px)', overflowY: 'auto', background: COLORS.bg }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg,${COLORS.amber}dd,#f97316)`,
        padding: '28px 20px 40px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          right: -30,
          top: -30,
          width: 160,
          height: 160,
          background: 'rgba(255,255,255,.1)',
          borderRadius: '50%'
        }} />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 72,
            height: 72,
            borderRadius: 22,
            background: 'rgba(255,255,255,.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            border: '3px solid rgba(255,255,255,.4)'
          }}>
            👤
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'white' }}>{user.name}</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,.8)', marginTop: 3 }}>
              {t('profile.ruralCareMember') || 'RuralCare AI Member'}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.65)', marginTop: 2 }}>
              {user.phone}
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 16px 24px', marginTop: -16 }}>
        {/* Stats */}
        <Card style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 0,
          padding: 0,
          overflow: 'hidden',
          marginBottom: 16
        }}>
          {[
            { v: user.checkups || '0', l: t('profile.checkups') || 'Checkups' },
            { v: user.consultations || '0', l: t('profile.consultations') || 'Consultations' },
            { v: user.blood || 'Not set', l: t('profile.bloodType') || 'Blood Type' }
          ].map((s, i) => (
            <div key={i} style={{
              textAlign: 'center',
              padding: '16px 8px',
              borderRight: i < 2 ? `1px solid ${COLORS.border}` : 'none'
            }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.ind2 }}>{s.v}</div>
              <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>{s.l}</div>
            </div>
          ))}
        </Card>

        {/* Language */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 12,
            fontWeight: 600,
            color: COLORS.muted,
            marginBottom: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}>
            <Globe size={13} /> {t('profile.languagePreference') || 'LANGUAGE PREFERENCE'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {LANGUAGES.map((l, i) => (
              <button
                key={l.code}
                onClick={() => onLangChange(i)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: `2px solid ${lang === i ? COLORS.ind2 : COLORS.border}`,
                  background: lang === i ? COLORS.indL : 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all .2s',
                  cursor: 'pointer'
                }}
              >
                <span style={{ fontSize: 16 }}>🌐</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{
                    fontSize: 13,
                    fontWeight: lang === i ? 600 : 400,
                    color: lang === i ? COLORS.ind2 : COLORS.text
                  }}>
                    {l.native}
                  </div>
                  <div style={{ fontSize: 10, color: COLORS.light }}>{l.name}</div>
                </div>
                {lang === i && <Check size={14} color={COLORS.ind2} style={{ marginLeft: 'auto' }} />}
              </button>
            ))}
          </div>
        </Card>

        {/* Health Info */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, marginBottom: 12 }}>
            {t('profile.healthProfile') || 'HEALTH PROFILE'}
          </div>
          {items.map((item, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '11px 0',
                borderBottom: i < items.length - 1 ? `1px solid ${COLORS.border}` : 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                <span style={{ fontSize: 13, color: COLORS.muted }}>{item.label}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 500, color: COLORS.text }}>
                {item.value}
              </span>
            </div>
          ))}
        </Card>

        {/* Health History */}
        {user.healthHistory && user.healthHistory.length > 0 && (
        <Card style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, marginBottom: 12 }}>
            📋 HEALTH HISTORY
          </div>
          {user.healthHistory.slice(0, 3).map((h, i) => (
            <div
              key={h.id}
              style={{
                padding: '10px 0',
                borderBottom: i < 2 ? `1px solid ${COLORS.border}` : 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>
                  {h.symptom}
                </span>
                <span style={{ fontSize: 11, color: COLORS.light }}>{h.date}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: COLORS.muted }}>{h.diagnosis}</span>
                <span style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: h.status === 'Resolved' ? COLORS.green : COLORS.amber,
                  background: h.status === 'Resolved' ? COLORS.greenL : COLORS.amberL,
                  padding: '2px 8px',
                  borderRadius: 99
                }}>
                  {h.status}
                </span>
              </div>
            </div>
          ))}
        </Card>
        )}

        {/* Current Medications */}
        {user.medications && user.medications.length > 0 && (
        <Card style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, marginBottom: 12 }}>
            💊 CURRENT MEDICATIONS
          </div>
          {user.medications.map((m, i) => (
            <div
              key={m.id}
              style={{
                padding: '10px 0',
                borderBottom: i < user.medications.length - 1 ? `1px solid ${COLORS.border}` : 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{m.name}</span>
                <span style={{ fontSize: 11, color: COLORS.light }}>{m.date}</span>
              </div>
              <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 2 }}>
                {m.dosage} • {m.frequency}
              </div>
              <div style={{ fontSize: 11, color: COLORS.light }}>
                {m.duration} • by {m.doctor}
              </div>
            </div>
          ))}
        </Card>
        )}

        {/* Emergency Contacts */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted }}>
              EMERGENCY CONTACTS
            </div>
            <button style={{
              fontSize: 12,
              color: COLORS.ind2,
              background: 'none',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer'
            }}>
              <Plus size={13} />Add
            </button>
          </div>
          {(user.emergencyContacts || []).map((c, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 0',
                borderBottom: i === 0 ? `1px solid ${COLORS.border}` : 'none'
              }}
            >
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: i === 0 ? COLORS.indL : COLORS.tealL,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18
              }}>
                {i === 0 ? '👩' : '👦'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>
                  {c.name}
                </div>
                <div style={{ fontSize: 11, color: COLORS.muted }}>
                  {c.rel} · {c.phone}
                </div>
              </div>
              <button style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: COLORS.greenL,
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}>
                <Phone size={14} color={COLORS.green} />
              </button>
            </div>
          ))}
        </Card>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: 16,
            background: COLORS.redL,
            border: `1.5px solid ${COLORS.red}30`,
            color: COLORS.red,
            fontWeight: 600,
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            cursor: 'pointer'
          }}
        >
          <LogOut size={16} /> {t('profile.signOut') || 'Sign Out'}
        </button>
      </div>
    </div>
  );
}
