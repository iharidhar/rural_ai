import { useState, useEffect, useRef } from 'react';
import { Check, Phone } from 'lucide-react';
import { COLORS } from '../constants/index.js';

export function EmergencyScreen({ goBack, user }) {
  const [countdown, setCountdown] = useState(null);
  const [sent, setSent] = useState(false);
  const timerRef = useRef(null);

  function startSOS() {
    setCountdown(10);
    timerRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(timerRef.current);
          setSent(true);
          return null;
        }
        return c - 1;
      });
    }, 1000);
  }

  function cancelSOS() {
    clearInterval(timerRef.current);
    setCountdown(null);
  }

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div style={{
      height: 'calc(100vh - 65px)',
      background: `linear-gradient(180deg,#7f1d1d 0%,${COLORS.red} 40%,#dc2626 100%)`,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      position: 'relative'
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(circle at 50% 60%,rgba(255,255,255,.06) 0%,transparent 70%)'
      }} />

      {/* Header */}
      <div style={{ padding: '24px 20px 0', position: 'relative', zIndex: 1 }}>
        <div style={{
          fontSize: 12,
          fontWeight: 600,
          color: 'rgba(255,255,255,.6)',
          letterSpacing: 0.5,
          marginBottom: 4
        }}>
          EMERGENCY RESPONSE
        </div>
        <div style={{ fontSize: 24, fontWeight: 700, color: 'white' }}>Emergency Alert</div>
        <div style={{
          fontSize: 13,
          color: 'rgba(255,255,255,.7)',
          marginTop: 4
        }}>
          Your location will be shared with emergency contacts and nearby hospitals
        </div>
      </div>

      {/* SOS Button */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: '0 0 auto',
        padding: '32px 0',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ position: 'relative' }}>
          {!sent && [1, 2, 3].map(r => (
            <div
              key={r}
              style={{
                position: 'absolute',
                inset: -(r * 22),
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,.12)',
                animation: `sosRing ${1.6 + r * 0.3}s ease-out ${r * 0.25}s infinite`
              }}
            />
          ))}
          {sent && [1, 2, 3].map(r => (
            <div
              key={r}
              style={{
                position: 'absolute',
                inset: -(r * 22),
                borderRadius: '50%',
                background: `rgba(255,255,255,.${4 - r})`,
                animation: `sosRing 1.2s ease-out ${r * 0.2}s infinite`
              }}
            />
          ))}
          <button
            onClick={sent ? undefined : countdown === null ? startSOS : cancelSOS}
            style={{
              width: 140,
              height: 140,
              borderRadius: '50%',
              background: sent ? COLORS.green : 'white',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              boxShadow: `0 0 0 6px rgba(255,255,255,.2),0 12px 40px rgba(0,0,0,.3)`,
              transition: 'background .4s',
              animation: sent ? 'none' : 'pulse 2.5s infinite',
              cursor: 'pointer'
            }}
          >
            {sent ? (
              <>
                <Check size={44} color="white" strokeWidth={3} />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>ALERT SENT</span>
              </>
            ) : countdown !== null ? (
              <>
                <span style={{ fontSize: 48, fontWeight: 900, color: COLORS.red, lineHeight: 1 }}>
                  {countdown}
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.red }}>TAP TO CANCEL</span>
              </>
            ) : (
              <>
                <span style={{ fontSize: 28, fontWeight: 900, color: COLORS.red, lineHeight: 1 }}>
                  SOS
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.red }}>TAP TO SEND</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quick Call Buttons */}
      <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, position: 'relative', zIndex: 1 }}>
        {[
          { n: 'Ambulance', num: '108', icon: '🚑' },
          { n: 'Police', num: '100', icon: '🚔' },
          { n: 'Fire', num: '101', icon: '🚒' },
          { n: 'Women Helpline', num: '1091', icon: '🆘' }
        ].map(e => (
          <button
            key={e.num}
            onClick={() => { }}
            style={{
              background: 'rgba(255,255,255,.15)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,.2)',
              borderRadius: 18,
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer'
            }}
          >
            <span style={{ fontSize: 28 }}>{e.icon}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,.75)' }}>{e.n}</span>
            <span style={{
              fontSize: 22,
              fontWeight: 800,
              color: 'white',
              letterSpacing: 1
            }}>
              {e.num}
            </span>
          </button>
        ))}
      </div>

      {/* Contacts */}
      <div style={{ margin: '16px 20px 0', position: 'relative', zIndex: 1 }}>
        <div style={{
          fontSize: 12,
          fontWeight: 600,
          color: 'rgba(255,255,255,.6)',
          marginBottom: 10
        }}>
          EMERGENCY CONTACTS
        </div>
        {(user?.emergencyContactPhone ? [{ name: user.emergencyContactRelation || 'Emergency Contact', phone: user.emergencyContactPhone }] : []).map((c, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(255,255,255,.1)',
              borderRadius: 14,
              padding: '12px 14px',
              marginBottom: 8
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'rgba(255,255,255,.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16
              }}>
                👤
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: 'white' }}>{c.name}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.6)' }}>{c.phone}</div>
              </div>
            </div>
            <button style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'rgba(255,255,255,.2)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
              <Phone size={16} color="white" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
