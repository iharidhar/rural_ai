// Backend API base URL
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper to check backend connectivity
export async function checkBackendConnection() {
  try {
    const response = await fetch('http://localhost:5000/api/health', { 
      method: 'GET',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.ok;
  } catch (error) {
    console.error('Backend not accessible:', error);
    return false;
  }
}

// ===== USER AUTHENTICATION =====

// Register new user with encrypted data storage
export async function registerUser(userData) {
  try {
    const response = await fetch(`${API_BASE}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
      mode: 'cors'
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Registration failed');
    }
    
    return { success: true, userId: data.user_id, message: data.message };
  } catch (error) {
    console.error('Registration error:', error);
    
    // Provide detailed error messages
    if (error.message.includes('Failed to fetch')) {
      return { 
        success: false, 
        error: 'Cannot reach backend server. Make sure "python app.py" is running on port 5000.',
        isNetworkError: true
      };
    }
    
    return { success: false, error: error.message };
  }
}

// Login user by phone number
export async function loginUser(phone) {
  try {
    const response = await fetch(`${API_BASE}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
      mode: 'cors'
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }
    
    return { success: true, user: data.user, message: data.message };
  } catch (error) {
    console.error('Login error:', error);
    
    // Provide detailed error messages
    if (error.message.includes('Failed to fetch')) {
      return { 
        success: false, 
        error: 'Cannot reach backend server. Make sure "python app.py" is running on port 5000.',
        isNetworkError: true
      };
    }
    
    return { success: false, error: error.message };
  }
}

// Get decrypted user profile
export async function getUserProfile(userId) {
  try {
    const response = await fetch(`${API_BASE}/users/${userId}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch profile');
    }
    
    return { success: true, user: data };
  } catch (error) {
    console.error('Profile fetch error:', error);
    return { success: false, error: error.message };
  }
}

// Update user profile with encryption
export async function updateUserProfile(userId, userData) {
  try {
    const response = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Update failed');
    }
    
    return { success: true, user: data.user, message: data.message };
  } catch (error) {
    console.error('Profile update error:', error);
    return { success: false, error: error.message };
  }
}


// ===== AI DIAGNOSIS =====

// Call AI diagnosis from backend ML models
export async function callAI(symptoms) {
  try {
    // Call backend diagnose endpoint with ML models
    const response = await fetch(`${API_BASE}/diagnose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Diagnosis failed');
    }

    // Transform backend response to frontend format
    return {
      disease: data.disease || 'Unable to diagnose',
      confidence: data.confidence || 0,
      severity: data.severity || 'unknown',
      isEmergency: data.disease && /emergency|critical|cardiac|stroke|seizure|severe bleeding/i.test(data.disease),
      advice: data.advice || 'Please consult a healthcare provider',
      explanation: data.symptoms_breakdown || [],
      alternatives: data.alternative_diseases ? 
        data.alternative_diseases.map(d => ({ name: d.name, conf: d.confidence })) : 
        [],
      medicalAdvice: {
        immediate: data.advice || 'Rest and monitor symptoms',
        medications: data.recommended_medications || ['As per doctor advice'],
        activities: data.activities || 'Rest and stay hydrated',
        checkup: data.follow_up || 'Visit doctor if symptoms persist'
      },
      modelAgreement: data.models_agreement || [],
      allPredictions: data.all_predictions || {}
    };
  } catch (error) {
    console.error('Diagnosis API error:', error);
    
    // Fallback to local diagnosis if backend is not available
    return getDiagnosis(symptoms);
  }
}

// Get diagnosis from symptoms (local mock for fallback)
export async function getDiagnosis(text) {
  try {
    // Simulate API call delay
    await new Promise(r => setTimeout(r, 1200));

    // Emergency detection
    const isEmerg = /chest pain|heart attack|unconscious|seizure|stroke|cant breathe|severe|critical/i.test(text.toLowerCase());
    const hasHeadache = /headache|migraine|head pain/i.test(text.toLowerCase());
    const hasFever = /fever|high temp|temperature|burning/i.test(text.toLowerCase());
    const hasCough = /cough|coughing|throat|congestion/i.test(text.toLowerCase());

    // Determine diagnosis based on symptoms
    let disease = 'General Viral Infection';
    let severity = 'moderate';
    let advice = 'Rest completely. Drink 3-4 litres of fluids daily. Take paracetamol 500mg for fever every 6 hours. Visit a doctor if no improvement in 3 days.';
    let explanation = [];

    if (isEmerg) {
      disease = 'Possible Cardiac Emergency';
      severity = 'critical';
      advice = 'CALL 108 IMMEDIATELY. Do not move the patient. Chew aspirin 300mg if available and not allergic.';
      explanation = [
        { sym: 'Chest Pain', pct: 85, col: '#ef4444' },
        { sym: 'Breathing Issues', pct: 78, col: '#f97316' },
        { sym: 'Nausea', pct: 45, col: '#eab308' },
      ];
    } else if (hasFever && hasCough) {
      disease = 'Viral Influenza (Flu)';
      severity = 'moderate';
      explanation = [
        { sym: 'Fever', pct: 34, col: '#ef4444' },
        { sym: 'Cough', pct: 28, col: '#f97316' },
        { sym: 'Body ache', pct: 22, col: '#eab308' },
        { sym: 'Fatigue', pct: 16, col: '#84cc16' },
      ];
    } else if (hasHeadache) {
      disease = 'Migraine/Tension Headache';
      severity = 'mild';
      advice = 'Rest in a dark, quiet room. Apply cold compress. Take paracetamol 500mg. Avoid stress and maintain hydration.';
      explanation = [
        { sym: 'Headache', pct: 90, col: '#8b5cf6' },
        { sym: 'Visual sensitivity', pct: 40, col: '#6366f1' },
      ];
    }

    return {
      disease,
      confidence: isEmerg ? 93 : 87,
      severity,
      isEmergency: isEmerg,
      explanation,
      alternatives: [
        { name: 'Common Cold', conf: isEmerg ? 3 : 9 },
        { name: 'Bacterial Infection', conf: isEmerg ? 2 : 4 }
      ],
      advice,
      medicalAdvice: {
        immediate: advice,
        medications: ['Paracetamol 500mg', 'Vitamin C'],
        activities: 'Complete bed rest',
        checkup: 'If symptoms persist after 3 days'
      }
    };
  } catch (error) {
    console.error('Diagnosis error:', error);
    return {
      disease: 'Unable to diagnose',
      confidence: 0,
      advice: 'Please consult a healthcare provider',
      error: error.message
    };
  }
}

// Get health tips based on season and location
export function getHealthTips() {
  return [
    {
      title: 'Stay Hydrated',
      description: 'Drink at least 3-4 liters of water daily',
      icon: '💧'
    },
    {
      title: 'Practice Hand Hygiene',
      description: 'Wash hands frequently to prevent infections',
      icon: '🧼'
    },
    {
      title: 'Maintain Sleep Schedule',
      description: 'Get 7-8 hours of quality sleep daily',
      icon: '😴'
    },
    {
      title: 'Exercise Regularly',
      description: 'At least 30 minutes of physical activity daily',
      icon: '🏃'
    },
    {
      title: 'Eat Nutritious Food',
      description: 'Include fruits, vegetables, and protein',
      icon: '🥗'
    },
    {
      title: 'Monitor Blood Pressure',
      description: 'Check BP weekly, especially if over 40',
      icon: '📊'
    }
  ];
}

// Medication reminder helper
export function getMedicationReminders() {
  return [
    {
      id: 1,
      name: 'Paracetamol 500mg',
      time: '08:00 AM',
      status: 'pending'
    },
    {
      id: 2,
      name: 'Vitamin B Complex',
      time: '12:00 PM',
      status: 'taken'
    },
    {
      id: 3,
      name: 'Digestion Aid',
      time: '08:00 PM',
      status: 'pending'
    }
  ];
}

// ===== TRANSLATION =====

// Translate text between languages
export async function translateText(text, sourceLang, targetLang) {
  try {
    const response = await fetch(`${API_BASE}/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        sourceLang,
        targetLang
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Translation failed');
    }
    
    return { success: true, translated_text: data.translated_text };
  } catch (error) {
    console.error('Translation error:', error);
    return { success: false, error: error.message };
  }
}

// Detect language
export async function detectLanguage(text) {
  try {
    const response = await fetch(`${API_BASE}/detect-language`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Detection failed');
    }
    
    return { success: true, detected_lang: data.detected_lang };
  } catch (error) {
    console.error('Language detection error:', error);
    return { success: false, error: error.message };
  }
}

// ===== TEXT-TO-SPEECH =====

// Get text-to-speech audio
export async function getTextToSpeech(text, lang) {
  try {
    const response = await fetch(`${API_BASE}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang })
    });
    
    if (!response.ok) {
      throw new Error('TTS generation failed');
    }
    
    return { success: true, audio: response };
  } catch (error) {
    console.error('TTS error:', error);
    return { success: false, error: error.message };
  }
}

