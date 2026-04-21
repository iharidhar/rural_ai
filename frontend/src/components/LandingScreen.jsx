import { useState, useRef } from 'react';
import { ArrowLeft, Plus, X, Globe, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { COLORS, LANGUAGES } from '../constants/index.js';
import { Btn, Card } from './Shared.jsx';
import { registerUser, loginUser } from '../utils/api.js';

export function LandingScreen({ onEnter, onLanguageChange, currentLang }) {
  const { t, i18n } = useTranslation();
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [authMode, setAuthMode] = useState(null);
  const [form, setForm] = useState({
    name: '', phone: '', blood: 'A+', langIdx: currentLang || 0,
    age: '', gender: 'Male', email: '',
    emergencyContactPhone: '', emergencyContactRelation: 'Family'
  });
  const [error, setError] = useState('');
  const [step, setStep] = useState(0);
  const [otp, setOtp] = useState(['', '', '', '']);
  const otpRefs = [useRef(), useRef(), useRef(), useRef()];
  const [loading, setLoading] = useState(false);

  function handleLanguageSelect(langIndex) {
    setForm(f => ({ ...f, langIdx: langIndex }));
    onLanguageChange?.(langIndex);
  }

  async function handleSubmit() {
    if (authMode === 'register') {
      if (!form.name.trim()) { setError('Full name is required'); return; }
      if (!form.phone.trim()) { setError('Phone number is required'); return; }
      if (!form.emergencyContactPhone.trim()) { setError('Emergency contact number is required'); return; }
      if (!form.emergencyContactRelation.trim()) { setError('Relation is required'); return; }
      setError('');
      
      setLoading(true);
      const result = await registerUser(form);
      setLoading(false);
      
      if (!result.success) {
        setError(result.error);
        return;
      }
      
      onEnter({
        userId: result.userId,
        name: form.name,
        phone: form.phone,
        blood: form.blood,
        lang: form.langIdx,
        age: form.age,
        gender: form.gender,
        email: form.email,
        emergencyContactPhone: form.emergencyContactPhone,
        emergencyContactRelation: form.emergencyContactRelation
      });
    } else if (authMode === 'login') {
      if (!form.phone.trim()) { setError('Phone number is required'); return; }
      setError('');
      
      setLoading(true);
      const result = await loginUser(form.phone);
      setLoading(false);
      
      if (!result.success) {
        setError(result.error);
        return;
      }
      
      onEnter({
        userId: result.user._id,
        name: result.user.name,
        phone: result.user.phone,
        blood: result.user.blood_type,
        lang: result.user.language,
        age: result.user.age,
        gender: result.user.gender,
        email: result.user.email,
        emergencyContactPhone: result.user.emergency_contact_phone,
        emergencyContactRelation: result.user.emergency_contact_relation
      });
    }
  }

  function handleOtpChange(i, v) {
    const o = [...otp];
    o[i] = v.slice(-1);
    setOtp(o);
    if (v && i < 3) otpRefs[i + 1].current?.focus();
  }

  if (authMode) {
    return (
      <div style={{
        minHeight: '100vh',
        background: `linear-gradient(160deg,${COLORS.ind} 0%,${COLORS.ind2} 50%,#7c3aed 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}>
        <button onClick={() => { setAuthMode(null); setStep(0); }}
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            color: 'white',
            background: 'rgba(255,255,255,.15)',
            border: 'none',
            borderRadius: 12,
            padding: '8px 14px',
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{ width: '100%', maxWidth: 400, animation: 'popIn .4s ease both' }}>
          <Card>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>🩺</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text }}>
                {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
              </div>
              <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 4 }}>
                RuralCare AI — Health Assistant
              </div>
            </div>

            {authMode === 'register' && step === 0 && (
              <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '8px' }}>
                {error && (
                  <div style={{
                    marginBottom: 12,
                    padding: '10px 12px',
                    background: COLORS.redL,
                    border: `1px solid ${COLORS.red}`,
                    borderRadius: 8,
                    fontSize: 12,
                    color: COLORS.red,
                    fontWeight: 500
                  }}>
                    {error}
                  </div>
                )}

                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted, letterSpacing: 0.5, marginBottom: 10 }}>
                  👤 PERSONAL INFO
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                    FULL NAME *
                  </label>
                  <input
                    value={form.name}
                    onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setError(''); }}
                    placeholder="Enter your name"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${form.name ? COLORS.ind2 : COLORS.border}`,
                      fontSize: 14,
                      background: '#faf8f5'
                    }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                    PHONE NUMBER *
                  </label>
                  <input
                    value={form.phone}
                    onChange={e => { setForm(f => ({ ...f, phone: e.target.value })); setError(''); }}
                    placeholder="+91 XXXXX XXXXX"
                    type="tel"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${form.phone ? COLORS.ind2 : COLORS.border}`,
                      fontSize: 14,
                      background: '#faf8f5'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                      AGE
                    </label>
                    <input
                      value={form.age}
                      onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                      placeholder="18-100"
                      type="number"
                      style={{
                        width: '100%',
                        padding: '12px 10px',
                        borderRadius: 12,
                        border: `1.5px solid ${COLORS.border}`,
                        fontSize: 14,
                        background: '#faf8f5'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                      GENDER
                    </label>
                    <select
                      value={form.gender}
                      onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '12px 10px',
                        borderRadius: 12,
                        border: `1.5px solid ${COLORS.border}`,
                        fontSize: 14,
                        background: '#faf8f5'
                      }}
                    >
                      {['Male', 'Female', 'Other'].map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                      BLOOD TYPE
                    </label>
                    <select
                      value={form.blood}
                      onChange={e => setForm(f => ({ ...f, blood: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '12px 10px',
                        borderRadius: 12,
                        border: `1.5px solid ${COLORS.border}`,
                        fontSize: 14,
                        background: '#faf8f5'
                      }}
                    >
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                      LANGUAGE
                    </label>
                    <select
                      value={form.langIdx}
                      onChange={e => setForm(f => ({ ...f, langIdx: +e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '12px 10px',
                        borderRadius: 12,
                        border: `1.5px solid ${COLORS.border}`,
                        fontSize: 14,
                        background: '#faf8f5'
                      }}
                    >
                      {LANGUAGES.map((l, i) => <option key={l.code} value={i}>{l.native}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                    EMAIL (Optional)
                  </label>
                  <input
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="your@email.com"
                    type="email"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${COLORS.border}`,
                      fontSize: 14,
                      background: '#faf8f5'
                    }}
                  />
                </div>

                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted, letterSpacing: 0.5, marginTop: 16, marginBottom: 10 }}>
                  🆘 EMERGENCY CONTACT
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                    CONTACT PHONE NUMBER *
                  </label>
                  <input
                    value={form.emergencyContactPhone}
                    onChange={e => { setForm(f => ({ ...f, emergencyContactPhone: e.target.value })); setError(''); }}
                    placeholder="+91 XXXXX XXXXX"
                    type="tel"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${form.emergencyContactPhone ? COLORS.ind2 : COLORS.border}`,
                      fontSize: 14,
                      background: '#faf8f5'
                    }}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                    RELATION *
                  </label>
                  <select
                    value={form.emergencyContactRelation}
                    onChange={e => { setForm(f => ({ ...f, emergencyContactRelation: e.target.value })); setError(''); }}
                    style={{
                      width: '100%',
                      padding: '12px 10px',
                      borderRadius: 12,
                      border: `1.5px solid ${form.emergencyContactRelation ? COLORS.ind2 : COLORS.border}`,
                      fontSize: 14,
                      background: '#faf8f5'
                    }}
                  >
                    {['Family', 'Friend', 'Spouse', 'Parent', 'Child', 'Sibling', 'Other'].map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
            )}

            {authMode === 'login' && step === 0 && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                    FULL NAME
                  </label>
                  <input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Enter your name"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${COLORS.border}`,
                      fontSize: 14,
                      background: '#faf8f5'
                    }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, display: 'block', marginBottom: 6 }}>
                    PHONE NUMBER
                  </label>
                  <input
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 XXXXX XXXXX"
                    type="tel"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: `1.5px solid ${COLORS.border}`,
                      fontSize: 14,
                      background: '#faf8f5'
                    }}
                  />
                </div>
              </>
            )}

            {step === 1 && authMode === 'register' && (
              <div style={{ animation: 'slideUp .3s both' }}>
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <div style={{ fontSize: 13, color: COLORS.muted }}>
                    OTP sent to <strong>{form.phone}</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 8 }}>
                  {otp.map((v, i) => (
                    <input
                      key={i}
                      ref={otpRefs[i]}
                      value={v}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      maxLength={1}
                      type="tel"
                      style={{
                        width: 52,
                        height: 56,
                        textAlign: 'center',
                        fontSize: 22,
                        fontWeight: 700,
                        borderRadius: 14,
                        border: `2px solid ${v ? COLORS.ind2 : COLORS.border}`,
                        background: '#faf8f5',
                        color: COLORS.ind2,
                        transition: 'border .2s'
                      }}
                    />
                  ))}
                </div>
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                  <button style={{ fontSize: 13, color: COLORS.ind2, background: 'none', border: 'none' }}>
                    Resend OTP
                  </button>
                </div>
              </div>
            )}

            <Btn onClick={handleSubmit} full col={COLORS.ind2}>
              {loading ? <div style={{
                width: 18, height: 18, border: '2.5px solid rgba(255,255,255,.3)',
                borderTopColor: 'white', borderRadius: '50%', animation: 'spin .6s linear infinite'
              }} /> :
                authMode === 'login' ? 'Login' : 'Create Account'}
            </Btn>

            <div style={{ textAlign: 'center', marginTop: 14 }}>
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                style={{
                  fontSize: 13,
                  color: COLORS.ind2,
                  background: 'none',
                  border: 'none',
                  fontWeight: 500
                }}
              >
                {authMode === 'login' ? 'New user? Create account' : 'Already have account? Login'}
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(160deg,${COLORS.ind} 0%,${COLORS.ind2} 55%,#7c3aed 100%)`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 24px',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {[
        { size: 220, x: '10%', y: '5%', delay: 0, col: 'rgba(255,255,255,.07)' },
        { size: 160, x: '70%', y: '10%', delay: 1.2, col: 'rgba(245,158,11,.08)' },
        { size: 100, x: '5%', y: '65%', delay: 0.6, col: 'rgba(167,139,250,.1)' },
        { size: 140, x: '75%', y: '65%', delay: 1.8, col: 'rgba(255,255,255,.05)' },
      ].map((o, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: o.size,
            height: o.size,
            background: o.col,
            borderRadius: '60% 40% 30% 70%/60% 30% 70% 40%',
            left: o.x,
            top: o.y,
            animation: `orb ${4 + i * 0.5}s ease-in-out ${o.delay}s infinite`,
            animationDelay: `${o.delay}s`
          }}
        />
      ))}

      <svg style={{ position: 'absolute', bottom: 80, width: '100%', opacity: 0.2 }} height={60} viewBox="0 0 400 60">
        <polyline
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{ strokeDasharray: 1000, animation: 'ecgLine 3s ease-in-out infinite' }}
          points="0,30 40,30 50,30 60,5 70,55 80,30 90,30 130,30 140,30 150,10 160,50 170,30 180,30 220,30 230,30 240,15 250,45 260,30 270,30 310,30 320,30 330,8 340,52 350,30 360,30 400,30"
        />
      </svg>

      <div style={{ textAlign: 'center', zIndex: 1, maxWidth: 380 }}>
        <div style={{ fontSize: 72, animation: 'heartbeat 2.4s ease-in-out infinite', display: 'block', marginBottom: 8 }}>
          🩺
        </div>

        <div style={{
          fontSize: 36,
          fontWeight: 800,
          color: 'white',
          letterSpacing: -1,
          lineHeight: 1.1,
          animation: 'slideUp .6s ease both'
        }}>
          RuralCare AI
        </div>
        <div style={{ fontSize: 16, color: 'rgba(255,255,255,.75)', marginTop: 8, marginBottom: 4, animation: 'slideUp .7s ease both' }}>
          {t('landing.smartHealthAssistant') || 'Smart Health Assistant for Rural India'}
        </div>

        {/* Language Selection */}
        <div style={{ marginTop: 24, marginBottom: 32, animation: 'slideUp .8s ease both' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.6)', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Globe size={14} /> {t('landing.selectLanguage') || 'Select Your Language'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {LANGUAGES.map((l, i) => (
              <button
                key={l.code}
                onClick={() => handleLanguageSelect(i)}
                style={{
                  background: form.langIdx === i ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.1)',
                  backdropFilter: 'blur(8px)',
                  color: 'white',
                  padding: '12px 14px',
                  borderRadius: 12,
                  fontSize: 14,
                  fontWeight: form.langIdx === i ? 600 : 500,
                  border: form.langIdx === i ? '2px solid rgba(255,255,255,.6)' : '1.5px solid rgba(255,255,255,.2)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  transition: 'all .2s'
                }}
              >
                <span style={{ fontSize: 18 }}>🌐</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 13 }}>{l.native}</div>
                  <div style={{ fontSize: 11, opacity: 0.8 }}>{l.name}</div>
                </div>
                {form.langIdx === i && <Check size={14} />}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'slideUp .9s ease both', maxWidth: 300, margin: '0 auto' }}>
          <Btn onClick={() => setAuthMode('register')} full>
            <Plus size={16} /> {t('landing.getStarted') || 'Get Started — It\'s Free'}
          </Btn>
          <Btn onClick={() => setAuthMode('login')} full col="rgba(255,255,255,.15)" outline>
            {t('landing.haveAccount') || 'Already have an account'}
          </Btn>
        </div>

        <button
          onClick={() => setShowDisclaimer(true)}
          style={{
            marginTop: 24,
            fontSize: 12,
            color: 'rgba(255,255,255,.5)',
            background: 'none',
            border: 'none',
            textDecoration: 'underline',
            animation: 'slideUp 1s ease both'
          }}
        >
          Medical Disclaimer — Please Read
        </button>
      </div>

      {showDisclaimer && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'flex-end', zIndex: 200, animation: 'fadeIn .2s' }}>
          <div style={{
            background: COLORS.card,
            borderRadius: '24px 24px 0 0',
            padding: 24,
            width: '100%',
            maxHeight: '60vh',
            overflowY: 'auto',
            animation: 'slideUp .3s'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 17, color: COLORS.text }}>⚕️ Medical Disclaimer</div>
              <button onClick={() => setShowDisclaimer(false)} style={{ background: COLORS.border, border: 'none', borderRadius: 8, padding: '4px 10px' }}>
                <X size={16} color={COLORS.muted} />
              </button>
            </div>
            <div style={{ fontSize: 13, color: COLORS.muted, lineHeight: 1.8 }}>
              RuralCare AI is an <strong>AI-powered health information tool</strong> and is NOT a substitute for professional medical advice, diagnosis, or treatment.<br /><br />
              The symptom analysis provided is based on machine learning models trained on medical datasets and is intended to guide users toward seeking appropriate care — not to replace it.<br /><br />
              <strong>Always consult a qualified healthcare professional</strong> for any medical condition. In case of emergency, call <strong>108 (Ambulance)</strong> or <strong>112 (Emergency)</strong> immediately.<br /><br />
              By using RuralCare AI, you acknowledge that the predictions are informational only and that Anthropic/developers bear no medical liability.
            </div>
            <div style={{ marginTop: 20 }}>
              <Btn onClick={() => setShowDisclaimer(false)} full>I Understand, Continue</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
