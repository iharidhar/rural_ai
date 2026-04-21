import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, Loader } from 'lucide-react';
import { COLORS, LANGUAGES } from '../constants/index.js';

export function VoiceProcessor({ onDiagnosis, langIdx = 0 }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [diagnosis, setDiagnosis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(null); // null | 'listening' | 'processing' | 'analyzing' | 'translating' | 'speaking'
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

  // Language codes for different APIs
  const langMap = {
    0: { name: 'English', code: 'en', voice: 'en-US' },
    1: { name: 'Telugu', code: 'te', voice: 'te-IN' },
    2: { name: 'Hindi', code: 'hi', voice: 'hi-IN' },
    3: { name: 'Tamil', code: 'ta', voice: 'ta-IN' }
  };

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = langMap[langIdx].code + '-IN';

      recognitionRef.current.onstart = () => {
        setStep('listening');
        setTranscript('');
      };

      recognitionRef.current.onresult = async (event) => {
        const finalTranscript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        
        setTranscript(finalTranscript);
        setStep('processing');
        
        // Process the transcript
        await processVoiceInput(finalTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setStep(null);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [langIdx]);

  // Start listening to user's voice
  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }
    setIsListening(false);
  };

  // Process voice input through pipeline
  const processVoiceInput = async (nativeText) => {
    try {
      setStep('processing');
      const langCode = langMap[langIdx].code;

      // Step 1: Detect language (if not the selected one)
      console.log('📝 Native Input:', nativeText, '(' + langCode + ')');

      // Step 2: Translate to English
      setStep('processing');
      const englishTranslation = await translateText(nativeText, langCode, 'en');
      console.log('🔤 English Translation:', englishTranslation);
      setTranslatedText(englishTranslation);

      // Step 3: Analyze with ML model
      setStep('analyzing');
      const diagnosisResult = await analyzeDiagnosis(englishTranslation);
      console.log('🏥 Diagnosis Result:', diagnosisResult);
      setDiagnosis(diagnosisResult);

      // Step 4: Translate result back to native language
      setStep('translating');
      const nativeResult = await translateText(diagnosisResult.advice, 'en', langCode);
      console.log('🔤 Native Result:', nativeResult);

      // Step 5: Speak out the result
      setStep('speaking');
      await speakText(nativeResult, langCode);

      setStep(null);
      if (onDiagnosis) {
        onDiagnosis({
          nativeInput: nativeText,
          englishInput: englishTranslation,
          diagnosis: diagnosisResult,
          nativeOutput: nativeResult
        });
      }
    } catch (error) {
      console.error('Voice processing error:', error);
      setStep(null);
    }
  };

  // Translate text using backend API
  const translateText = async (text, sourceLang, targetLang) => {
    try {
      const response = await fetch('http://localhost:5000/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sourceLang, targetLang })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      return data.translated_text;
    } catch (error) {
      console.error('Translation error:', error);
      return text; // Fallback to original text
    }
  };

  // Analyze diagnosis using ML model
  const analyzeDiagnosis = async (englishText) => {
    try {
      const response = await fetch('http://localhost:5000/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms: englishText })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      
      return data;
    } catch (error) {
      console.error('Diagnosis error:', error);
      return {
        disease: 'Unable to analyze',
        confidence: 0,
        advice: 'Please consult a doctor'
      };
    }
  };

  // Text-to-Speech using Web Speech API or backend
  const speakText = async (text, langCode) => {
    try {
      // Try Web Speech API first (browser native)
      if ('speechSynthesis' in window) {
        return new Promise((resolve) => {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = langMap[langIdx].voice;
          utterance.rate = 0.8; // Slower for clarity
          utterance.pitch = 1.0;
          utterance.volume = 1.0;

          utterance.onend = () => resolve();
          utterance.onerror = async () => {
            // Fallback to backend TTS
            await backendTTS(text, langCode);
            resolve();
          };

          window.speechSynthesis.speak(utterance);
        });
      }
    } catch (error) {
      console.error('TTS error:', error);
    }
  };

  // Backend TTS fallback
  const backendTTS = async (text, langCode) => {
    try {
      const response = await fetch('http://localhost:5000/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang: langCode })
      });

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.play();

      return new Promise((resolve) => {
        audio.onended = () => resolve();
      });
    } catch (error) {
      console.error('Backend TTS error:', error);
    }
  };

  return (
    <div style={{
      background: `linear-gradient(135deg, ${COLORS.ind2}, ${COLORS.teal})`,
      borderRadius: 20,
      padding: 24,
      color: 'white',
      textAlign: 'center'
    }}>
      {/* Title */}
      <div style={{ fontSize: 14, fontWeight: 600, opacity: 0.85, marginBottom: 4 }}>
        🎤 VOICE SYMPTOM CHECKER
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>
        Speak in {langMap[langIdx].name}
      </div>

      {/* Microphone Button */}
      <button
        onClick={isListening ? stopListening : startListening}
        style={{
          width: 100,
          height: 100,
          borderRadius: '50%',
          background: isListening ? '#ef4444' : 'rgba(255,255,255,0.25)',
          border: '3px solid white',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          margin: '0 auto 20px',
          fontSize: 40,
          transition: 'all 0.2s',
          animation: isListening ? 'pulse 1s infinite' : 'none'
        }}
      >
        {isListening ? <MicOff size={50} /> : <Mic size={50} />}
      </button>

      {/* Status Text */}
      <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 16 }}>
        {!step && 'Press mic to start speaking'}
        {step === 'listening' && '🎤 Listening... (Speak your symptoms)'}
        {step === 'processing' && '🔄 Processing voice...'}
        {step === 'analyzing' && '🏥 Analyzing symptoms...'}
        {step === 'translating' && '🔤 Translating results...'}
        {step === 'speaking' && '🔊 Speaking out results...'}
      </div>

      {/* Transcript Display */}
      {transcript && (
        <div style={{
          background: 'rgba(0,0,0,0.2)',
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
          fontSize: 13,
          lineHeight: 1.6
        }}>
          <div style={{ opacity: 0.7, marginBottom: 4 }}>📝 {langMap[langIdx].name} Input:</div>
          <div style={{ fontWeight: 600 }}>{transcript}</div>
        </div>
      )}

      {/* English Translation Display */}
      {translatedText && (
        <div style={{
          background: 'rgba(0,0,0,0.2)',
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
          fontSize: 13,
          lineHeight: 1.6
        }}>
          <div style={{ opacity: 0.7, marginBottom: 4 }}>🔤 English Translation:</div>
          <div style={{ fontWeight: 600 }}>{translatedText}</div>
        </div>
      )}

      {/* Diagnosis Display */}
      {diagnosis && (
        <div style={{
          background: 'rgba(0,0,0,0.2)',
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
          fontSize: 13,
          lineHeight: 1.6,
          textAlign: 'left'
        }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
            🏥 Diagnosis: {diagnosis.disease}
          </div>
          <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 8 }}>
            Confidence: {diagnosis.confidence}% | Severity: {diagnosis.severity}
          </div>
          <div style={{ fontSize: 12, lineHeight: 1.5 }}>
            💊 {diagnosis.advice}
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Loader size={20} style={{ animation: 'spin 1s linear infinite' }} />
          <span>Processing...</span>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7); }
          50% { box-shadow: 0 0 0 15px rgba(255, 255, 255, 0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