// ===== CONSULTATIONS =====

// Create new consultation
export async function createConsultation(userId, symptoms, diagnosis) {
  try {
    const response = await fetch(`${API_BASE}/consultations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        symptoms,
        diagnosis
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Consultation creation failed');
    }
    
    return { success: true, consultation_id: data.consultation_id };
  } catch (error) {
    console.error('Consultation creation error:', error);
    return { success: false, error: error.message };
  }
}

// Get user consultations
export async function getUserConsultations(userId) {
  try {
    const response = await fetch(`${API_BASE}/consultations/user/${userId}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch consultations');
    }
    
    return { success: true, consultations: data.consultations };
  } catch (error) {
    console.error('Consultations fetch error:', error);
    return { success: false, error: error.message };
  }
}

// Initialize doctor consultation with Jitsi meeting (duplicate removed - see below)
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// Format time
export function formatTime(date) {
  return new Date(date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Initialize doctor consultation with Jitsi meeting
export async function initConsultation(doctorId, mode = 'video') {
  try {
    // Try to call backend endpoint
    const token = localStorage.getItem('token');
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    
    const response = await fetch(`${baseURL}/api/consultations/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        doctor_id: doctorId,
        mode: mode
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.status === 'success') {
      return data.data;
    } else {
      throw new Error(data.message || 'Failed to start consultation');
    }
  } catch (error) {
    console.warn('Backend consultation API failed, using local meeting ID:', error.message);
    // Fallback: generate a local meeting ID for demo purposes
    return {
      meeting_id: `consult-${doctorId}-${Date.now()}`,
      doctor_id: doctorId,
      mode: mode,
      started_at: new Date().toISOString(),
      jitsi_config: {
        serverUrl: 'https://meet.jitsi.isplay.me',
        roomName: `consult-${doctorId}-${Date.now()}`,
        displayName: 'Patient'
      }
    };
  }
}

// End doctor consultation
export async function endConsultation(consultationData) {
  try {
    const response = await fetch('/api/consultations/end', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(consultationData)
    });

    if (!response.ok) {
      throw new Error('Failed to end consultation');
    }

    return await response.json();
  } catch (error) {
    console.error('Error ending consultation:', error);
    return { status: 'completed' };
  }
}