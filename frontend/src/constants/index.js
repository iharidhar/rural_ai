// Color palette
export const COLORS = {
  ind: '#312e81',
  ind2: '#4338ca',
  ind3: '#6366f1',
  indL: '#e0e7ff',
  amber: '#d97706',
  amberL: '#fef3c7',
  teal: '#0d9488',
  tealL: '#ccfbf1',
  green: '#059669',
  greenL: '#d1fae5',
  red: '#dc2626',
  redL: '#fee2e2',
  bg: '#faf8f5',
  card: '#ffffff',
  text: '#1c1917',
  muted: '#78716c',
  light: '#a8a29e',
  border: '#e7e5e4',
};

// Languages
export const LANGUAGES = [
  { name: 'English', native: 'English', code: 'en' },
  { name: 'Telugu', native: 'తెలుగు', code: 'te' },
  { name: 'Hindi', native: 'हिंदी', code: 'hi' },
  { name: 'Tamil', native: 'தமிழ்', code: 'ta' },
];

// Sample symptoms
export const SAMPLE_SYMPTOMS = {
  en: [
    "I have fever and cough",
    "Headache and body pain",
    "Chest pain and difficulty breathing",
    "Stomach ache and vomiting",
    "Dizziness and fatigue",
    "Rash or skin irritation"
  ],
  te: [
    "జ్వరం మరియు దగ్గు ఉంది",
    "తలనొప్పి మరియు ఒళ్ళు నొప్పి",
    "ఛాతీ నొప్పి మరియు శ్వాస తీసుకోవడం కష్టంగా ఉంది",
    "పొట్ట నొప్పి మరియు వాంతులు",
    "తిరుగుడు మరియు శక్తిలేమి",
    "త్వచం చిందట"
  ],
  hi: [
    "बुखार और खांसी है",
    "सिरदर्द और बदन दर्द",
    "सीने में दर्द और सांस लेने में तकलीफ",
    "पेट दर्द और उल्टी",
    "चक्कर आना और कमजोरी",
    "त्वचा पर चकत्ते"
  ],
  ta: [
    "காய்ச்சல் மற்றும் இருமல்",
    "தலைவலி மற்றும் உடல் வலி",
    "மார்பு வலி மற்றும் சுவாச கஷ்டம்",
    "வயிற்று வலி மற்றும் வாந்தி",
    "தலைச்சுற்றல் மற்றும் பலவீனம்",
    "தோல் வெடிப்பு"
  ],
};

// Doctors data
export const DOCTORS = [
  {
    id: 1,
    name: 'Dr. Priya Sharma',
    spec: 'General Physician',
    rating: 4.9,
    exp: '12',
    langs: ['Telugu', 'Hindi', 'English'],
    available: true,
    col: '#e0f2fe',
    abbr: 'PS',
    experience: '12 years experience in rural healthcare',
    phone: '9876543210'
  },
  {
    id: 2,
    name: 'Dr. Ravi Kumar',
    spec: 'Cardiologist',
    rating: 4.8,
    exp: '18',
    langs: ['Telugu', 'English'],
    available: false,
    col: '#ede9fe',
    abbr: 'RK',
    experience: '18 years specializing in heart care',
    phone: '9876543211'
  },
  {
    id: 3,
    name: 'Dr. Ananya Reddy',
    spec: 'Pediatrician',
    rating: 4.7,
    exp: '9',
    langs: ['Telugu', 'Tamil', 'English'],
    available: true,
    col: '#d1fae5',
    abbr: 'AR',
    experience: '9 years in child healthcare',
    phone: '9876543212'
  },
  {
    id: 4,
    name: 'Dr. Suresh Patel',
    spec: 'Orthopedic',
    rating: 4.6,
    exp: '15',
    langs: ['Hindi', 'English'],
    available: true,
    col: '#fce7f3',
    abbr: 'SP',
    experience: '15 years in bone and joint care',
    phone: '9876543213'
  },
  {
    id: 5,
    name: 'Dr. Meena Iyer',
    spec: 'Dermatologist',
    rating: 4.5,
    exp: '11',
    langs: ['Tamil', 'English'],
    available: false,
    col: '#fef3c7',
    abbr: 'MI',
    experience: '11 years in skin health',
    phone: '9876543214'
  },
];

