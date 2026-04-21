import { useState } from 'react';
import { Phone, MessageCircle, Video, Copy, Check, X } from 'lucide-react';
import { COLORS } from '../constants/index.js';

export function ConsultationModal({ doctor, onEnd, mode = 'video' }) {
  const [copied, setCopied] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState(null);

  const consultationId = `consult-${doctor.id}-${Date.now()}`;
  const googleMeetLink = `https://meet.google.com/new`;
  const whatsappLink = `https://wa.me/${doctor.phone || '919876543210'}?text=Hi%20Dr.%20${doctor.name},%20I%20would%20like%20to%20book%20a%20${mode}%20consultation.%20Consultation%20ID:%20${consultationId}`;

  const platforms = [
    {
      name: 'Google Meet',
      icon: '🎥',
      description: 'Video calls with screen sharing',
      link: googleMeetLink,
      action: 'Start Meeting',
      color: '#4285F4'
    },
    {
      name: 'WhatsApp',
      icon: '💬',
      description: 'Video & voice calls',
      link: whatsappLink,
      action: 'Call on WhatsApp',
      color: '#25D366'
    },
    {
      name: 'Phone Call',
      icon: '📞',
      description: 'Direct phone call',
      link: `tel:${doctor.phone || '+91'}`,
      action: 'Call Now',
      color: '#34C759'
    },
    {
      name: 'Telegram',
      icon: '✈️',
      description: 'Video & encrypted calls',
      link: `https://t.me/${doctor.name?.replace(/\s/g, '')}`,
      action: 'Open Telegram',
      color: '#0088cc'
    }
  ];

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handlePlatformSelect = (platform) => {
    setSelectedPlatform(platform);
  };

  const handleCall = (platform) => {
    window.open(platform.link, '_blank');
    // Log consultation start
    setTimeout(() => {
      if (window.parent) {
        console.log('Consultation started via', platform.name);
      }
    }, 500);
  };

  const handleEnd = () => {
    onEnd({ duration: 0, status: 'completed', platform: selectedPlatform?.name });
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: `linear-gradient(135deg, ${COLORS.ind} 0%, #1e1b4b 100%)`,
      zIndex: 250,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      animation: 'fadeIn .3s'
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(circle at 50% 30%, rgba(99,102,241,.2) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      {/* Close button */}
      <button
        onClick={handleEnd}
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: 'rgba(255,255,255,.1)',
          border: '1px solid rgba(255,255,255,.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: 'white',
          backdropFilter: 'blur(10px)',
          zIndex: 10
        }}
      >
        <X size={20} />
      </button>

      {/* Content */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        maxWidth: 500,
        width: '100%',
        textAlign: 'center'
      }}>
        {/* Doctor card */}
        <div style={{
          background: 'rgba(255,255,255,.08)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,.15)',
          borderRadius: 24,
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: 16,
            background: doctor.col,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            fontWeight: 700,
            color: COLORS.ind,
            margin: '0 auto 16px'
          }}>
            {doctor.abbr}
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'white', marginBottom: 4 }}>
            Dr. {doctor.name}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,.7)', marginBottom: 4 }}>
            {doctor.spec}
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,.5)' }}>
            {doctor.exp} years experience
          </div>
        </div>

        {/* Consultation type */}
        <div style={{
          fontSize: 14,
          fontWeight: 600,
          color: 'rgba(255,255,255,.9)',
          marginBottom: '24px'
        }}>
          {mode === 'voice' ? '📞 Voice Consultation' : '📹 Video Consultation'}
        </div>

        {/* Consultation ID */}
        <div style={{
          background: 'rgba(0,0,0,.2)',
          border: '1px solid rgba(255,255,255,.1)',
          borderRadius: 12,
          padding: '12px 16px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8
        }}>
          <div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.5)', marginBottom: 4 }}>
              Consultation ID
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'white', fontFamily: 'monospace' }}>
              {consultationId.substring(0, 20)}...
            </div>
          </div>
          <button
            onClick={() => copyToClipboard(consultationId, 'id')}
            style={{
              background: 'rgba(255,255,255,.1)',
              border: 'none',
              borderRadius: 8,
              padding: '8px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: copied === 'id' ? '#10b981' : 'rgba(255,255,255,.7)',
              fontSize: 12,
              fontWeight: 600,
              transition: 'all .2s'
            }}
          >
            {copied === 'id' ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>

        {/* Calling platforms */}
        <div style={{
          fontSize: 13,
          fontWeight: 600,
          color: 'rgba(255,255,255,.7)',
          marginBottom: '16px',
          textAlign: 'left'
        }}>
          Choose your calling platform:
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12,
          marginBottom: '24px'
        }}>
          {platforms.map((platform) => (
            <button
              key={platform.name}
              onClick={() => handlePlatformSelect(platform)}
              style={{
                background: selectedPlatform?.name === platform.name 
                  ? `${platform.color}20`
                  : 'rgba(255,255,255,.05)',
                border: selectedPlatform?.name === platform.name
                  ? `2px solid ${platform.color}`
                  : '1px solid rgba(255,255,255,.1)',
                borderRadius: 16,
                padding: '16px 12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                transition: 'all .2s',
                backdropFilter: 'blur(10px)'
              }}
              onMouseEnter={(e) => {
                if (selectedPlatform?.name !== platform.name) {
                  e.target.style.background = 'rgba(255,255,255,.08)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedPlatform?.name !== platform.name) {
                  e.target.style.background = 'rgba(255,255,255,.05)';
                }
              }}
            >
              <div style={{ fontSize: 24 }}>{platform.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'white' }}>
                {platform.name}
              </div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,.5)' }}>
                {platform.description}
              </div>
            </button>
          ))}
        </div>

        {/* Doctor phone & info */}
        <div style={{
          background: 'rgba(0,0,0,.2)',
          border: '1px solid rgba(255,255,255,.1)',
          borderRadius: 12,
          padding: '16px',
          marginBottom: '24px',
          textAlign: 'left'
        }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.7)', marginBottom: 8 }}>
            Doctor Contact Information:
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 0'
          }}>
            <span style={{ color: 'rgba(255,255,255,.8)' }}>📞 {doctor.phone || '+91-XXXXXXXXXX'}</span>
            <button
              onClick={() => copyToClipboard(doctor.phone, 'phone')}
              style={{
                background: 'transparent',
                border: 'none',
                color: copied === 'phone' ? '#10b981' : '#7c3aed',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600
              }}
            >
              {copied === 'phone' ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12
        }}>
          <button
            onClick={() => selectedPlatform && handleCall(selectedPlatform)}
            disabled={!selectedPlatform}
            style={{
              padding: '14px 20px',
              borderRadius: 14,
              border: 'none',
              background: selectedPlatform ? selectedPlatform.color : COLORS.muted,
              color: 'white',
              fontSize: 14,
              fontWeight: 600,
              cursor: selectedPlatform ? 'pointer' : 'not-allowed',
              opacity: selectedPlatform ? 1 : 0.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all .2s',
              boxShadow: selectedPlatform ? `0 4px 12px ${selectedPlatform.color}40` : 'none'
            }}
          >
            {selectedPlatform?.icon} {selectedPlatform?.action || 'Select Platform'}
          </button>
          <button
            onClick={handleEnd}
            style={{
              padding: '14px 20px',
              borderRadius: 14,
              border: '1.5px solid rgba(255,255,255,.2)',
              background: 'transparent',
              color: 'white',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all .2s',
              backdropFilter: 'blur(10px)'
            }}
          >
            <X size={16} /> Cancel
          </button>
        </div>

        {/* Info note */}
        <div style={{
          marginTop: '20px',
          padding: '12px 16px',
          background: 'rgba(59,130,246,.1)',
          border: '1px solid rgba(59,130,246,.3)',
          borderRadius: 12,
          fontSize: 12,
          color: 'rgba(255,255,255,.8)',
          textAlign: 'center'
        }}>
          💡 Use your preferred app to connect with the doctor. Share the Consultation ID for reference.
        </div>
      </div>
    </div>
  );
}
