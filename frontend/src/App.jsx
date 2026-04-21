import './i18n/i18n';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { COLORS } from './constants/index.js';
import { STYLES } from './styles/animations.js';
import { LandingScreen } from './components/LandingScreen.jsx';
import { ChatScreen } from './components/ChatScreen.jsx';
import { HospitalsScreen } from './components/HospitalsScreen.jsx';
import { MapScreen } from './components/MapScreen.jsx';
import { ConsultScreen } from './components/ConsultScreen.jsx';
import { EmergencyScreen } from './components/EmergencyScreen.jsx';
import { ProfileScreen } from './components/ProfileScreen.jsx';
import { BottomNav } from './components/BottomNav.jsx';

const BACKEND_URL = 'http://localhost:5000';
const LANGUAGE_MAP = {
  0: 'en',    // English
  1: 'te',    // Telugu
  2: 'hi',    // Hindi
  3: 'ta'     // Tamil
};

export default function App() {
  const { i18n } = useTranslation();
  const [stage, setStage] = useState('landing');
  const [screen, setScreen] = useState('chat');
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState(0);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const styleRef = useRef(null);

  // Load styles on mount
  useEffect(() => {
    if (styleRef.current) return;
    const el = document.createElement('style');
    el.textContent = STYLES;
    document.head.appendChild(el);
    styleRef.current = el;
  }, []);

  function handleEnter(u) {
    const userLang = u.language || u.lang || 0;
    setUser(u);
    setLang(userLang);
    // Change i18n language immediately on login
    i18n.changeLanguage(LANGUAGE_MAP[userLang]);
    setScreen('chat');
    setStage('main');
  }

  function handleLogout() {
    setStage('landing');
    setUser(null);
    setScreen('chat');
    // Reset to English on logout
    i18n.changeLanguage('en');
    setLang(0);
  }

  function handleEmergency() {
    setEmergencyActive(true);
    setScreen('emergency');
  }

  // Handle language change with API update and i18n change
  async function handleLanguageChange(langIndex) {
    setLang(langIndex);
    
    // Change i18n language immediately for responsive UI
    const langCode = LANGUAGE_MAP[langIndex];
    i18n.changeLanguage(langCode);
    
    // Save to backend if user is logged in
    if (user && user._id) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/users/${user._id}/language`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ language: langIndex })
        });
        
        if (response.ok) {
          const result = await response.json();
          console.log('Language preference saved:', result.language);
        } else {
          console.error('Failed to save language preference');
        }
      } catch (err) {
        console.error('Error saving language preference:', err);
      }
    }
  }

  if (stage === 'landing') {
    return <LandingScreen onEnter={handleEnter} onLanguageChange={handleLanguageChange} currentLang={lang} />;
  }

  return (
    <div style={{
      maxWidth: 430,
      margin: '0 auto',
      minHeight: '100vh',
      background: COLORS.bg,
      position: 'relative',
      overflowX: 'hidden'
    }}>
      {/* Language Quick Toggle */}
      {screen !== 'emergency' && (
        <div style={{ position: 'fixed', top: 12, right: 12, zIndex: 50 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {Object.entries({
              'ఆ': 'తెలుగు',
              'ह': 'हिंदी',
              'த': 'தமிழ்',
              'EN': 'English'
            }).map((l, i) => (
              <button
                key={i}
                onClick={() => handleLanguageChange(i)}
                style={{
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: 'none',
                  fontSize: 11,
                  fontWeight: 600,
                  background: lang === i ? COLORS.ind2 : 'rgba(255,255,255,.85)',
                  color: lang === i ? 'white' : COLORS.muted,
                  backdropFilter: 'blur(8px)',
                  boxShadow: lang === i ? `0 2px 8px ${COLORS.ind}40` : '0 1px 4px rgba(0,0,0,.1)',
                  transition: 'all .15s',
                  cursor: 'pointer'
                }}
              >
                {l[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Screens */}
      <div style={{ paddingBottom: 65 }}>
        {screen === 'chat' && <ChatScreen lang={lang} onEmergency={handleEmergency} />}
        {screen === 'hospitals' && <HospitalsScreen />}
        {screen === 'map' && <MapScreen onClose={() => setScreen('hospitals')} />}
        {screen === 'consult' && <ConsultScreen />}
        {screen === 'emergency' && <EmergencyScreen goBack={() => setScreen('chat')} user={user} />}
        {screen === 'profile' && (
          <ProfileScreen
            user={user || { name: 'Demo User', phone: '9876543210', blood: 'A+' }}
            lang={lang}
            onLangChange={handleLanguageChange}
            onLogout={handleLogout}
          />
        )}
      </div>

      <BottomNav
        active={screen}
        onChange={s => {
          setScreen(s);
          if (s !== 'emergency') setEmergencyActive(false);
        }}
      />
    </div>
  );
}