// Hospitals/Health centers data
export const HOSPITALS = [
  {
    id: 1,
    name: 'AIIMS Rural Health Centre',
    type: 'Hospital',
    dist: '1.2 km',
    open: true,
    phone: '104',
    mx: 52,
    my: 38,
    col: '#312e81',
    beds: 50,
    services: 'Emergency, Surgery, ICU'
  },
  {
    id: 2,
    name: 'Primary Health Centre',
    type: 'PHC',
    dist: '0.8 km',
    open: true,
    phone: '108',
    mx: 70,
    my: 62,
    col: '#059669',
    beds: 20,
    services: 'Basic care, Vaccination'
  },
  {
    id: 3,
    name: 'Community Health Centre',
    type: 'CHC',
    dist: '3.5 km',
    open: true,
    phone: '112',
    mx: 28,
    my: 68,
    col: '#0d9488',
    beds: 30,
    services: 'General, Pediatrics, Obstetrics'
  },
  {
    id: 4,
    name: 'Jan Aushadhi Pharmacy',
    type: 'Pharmacy',
    dist: '0.3 km',
    open: false,
    phone: '',
    mx: 62,
    my: 77,
    col: '#d97706',
    beds: 0,
    services: 'Medicines, Supplements'
  },
  {
    id: 5,
    name: 'District Govt Hospital',
    type: 'Hospital',
    dist: '6.2 km',
    open: true,
    phone: '108',
    mx: 14,
    my: 22,
    col: '#312e81',
    beds: 100,
    services: 'All specialties, Emergency'
  },
];

export const SPECIALIZATIONS = ['All', 'General', 'Cardiology', 'Pediatrics', 'Orthopedic', 'Dermatology'];
export const HOSPITAL_TYPES = ['All', 'Hospital', 'PHC', 'CHC', 'Pharmacy'];

// Health history records
export const HEALTH_HISTORY = [
  {
    id: 1,
    date: '2024-04-15',
    symptom: 'Fever & Cough',
    diagnosis: 'Viral Influenza',
    doctor: 'Dr. Priya Sharma',
    status: 'Resolved'
  },
  {
    id: 2,
    date: '2024-03-22',
    symptom: 'Headache',
    diagnosis: 'Migraine',
    doctor: 'Dr. Ravi Kumar',
    status: 'Ongoing treatment'
  },
  {
    id: 3,
    date: '2024-02-10',
    symptom: 'Check-up',
    diagnosis: 'General Health Check',
    doctor: 'Dr. Priya Sharma',
    status: 'Completed'
  },
];

// Medications/Prescriptions
export const MEDICATIONS = [
  {
    id: 1,
    name: 'Paracetamol 500mg',
    dosage: '1 tablet',
    frequency: 'Every 6 hours',
    duration: '3 days',
    doctor: 'Dr. Priya Sharma',
    date: '2024-04-15'
  },
  {
    id: 2,
    name: 'Amoxicillin 250mg',
    dosage: '1 capsule',
    frequency: 'Three times daily',
    duration: '5 days',
    doctor: 'Dr. Priya Sharma',
    date: '2024-04-15'
  },
];

// Disease information database
export const DISEASE_INFO = {
  flu: {
    name: 'Viral Influenza (Flu)',
    duration: '3-7 days',
    treatment: 'Rest, fluids, antipyretics',
    preventive: 'Hygiene, vaccination',
    warning: 'Seek medical help if fever > 103°F persists'
  },
  cold: {
    name: 'Common Cold',
    duration: '7-10 days',
    treatment: 'Rest, fluids, steam inhalation',
    preventive: 'Hand hygiene, avoid crowds',
    warning: 'Monitor for secondary infections'
  }
};
