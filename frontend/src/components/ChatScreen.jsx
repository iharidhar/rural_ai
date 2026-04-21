import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Mic, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { COLORS, LANGUAGES, SAMPLE_SYMPTOMS } from '../constants/index.js';
import { Btn, Card, Pill, SpeechWaves, AnimatedDots } from './Shared.jsx';
import { callAI, getHealthTips } from '../utils/api.js';

export function ChatScreen({ lang, onEmergency }) {
  const { t } = useTranslation();
  const [messages, setMessages] = useState([
    {
      id: 0,
      from: 'ai',
      text: `Hello! I'm your AI health assistant. Tell me your symptoms — you can speak or type in ${LANGUAGES[lang].native}.`,
      time: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const [result, setResult] = useState(null);
  const [showXAI, setShowXAI] = useState(false);
  const scrollRef = useRef();
  const recogRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, aiTyping]);

  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice not supported. Please type your symptoms.'); return; }
    const r = new SR();
    recogRef.current = r;
    r.lang = LANGUAGES[lang].code + '-IN';
    r.continuous = false;
    r.interimResults = false;
    r.onresult = e => { setInput(e.results[0][0].transcript); setListening(false); };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    r.start();
    setListening(true);
  }

  function stopVoice() {
    recogRef.current?.stop();
    setListening(false);
  }

  async function send(text = input) {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), from: 'user', text, time: new Date() };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setAiTyping(true);
    setResult(null);

    const r = await callAI(text);
    setAiTyping(false);

    const aiMsg = {
      id: Date.now() + 1,
      from: 'ai',
      text: `Based on your symptoms, I've analyzed the possible condition. Here's what I found:`,
      time: new Date(),
      hasResult: true
    };
    setMessages(m => [...m, aiMsg]);
    setResult(r);

    if (r.isEmergency) setTimeout(() => onEmergency(), 800);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 65px)', background: COLORS.bg }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg,${COLORS.ind} 0%,${COLORS.ind2} 100%)`,
        padding: '20px 20px 24px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', right: -30, top: -30, width: 140, height: 140, background: 'rgba(255,255,255,.06)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', right: 20, top: 10, width: 80, height: 80, background: 'rgba(255,255,255,.04)', borderRadius: '50%' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.6)', letterSpacing: 0.5, marginBottom: 4 }}>
            AI SYMPTOM CHECKER
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'white' }}>How are you feeling?</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,.7)', marginTop: 4 }}>
            Speak or type in {LANGUAGES[lang].native}
          </div>
        </div>
      </div>

      {/* Quick Suggestions */}
      <div style={{ padding: '12px 16px 0', overflowX: 'auto', display: 'flex', gap: 8, WebkitOverflowScrolling: 'touch' }}>
        {(SAMPLE_SYMPTOMS[LANGUAGES[lang].code] || SAMPLE_SYMPTOMS.en).slice(0, 3).map((s, i) => (
          <button
            key={i}
            onClick={() => send(s)}
            style={{
              background: COLORS.card,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 99,
              padding: '6px 14px',
              fontSize: 12,
              color: COLORS.muted,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              fontWeight: 400,
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((m, i) => (
          <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: m.from === 'user' ? 'flex-end' : 'flex-start', animation: `${m.from === 'user' ? 'slideLeft' : 'slideRight'} .3s ease both` }}>
            <div style={{
              maxWidth: '82%',
              padding: m.from === 'ai' ? '14px 16px' : '12px 16px',
              borderRadius: m.from === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              background: m.from === 'user' ? `linear-gradient(135deg,${COLORS.ind2},${COLORS.ind3})` : 'white',
              color: m.from === 'user' ? 'white' : COLORS.text,
              boxShadow: m.from === 'ai' ? '0 2px 12px rgba(0,0,0,.07)' : 'none',
              fontSize: 14,
              lineHeight: 1.6,
            }}>
              {m.text}
            </div>
            <div style={{ fontSize: 11, color: COLORS.light, marginTop: 3, marginLeft: 4, marginRight: 4 }}>
              {m.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}

        {aiTyping && (
          <div style={{ display: 'flex', alignItems: 'flex-start', animation: 'slideRight .3s ease both' }}>
            <div style={{
              background: COLORS.card,
              borderRadius: '20px 20px 20px 4px',
              padding: '14px 18px',
              boxShadow: '0 2px 12px rgba(0,0,0,.07)',
              display: 'flex',
              gap: 5,
              alignItems: 'center'
            }}>
              <AnimatedDots />
            </div>
          </div>
        )}

        {result && (
          <div style={{ animation: 'slideUp .4s ease both' }}>
            <Card style={{ border: `2px solid ${result.isEmergency ? COLORS.red : COLORS.ind3}40` }}>
              {/* Severity badge */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: result.isEmergency ? COLORS.redL : COLORS.indL,
                borderRadius: 99,
                padding: '4px 12px',
                marginBottom: 12
              }}>
                <div style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: result.isEmergency ? COLORS.red : COLORS.ind2,
                  animation: 'pulse 1.5s infinite'
                }} />
                <span style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: result.isEmergency ? COLORS.red : COLORS.ind2,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4
                }}>
                  {result.severity} — {result.isEmergency ? 'EMERGENCY' : 'Prediction'}
                </span>
              </div>

              <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>
                {result.disease}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <div style={{ flex: 1, height: 6, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    borderRadius: 99,
                    background: result.isEmergency ? `linear-gradient(90deg,${COLORS.red},#f97316)` : `linear-gradient(90deg,${COLORS.ind2},${COLORS.ind3})`,
                    '--w': `${result.confidence}%`,
                    width: `${result.confidence}%`,
                    animation: 'confBar .8s ease both'
                  }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: result.isEmergency ? COLORS.red : COLORS.ind2 }}>
                  {result.confidence}%
                </span>
              </div>

              <div style={{
                background: COLORS.bg,
                borderRadius: 12,
                padding: '12px 14px',
                marginBottom: 12,
                fontSize: 13,
                color: COLORS.text,
                lineHeight: 1.6
              }}>
                {result.advice}
              </div>

              {/* XAI toggle */}
              <button
                onClick={() => setShowXAI(v => !v)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'none',
                  border: 'none',
                  padding: '4px 0',
                  marginBottom: showXAI ? 12 : 0,
                  cursor: 'pointer'
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.muted }}>🔍 Why this prediction?</span>
                {showXAI ? <ChevronUp size={16} color={COLORS.muted} /> : <ChevronDown size={16} color={COLORS.muted} />}
              </button>

              {showXAI && (
                <div style={{ animation: 'slideUp .25s ease both', marginBottom: 12 }}>
                  {result.explanation.map((e, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: 12, color: COLORS.muted }}>{e.sym}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: e.col }}>{e.pct}%</span>
                      </div>
                      <div style={{ height: 5, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          background: e.col,
                          borderRadius: 99,
                          '--w': `${e.pct}%`,
                          width: `${e.pct}%`,
                          animation: 'confBar .7s ease both'
                        }} />
                      </div>
                    </div>
                  ))}
                  <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.muted, marginBottom: 6 }}>
                      OTHER POSSIBILITIES
                    </div>
                    {result.alternatives.map((a, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: COLORS.muted, padding: '3px 0' }}>
                        <span>{a.name}</span>
                        <span>{a.conf}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
                <Btn sm col={COLORS.teal} onClick={() => { }}>
                  <span>🏥</span> Find Hospital
                </Btn>
                <Btn sm col={COLORS.ind2} onClick={() => { }}>
                  <span>📞</span> Book Consult
                </Btn>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', background: COLORS.card, borderTop: `1px solid ${COLORS.border}`, paddingBottom: 16 }}>
        <div style={{ position: 'relative', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div style={{
            flex: 1,
            background: COLORS.bg,
            borderRadius: 20,
            padding: '10px 16px',
            border: `1.5px solid ${listening ? COLORS.ind2 : COLORS.border}`,
            transition: 'border .2s',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            {listening && <SpeechWaves />}
            {!listening && (
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder={`Type symptoms in ${LANGUAGES[lang].native}...`}
                style={{ flex: 1, background: 'none', border: 'none', fontSize: 14, color: COLORS.text }}
              />
            )}
          </div>

          <div style={{ position: 'relative', flexShrink: 0 }}>
            {listening && <div style={{
              position: 'absolute',
              inset: -4,
              borderRadius: '50%',
              border: `3px solid ${COLORS.ind2}`,
              animation: 'pulseRing 1.2s ease-out infinite'
            }} />}
            <button
              onClick={listening ? stopVoice : startVoice}
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: listening ? `linear-gradient(135deg,${COLORS.red},#f97316)` : `linear-gradient(135deg,${COLORS.ind},${COLORS.ind3})`,
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: listening ? `0 4px 20px ${COLORS.red}60` : `0 4px 20px ${COLORS.ind}60`,
                animation: listening ? 'pulse 1s infinite' : 'none',
              }}
            >
              <Mic size={20} color="white" />
            </button>
          </div>

          {input && !listening && (
            <button
              onClick={() => send()}
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: `linear-gradient(135deg,${COLORS.teal},${COLORS.green})`,
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 16px ${COLORS.teal}50`,
                flexShrink: 0,
              }}
            >
              <Send size={18} color="white" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
