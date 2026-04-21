
import { useState, useEffect, useRef } from "react";
import { Mic, Send, MapPin, Phone, Video, User, ChevronDown, ChevronUp, X, LogOut, Star, Globe, Navigation, Volume2, Clock, Plus, Check, Zap, Heart, AlertTriangle, Stethoscope, Building2, Pill, ArrowLeft, Bell, ChevronRight } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { callAI } from './src/utils/api.js';
import './src/i18n';

const STYLES = `
  @keyframes pulseRing{0%{transform:scale(1);opacity:.5}100%{transform:scale(2.6);opacity:0}}
  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
  @keyframes heartbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.28)}28%{transform:scale(1)}42%{transform:scale(1.28)}70%{transform:scale(1)}}
  @keyframes slideUp{from{transform:translateY(28px);opacity:0}to{transform:translateY(0);opacity:1}}
  @keyframes slideLeft{from{transform:translateX(32px);opacity:0}to{transform:translateX(0);opacity:1}}
  @keyframes slideRight{from{transform:translateX(-32px);opacity:0}to{transform:translateX(0);opacity:1}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
  @keyframes floatSlow{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-18px) rotate(5deg)}}
  @keyframes sosRing{0%{transform:scale(1);opacity:.6}100%{transform:scale(3.2);opacity:0}}
  @keyframes dot{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
  @keyframes waveBar{0%,100%{height:5px}50%{height:24px}}
  @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
  @keyframes ecgLine{0%{stroke-dashoffset:1000}100%{stroke-dashoffset:0}}
  @keyframes orb{0%,100%{transform:translate(0,0) scale(1);opacity:.12}50%{transform:translate(8px,-16px) scale(1.06);opacity:.22}}
  @keyframes shimmer{0%,100%{opacity:.5}50%{opacity:1}}
  @keyframes confBar{from{width:0}to{width:var(--w,60%)}}
  @keyframes popIn{0%{transform:scale(.7);opacity:0}80%{transform:scale(1.05)}100%{transform:scale(1);opacity:1}}
  @keyframes screenIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
  @keyframes screenOut{from{transform:translateX(0);opacity:1}to{transform:translateX(-60%);opacity:0}}
  @keyframes blobMove{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}50%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}}
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  ::-webkit-scrollbar{display:none}
  button{cursor:pointer;font-family:inherit;transition:transform .12s,opacity .12s}
  button:active{transform:scale(.96)!important;opacity:.85}
  input,textarea{font-family:inherit;outline:none}
`;

const C = {
  ind:'#312e81', ind2:'#4338ca', ind3:'#6366f1', indL:'#e0e7ff',
  amber:'#d97706', amberL:'#fef3c7',
  teal:'#0d9488', tealL:'#ccfbf1',
  green:'#059669', greenL:'#d1fae5',
  red:'#dc2626', redL:'#fee2e2',
  bg:'#faf8f5', card:'#ffffff',
  text:'#1c1917', muted:'#78716c', light:'#a8a29e', border:'#e7e5e4',
};

const LANGUAGES = [
  {code:'en',name:'English',native:'English'},
  {code:'hi',name:'Hindi',native:'हिंदी'},
  {code:'te',name:'Telugu',native:'తెలుగు'},
  {code:'ta',name:'Tamil',native:'தமிழ்'},
];

const SAMPLE_SYMPTOMS = {
  en:["I have fever and cough","Headache and body pain","Chest pain and difficulty breathing","Stomach ache and vomiting"],
  te:["జ్వరం మరియు దగ్గు ఉంది","తలనొప్పి మరియు ఒళ్ళు నొప్పి","ఛాతీ నొప్పి మరియు శ్వాస తీసుకోవడం కష్టంగా ఉంది","పొట్ట నొప్పి మరియు వాంతులు"],
  hi:["बुखार और खांसी है","सिरदर्द और बदन दर्द","सीने में दर्द और सांस लेने में तकलीफ","पेट दर्द और उल्टी"],
  ta:["காய்ச்சல் மற்றும் இருமல்","தலைவலி மற்றும் உடல் வலி","மார்பு வலி மற்றும் சுவாச கஷ்டம்","வயிற்று வலி மற்றும் வாந்தி"],
};

const DOCTORS = [
  {id:1,name:'Dr. Priya Sharma',spec:'General Physician',rating:4.9,exp:'12',langs:['Telugu','Hindi','English'],available:true,col:'#e0f2fe',abbr:'PS'},
  {id:2,name:'Dr. Ravi Kumar',spec:'Cardiologist',rating:4.8,exp:'18',langs:['Telugu','English'],available:false,col:'#ede9fe',abbr:'RK'},
  {id:3,name:'Dr. Ananya Reddy',spec:'Pediatrician',rating:4.7,exp:'9',langs:['Telugu','Tamil','English'],available:true,col:'#d1fae5',abbr:'AR'},
  {id:4,name:'Dr. Suresh Patel',spec:'Orthopedic',rating:4.6,exp:'15',langs:['Hindi','English'],available:true,col:'#fce7f3',abbr:'SP'},
  {id:5,name:'Dr. Meena Iyer',spec:'Dermatologist',rating:4.5,exp:'11',langs:['Tamil','English'],available:false,col:'#fef3c7',abbr:'MI'},
];

const HOSPITALS = [
  {id:1,name:'AIIMS Rural Health Centre',type:'Hospital',dist:'1.2 km',open:true,phone:'104',mx:52,my:38,col:'#312e81'},
  {id:2,name:'Primary Health Centre',type:'PHC',dist:'0.8 km',open:true,phone:'108',mx:70,my:62,col:'#059669'},
  {id:3,name:'Community Health Centre',type:'CHC',dist:'3.5 km',open:true,phone:'112',mx:28,my:68,col:'#0d9488'},
  {id:4,name:'Jan Aushadhi Pharmacy',type:'Pharmacy',dist:'0.3 km',open:false,phone:'',mx:62,my:77,col:'#d97706'},
  {id:5,name:'District Govt Hospital',type:'Hospital',dist:'6.2 km',open:true,phone:'108',mx:14,my:22,col:'#312e81'},
];

const SPECS = ['All','General','Cardiology','Pediatrics','Orthopedic','Dermatology'];
const HTYPES = ['All','Hospital','PHC','CHC','Pharmacy'];

/* ─── SHARED COMPONENTS ─────────────────────────────────── */

function Pill({children, active, onClick, col=C.ind2, small=false}) {
  return (
    <button onClick={onClick} style={{
      padding: small?'5px 12px':'7px 16px', borderRadius:99, border:'none',
      background: active ? col : 'white', color: active ? 'white' : C.muted,
      fontSize: small?11:13, fontWeight: active?600:400,
      boxShadow: active?`0 2px 8px ${col}50`:'0 0 0 1px '+C.border,
      transition:'all .2s', whiteSpace:'nowrap',
    }}>{children}</button>
  );
}

function Btn({children,onClick,col=C.ind2,full=false,sm=false,outline=false}) {
  return (
    <button onClick={onClick} style={{
      padding: sm?'8px 16px':'12px 20px', borderRadius:14, border: outline?`1.5px solid ${col}`:'none',
      background: outline?'transparent':col, color: outline?col:'white',
      fontSize: sm?12:14, fontWeight:600, width: full?'100%':'auto',
      boxShadow: outline?'none':`0 3px 12px ${col}40`,
      display:'flex', alignItems:'center', justifyContent:'center', gap:6,
    }}>{children}</button>
  );
}

function Card({children,style={},onClick}) {
  return (
    <div onClick={onClick} style={{
      background:C.card, borderRadius:20, padding:'16px',
      boxShadow:'0 1px 3px rgba(0,0,0,.06),0 4px 20px rgba(0,0,0,.06)',
      border:`1px solid ${C.border}`, ...style,
    }}>{children}</div>
  );
}

/* ─── LANDING / AUTH ─────────────────────────────────────── */

function LandingScreen({onEnter}) {
  const { t, i18n } = useTranslation();
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [authMode, setAuthMode] = useState(null); // null|login|register
  const [form, setForm] = useState({name:'',phone:'',emergencyContactPhone:'',emergencyContactRelation:'',blood:'A+',langIdx:0});
  const [step, setStep] = useState(0); // 0=form 1=otp 2=done
  const [otp, setOtp] = useState(['','','','']);
  const otpRefs = [useRef(),useRef(),useRef(),useRef()];
  const [loading, setLoading] = useState(false);

  // Update i18n language when form language changes
  useEffect(()=>{
    const selectedLang = LANGUAGES[form.langIdx];
    if (selectedLang && i18n.language !== selectedLang.code) {
      i18n.changeLanguage(selectedLang.code);
    }
  }, [form.langIdx, i18n]);

  async function handleSubmit() {
    setLoading(true);
    try {
      if (step === 0) {
        if (authMode === 'register') {
          if (!form.name || !form.phone || !form.emergencyContactPhone || !form.emergencyContactRelation) {
            alert(t('common.pleaseFillAllFields'));
            setLoading(false);
            return;
          }
        } else if (authMode === 'login') {
          if (!form.phone) {
            alert(t('common.pleaseEnterPhone'));
            setLoading(false);
            return;
          }
        }
        setStep(1);
        return;
      }
      
      // Step 1: Verify OTP (mock) and call API
      if (authMode === 'register') {
        const response = await fetch('http://localhost:5000/api/users/register', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            name: form.name,
            phone: form.phone,
            emergencyContactPhone: form.emergencyContactPhone,
            emergencyContactRelation: form.emergencyContactRelation,
            blood_type: form.blood,
            langIdx: form.langIdx
          })
        });
        const result = await response.json();
        if (response.ok) {
          onEnter({
            name: result.user.name,
            phone: result.user.phone,
            blood: result.user.blood_type || 'A+',
            lang: result.user.language || 0,
            userId: result.user._id,
            age: result.user.age,
            gender: result.user.gender,
            emergency_contact_phone: result.user.emergency_contact_phone,
            emergency_contact_relation: result.user.emergency_contact_relation,
            allergies: result.user.allergies
          });
        } else {
          alert(t('common.registrationFailed', { error: result.error }));
        }
      } else if (authMode === 'login') {
        const response = await fetch('http://localhost:5000/api/users/login', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({phone: form.phone})
        });
        const result = await response.json();
        if (response.ok) {
          onEnter({
            name: result.user.name,
            phone: result.user.phone,
            blood: result.user.blood_type || 'A+',
            lang: result.user.language || 0,
            userId: result.user._id,
            age: result.user.age,
            gender: result.user.gender,
            emergency_contact_phone: result.user.emergency_contact_phone,
            emergency_contact_relation: result.user.emergency_contact_relation,
            allergies: result.user.allergies
          });
        } else {
          alert(t('common.loginFailed', { error: result.error }));
        }
      }
    } catch (e) {
      alert(t('common.generalError', { error: e.message }));
    }
    setLoading(false);
  }

  function handleOtpChange(i,v){
    const o=[...otp]; o[i]=v.slice(-1); setOtp(o);
    if(v&&i<3) otpRefs[i+1].current?.focus();
  }

  if(authMode){
    return (
      <div style={{minHeight:'100vh',background:`linear-gradient(160deg,${C.ind} 0%,${C.ind2} 50%,#7c3aed 100%)`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'24px'}}>
        <button onClick={()=>{setAuthMode(null);setStep(0);}} style={{position:'absolute',top:20,left:20,color:'white',background:'rgba(255,255,255,.15)',border:'none',borderRadius:12,padding:'8px 14px',fontSize:14,display:'flex',alignItems:'center',gap:6}}>
          <ArrowLeft size={16}/> Back
        </button>
        <div style={{width:'100%',maxWidth:430,animation:'popIn .4s ease both'}}>
          <Card>
            <div style={{textAlign:'center',marginBottom:24}}>
              <div style={{fontSize:36,marginBottom:8}}>🩺</div>
              <div style={{fontSize:20,fontWeight:700,color:C.text}}>{t(`landing.${authMode==='login'?'welcome':'createAccount'}`)}</div>
              <div style={{fontSize:13,color:C.muted,marginTop:4}}>{t('landing.title')}</div>
            </div>

            {authMode==='register'&&step===0&&(<>
              <div style={{marginBottom:12}}>
                <label style={{fontSize:12,fontWeight:600,color:C.muted,display:'block',marginBottom:6}}>{t('landing.fullName')}</label>
                <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                  placeholder={t('landing.enterName')}
                  style={{width:'100%',padding:'12px 14px',borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:14,background:'#faf8f5'}}/>
              </div>
              <div style={{marginBottom:12}}>
                <label style={{fontSize:12,fontWeight:600,color:C.muted,display:'block',marginBottom:6}}>{t('landing.phoneNumber')}</label>
                <input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}
                  placeholder={t('landing.enterPhone')} type="tel"
                  style={{width:'100%',padding:'12px 14px',borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:14,background:'#faf8f5'}}/>
              </div>
              <div style={{marginBottom:12}}>
                <label style={{fontSize:12,fontWeight:600,color:C.muted,display:'block',marginBottom:6}}>{t('landing.emergencyPhone')}</label>
                <input value={form.emergencyContactPhone} onChange={e=>setForm(f=>({...f,emergencyContactPhone:e.target.value}))}
                  placeholder={t('landing.enterEmergencyPhone')} type="tel"
                  style={{width:'100%',padding:'12px 14px',borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:14,background:'#faf8f5'}}/>
              </div>
              <div style={{marginBottom:12}}>
                <label style={{fontSize:12,fontWeight:600,color:C.muted,display:'block',marginBottom:6}}>{t('landing.emergencyRelation')}</label>
                <input value={form.emergencyContactRelation} onChange={e=>setForm(f=>({...f,emergencyContactRelation:e.target.value}))}
                  placeholder={t('landing.enterRelation')}
                  style={{width:'100%',padding:'12px 14px',borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:14,background:'#faf8f5'}}/>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:12}}>
                <div>
                  <label style={{fontSize:12,fontWeight:600,color:C.muted,display:'block',marginBottom:6}}>{t('landing.bloodType')}</label>
                  <select value={form.blood} onChange={e=>setForm(f=>({...f,blood:e.target.value}))}
                    style={{width:'100%',padding:'12px 10px',borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:14,background:'#faf8f5'}}>
                    {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b=><option key={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{fontSize:12,fontWeight:600,color:C.muted,display:'block',marginBottom:6}}>{t('landing.language')}</label>
                  <select value={form.langIdx} onChange={e=>setForm(f=>({...f,langIdx:+e.target.value}))}
                    style={{width:'100%',padding:'12px 10px',borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:14,background:'#faf8f5'}}>
                    {LANGUAGES.map((l,i)=><option key={l.code} value={i}>{l.native}</option>)}
                  </select>
                </div>
              </div>
            </>)}

            {(authMode==='login'&&step===0)&&(
              <div style={{marginBottom:12}}>
                <label style={{fontSize:12,fontWeight:600,color:C.muted,display:'block',marginBottom:6}}>{t('landing.phoneNumber')}</label>
                <input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}
                  placeholder={t('landing.enterPhone')} type="tel"
                  style={{width:'100%',padding:'12px 14px',borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:14,background:'#faf8f5'}}/>
              </div>
            )}

            {step===1&&(
              <div style={{animation:'slideUp .3s both'}}>
                <div style={{textAlign:'center',marginBottom:20}}>
                  <div style={{fontSize:13,color:C.muted}}>OTP sent to <strong>{form.phone}</strong></div>
                </div>
                <div style={{display:'flex',gap:12,justifyContent:'center',marginBottom:8}}>
                  {otp.map((v,i)=>(
                    <input key={i} ref={otpRefs[i]} value={v} onChange={e=>handleOtpChange(i,e.target.value)}
                      maxLength={1} type="tel"
                      style={{width:52,height:56,textAlign:'center',fontSize:22,fontWeight:700,borderRadius:14,border:`2px solid ${v?C.ind2:C.border}`,background:'#faf8f5',color:C.ind2,transition:'border .2s'}}/>
                  ))}
                </div>
                <div style={{textAlign:'center',marginBottom:16}}>
                  <button style={{fontSize:13,color:C.ind2,background:'none',border:'none'}}>{t('landing.resendOTP')}</button>
                </div>
              </div>
            )}

            <Btn onClick={handleSubmit} full col={C.ind2}>
              {loading ? <div style={{width:18,height:18,border:'2.5px solid rgba(255,255,255,.3)',borderTopColor:'white',borderRadius:'50%',animation:'spin .6s linear infinite'}}/> :
                step===1 ? t('landing.verifyAndComplete') : t(`landing.${authMode==='login'?'sendOTP':'createAccountBtn'}`)}
            </Btn>

            <div style={{textAlign:'center',marginTop:14}}>
              <button onClick={()=>setAuthMode(authMode==='login'?'register':'login')}
                style={{fontSize:13,color:C.ind2,background:'none',border:'none',fontWeight:500}}>
                {t(`landing.${authMode==='login'?'newUser':'alreadyHaveAccount'}`)}
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div style={{minHeight:'100vh',background:`linear-gradient(160deg,${C.ind} 0%,${C.ind2} 55%,#7c3aed 100%)`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'32px 24px',overflow:'hidden',position:'relative'}}>
      {/* animated orbs */}
      {[
        {size:220,x:'10%',y:'5%',delay:0,col:'rgba(255,255,255,.07)'},
        {size:160,x:'70%',y:'10%',delay:1.2,col:'rgba(245,158,11,.08)'},
        {size:100,x:'5%',y:'65%',delay:.6,col:'rgba(167,139,250,.1)'},
        {size:140,x:'75%',y:'65%',delay:1.8,col:'rgba(255,255,255,.05)'},
      ].map((o,i)=>(
        <div key={i} style={{position:'absolute',width:o.size,height:o.size,background:o.col,borderRadius:'60% 40% 30% 70%/60% 30% 70% 40%',left:o.x,top:o.y,animation:`orb ${4+i*.5}s ease-in-out ${o.delay}s infinite`,animationDelay:`${o.delay}s`}}/>
      ))}

      {/* ECG line */}
      <svg style={{position:'absolute',bottom:80,width:'100%',opacity:.2}} height={60} viewBox="0 0 400 60">
        <polyline fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"
          style={{strokeDasharray:1000,animation:'ecgLine 3s ease-in-out infinite'}}
          points="0,30 40,30 50,30 60,5 70,55 80,30 90,30 130,30 140,30 150,10 160,50 170,30 180,30 220,30 230,30 240,15 250,45 260,30 270,30 310,30 320,30 330,8 340,52 350,30 360,30 400,30"/>
      </svg>

      <div style={{textAlign:'center',zIndex:1,maxWidth:430}}>
        <div style={{fontSize:72,animation:'heartbeat 2.4s ease-in-out infinite',display:'block',marginBottom:8}}>🩺</div>

        <div style={{fontSize:36,fontWeight:800,color:'white',letterSpacing:-1,lineHeight:1.1,animation:'slideUp .6s ease both'}}>
          RuralCare AI
        </div>
        <div style={{fontSize:16,color:'rgba(255,255,255,.75)',marginTop:8,marginBottom:4,animation:'slideUp .7s ease both'}}>
          Smart Health Assistant for Rural India
        </div>
        <div style={{display:'flex',gap:6,justifyContent:'center',flexWrap:'wrap',marginTop:16,marginBottom:40,animation:'slideUp .8s ease both'}}>
          {LANGUAGES.map(l=>(
            <span key={l.code} style={{background:'rgba(255,255,255,.15)',backdropFilter:'blur(8px)',color:'white',padding:'5px 14px',borderRadius:99,fontSize:13,fontWeight:500,border:'1px solid rgba(255,255,255,.2)'}}>
              {l.native}
            </span>
          ))}
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:12,animation:'slideUp .9s ease both',maxWidth:430,margin:'0 auto'}}>
          <Btn onClick={()=>setAuthMode('register')} full>
            <Plus size={16}/> Get Started — It's Free
          </Btn>
          <Btn onClick={()=>setAuthMode('login')} full col="rgba(255,255,255,.15)" outline>
            Already have an account
          </Btn>
        </div>

        <button onClick={()=>setShowDisclaimer(true)}
          style={{marginTop:24,fontSize:12,color:'rgba(255,255,255,.5)',background:'none',border:'none',textDecoration:'underline',animation:'slideUp 1s ease both'}}>
          Medical Disclaimer — Please Read
        </button>
      </div>

      {showDisclaimer&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.6)',display:'flex',alignItems:'flex-end',zIndex:200,animation:'fadeIn .2s'}}>
          <div style={{background:C.card,borderRadius:'24px 24px 0 0',padding:24,width:'100%',maxHeight:'60vh',overflowY:'auto',animation:'slideUp .3s'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <div style={{fontWeight:700,fontSize:17,color:C.text}}>⚕️ Medical Disclaimer</div>
              <button onClick={()=>setShowDisclaimer(false)} style={{background:C.border,border:'none',borderRadius:8,padding:'4px 10px'}}>
                <X size={16} color={C.muted}/>
              </button>
            </div>
            <div style={{fontSize:13,color:C.muted,lineHeight:1.8}}>
              RuralCare AI is an <strong>AI-powered health information tool</strong> and is NOT a substitute for professional medical advice, diagnosis, or treatment.<br/><br/>
              The symptom analysis provided is based on machine learning models trained on medical datasets and is intended to guide users toward seeking appropriate care — not to replace it.<br/><br/>
              <strong>Always consult a qualified healthcare professional</strong> for any medical condition. In case of emergency, call <strong>108 (Ambulance)</strong> or <strong>112 (Emergency)</strong> immediately.<br/><br/>
              By using RuralCare AI, you acknowledge that the predictions are informational only and that Anthropic/developers bear no medical liability.
            </div>
            <div style={{marginTop:20}}>
              <Btn onClick={()=>setShowDisclaimer(false)} full>I Understand, Continue</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── CHAT SCREEN ────────────────────────────────────────── */

function ChatScreen({lang,user,onEmergency}) {
  const { t } = useTranslation();
  const [messages,setMessages]=useState([
    {id:0,from:'ai',text:t('chat.greeting', { name: user?.name || '', language: LANGUAGES[lang].native }),time:new Date()}
  ]);
  const [input,setInput]=useState('');
  const [listening,setListening]=useState(false);
  const [aiTyping,setAiTyping]=useState(false);
  const [result,setResult]=useState(null);
  const [showXAI,setShowXAI]=useState(false);
  const scrollRef=useRef();
  const recogRef=useRef(null);

  useEffect(()=>{
    if(scrollRef.current) scrollRef.current.scrollTop=scrollRef.current.scrollHeight;
  },[messages,aiTyping]);

  function startVoice(){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){alert('Voice not supported in this browser. Please type your symptoms.');return;}
    const r=new SR(); recogRef.current=r;
    r.lang=LANGUAGES[lang].code+'-IN';
    r.continuous=false; r.interimResults=false;
    r.onresult=e=>{setInput(e.results[0][0].transcript); setListening(false);};
    r.onerror=()=>setListening(false);
    r.onend=()=>setListening(false);
    r.start(); setListening(true);
  }

  function stopVoice(){
    recogRef.current?.stop(); setListening(false);
  }

  async function send(text=input){
    if(!text.trim()) return;
    const userMsg={id:Date.now(),from:'user',text,time:new Date()};
    setMessages(m=>[...m,userMsg]); setInput(''); setAiTyping(true); setResult(null);
    const r=await callAI(text);
    setAiTyping(false);
    const aiMsg={id:Date.now()+1,from:'ai',text:`Based on your symptoms, I've analyzed the possible condition. Here's what I found:`,time:new Date(),hasResult:true};
    setMessages(m=>[...m,aiMsg]);
    setResult(r);
    if(r.isEmergency) setTimeout(()=>onEmergency(),800);
  }

  function SpeechWaves(){
    return(
      <div style={{display:'flex',gap:3,alignItems:'center',height:28}}>
        {[1,.6,.9,.5,.8,.4,.7,.6,.95,.5].map((h,i)=>(
          <div key={i} style={{width:3,borderRadius:2,background:'white',height:4+h*20,
            animation:`waveBar .6s ease-in-out ${i*.06}s infinite`}}/>
        ))}
      </div>
    );
  }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'calc(100vh - 65px)',background:C.bg}}>
      {/* Header */}
      <div style={{background:`linear-gradient(135deg,${C.ind} 0%,${C.ind2} 100%)`,padding:'20px 20px 24px',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',right:-30,top:-30,width:140,height:140,background:'rgba(255,255,255,.06)',borderRadius:'50%'}}/>
        <div style={{position:'absolute',right:20,top:10,width:80,height:80,background:'rgba(255,255,255,.04)',borderRadius:'50%'}}/>
        <div style={{position:'relative',zIndex:1}}>
          <div style={{fontSize:12,fontWeight:600,color:'rgba(255,255,255,.6)',letterSpacing:.5,marginBottom:4}}>{t('chat.title')}</div>
          <div style={{fontSize:22,fontWeight:700,color:'white'}}>{t('chat.feeling', { name: user?.name || 'User' })}</div>
          <div style={{fontSize:13,color:'rgba(255,255,255,.7)',marginTop:4}}>{t('chat.speakOrType', { language: LANGUAGES[lang].native, name: user?.name || 'User' })}</div>
        </div>
      </div>

      {/* Suggestions */}
      <div style={{padding:'12px 16px 0',overflowX:'auto',display:'flex',gap:8,WebkitOverflowScrolling:'touch'}}>
        {(SAMPLE_SYMPTOMS[LANGUAGES[lang].code]||SAMPLE_SYMPTOMS.en).slice(0,3).map((s,i)=>(
          <button key={i} onClick={()=>send(s)} style={{
            background:C.card,border:`1px solid ${C.border}`,borderRadius:99,padding:'6px 14px',
            fontSize:12,color:C.muted,whiteSpace:'nowrap',flexShrink:0,fontWeight:400,
          }}>{s}</button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{flex:1,overflowY:'auto',padding:'16px',display:'flex',flexDirection:'column',gap:12}}>
        {messages.map((m,i)=>(
          <div key={m.id} style={{display:'flex',flexDirection:'column',alignItems:m.from==='user'?'flex-end':'flex-start',animation:`${m.from==='user'?'slideLeft':'slideRight'} .3s ease both`}}>
            <div style={{
              maxWidth:'82%',padding:m.from==='ai'?'14px 16px':'12px 16px',borderRadius:m.from==='user'?'20px 20px 4px 20px':'20px 20px 20px 4px',
              background:m.from==='user'?`linear-gradient(135deg,${C.ind2},${C.ind3})`:'white',
              color:m.from==='user'?'white':C.text,
              boxShadow:m.from==='ai'?'0 2px 12px rgba(0,0,0,.07)':'none',
              fontSize:14,lineHeight:1.6,
            }}>
              {m.text}
            </div>
            <div style={{fontSize:11,color:C.light,marginTop:3,marginLeft:4,marginRight:4}}>
              {m.time.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
            </div>
          </div>
        ))}

        {aiTyping&&(
          <div style={{display:'flex',alignItems:'flex-start',animation:'slideRight .3s ease both'}}>
            <div style={{background:C.card,borderRadius:'20px 20px 20px 4px',padding:'14px 18px',
              boxShadow:'0 2px 12px rgba(0,0,0,.07)',display:'flex',gap:5,alignItems:'center'}}>
              {[0,.15,.3].map(d=>(
                <div key={d} style={{width:7,height:7,borderRadius:'50%',background:C.ind3,
                  animation:`dot .6s ease-in-out ${d}s infinite`}}/>
              ))}
            </div>
          </div>
        )}

        {result&&(
          <div style={{animation:'slideUp .4s ease both'}}>
            <Card style={{border:`2px solid ${result.isEmergency?C.red:C.ind3}40`}}>
              {/* Severity badge */}
              <div style={{display:'inline-flex',alignItems:'center',gap:5,background:result.isEmergency?C.redL:C.indL,borderRadius:99,padding:'4px 12px',marginBottom:12}}>
                <div style={{width:7,height:7,borderRadius:'50%',background:result.isEmergency?C.red:C.ind2,animation:'pulse 1.5s infinite'}}/>
                <span style={{fontSize:12,fontWeight:600,color:result.isEmergency?C.red:C.ind2,textTransform:'uppercase',letterSpacing:.4}}>
                  {result.severity} — {result.isEmergency?'EMERGENCY':'Prediction'}
                </span>
              </div>

              <div style={{fontSize:20,fontWeight:700,color:C.text,marginBottom:4}}>{result.disease}</div>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:16}}>
                <div style={{flex:1,height:6,background:'#f1f5f9',borderRadius:99,overflow:'hidden'}}>
                  <div style={{height:'100%',borderRadius:99,background:result.isEmergency?`linear-gradient(90deg,${C.red},#f97316)`:`linear-gradient(90deg,${C.ind2},${C.ind3})`,
                    '--w':`${result.confidence}%`,width:`${result.confidence}%`,animation:'confBar .8s ease both'}}/>
                </div>
                <span style={{fontSize:13,fontWeight:700,color:result.isEmergency?C.red:C.ind2}}>{result.confidence}%</span>
              </div>

              <div style={{background:C.bg,borderRadius:12,padding:'12px 14px',marginBottom:12,fontSize:13,color:C.text,lineHeight:1.6}}>
                {result.advice}
              </div>

              {/* XAI toggle */}
              <button onClick={()=>setShowXAI(v=>!v)} style={{width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center',background:'none',border:'none',padding:'4px 0',marginBottom:showXAI?12:0}}>
                <span style={{fontSize:13,fontWeight:600,color:C.muted}}>🔍 Why this prediction?</span>
                {showXAI?<ChevronUp size={16} color={C.muted}/>:<ChevronDown size={16} color={C.muted}/>}
              </button>

              {showXAI&&(
                <div style={{animation:'slideUp .25s ease both',marginBottom:12}}>
                  {result.explanation.map((e,i)=>(
                    <div key={i} style={{marginBottom:8}}>
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}>
                        <span style={{fontSize:12,color:C.muted}}>{e.sym}</span>
                        <span style={{fontSize:12,fontWeight:600,color:e.col}}>{e.pct}%</span>
                      </div>
                      <div style={{height:5,background:'#f1f5f9',borderRadius:99,overflow:'hidden'}}>
                        <div style={{height:'100%',background:e.col,borderRadius:99,'--w':`${e.pct}%`,width:`${e.pct}%`,animation:'confBar .7s ease both'}}/>
                      </div>
                    </div>
                  ))}
                  <div style={{marginTop:10}}>
                    <div style={{fontSize:11,fontWeight:600,color:C.muted,marginBottom:6}}>OTHER POSSIBILITIES</div>
                    {result.alternatives.map((a,i)=>(
                      <div key={i} style={{display:'flex',justifyContent:'space-between',fontSize:12,color:C.muted,padding:'3px 0'}}>
                        <span>{a.name}</span><span>{a.conf}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:4}}>
                <Btn sm col={C.teal} onClick={()=>{}}>
                  <Building2 size={13}/> {t('hospitals.findHospital')}
                </Btn>
                <Btn sm col={C.ind2} onClick={()=>{}}>
                  <Video size={13}/> {t('hospitals.bookConsult')}
                </Btn>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{padding:'12px 16px',background:C.card,borderTop:`1px solid ${C.border}`,paddingBottom:16}}>
        <div style={{position:'relative',display:'flex',gap:10,alignItems:'flex-end'}}>
          <div style={{flex:1,background:C.bg,borderRadius:20,padding:'10px 16px',border:`1.5px solid ${listening?C.ind2:C.border}`,transition:'border .2s',display:'flex',alignItems:'center',gap:8}}>
            {listening&&<SpeechWaves/>}
            {!listening&&(
              <input value={input} onChange={e=>setInput(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&send()}
                placeholder={t('chat.placeholder', { name: user?.name || 'User' })}
                style={{flex:1,background:'none',border:'none',fontSize:14,color:C.text}}/>
            )}
          </div>

          {/* Mic button */}
          <div style={{position:'relative',flexShrink:0}}>
            {listening&&<div style={{position:'absolute',inset:-4,borderRadius:'50%',border:`3px solid ${C.ind2}`,animation:'pulseRing 1.2s ease-out infinite'}}/>}
            <button onClick={listening?stopVoice:startVoice} style={{
              width:48,height:48,borderRadius:'50%',
              background:listening?`linear-gradient(135deg,${C.red},#f97316)`:`linear-gradient(135deg,${C.ind},${C.ind3})`,
              border:'none',display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:listening?`0 4px 20px ${C.red}60`:`0 4px 20px ${C.ind}60`,
              animation:listening?'pulse 1s infinite':'none',
            }}>
              <Mic size={20} color="white"/>
            </button>
          </div>

          {input&&!listening&&(
            <button onClick={()=>send()} style={{width:48,height:48,borderRadius:'50%',background:`linear-gradient(135deg,${C.teal},${C.green})`,border:'none',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 4px 16px ${C.teal}50`,flexShrink:0}}>
              <Send size={18} color="white"/>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── HOSPITALS SCREEN ───────────────────────────────────── */

function HospitalsScreen(){
  const { t } = useTranslation();
  const [filter,setFilter]=useState('All');
  const [selected,setSelected]=useState(null);
  const filtered=filter==='All'?HOSPITALS:HOSPITALS.filter(h=>h.type===filter);

  return(
    <div style={{height:'calc(100vh - 65px)',display:'flex',flexDirection:'column',background:C.bg}}>
      <div style={{background:`linear-gradient(135deg,${C.teal},${C.green})`,padding:'20px 20px 24px'}}>
        <div style={{fontSize:12,fontWeight:600,color:'rgba(255,255,255,.65)',letterSpacing:.5,marginBottom:4}}>{t('hospitals.nearbyFacilities')}</div>
        <div style={{fontSize:22,fontWeight:700,color:'white'}}>{t('hospitals.hospitalsClinics')}</div>
        <div style={{display:'flex',alignItems:'center',gap:6,marginTop:6}}>
          <div style={{width:8,height:8,borderRadius:'50%',background:'#a7f3d0',animation:'pulse 2s infinite'}}/>
          <span style={{fontSize:13,color:'rgba(255,255,255,.8)'}}>{t('landing.liveLocation')}</span>
        </div>
      </div>

      {/* SVG Map */}
      <div style={{margin:'16px 16px 0',borderRadius:20,overflow:'hidden',position:'relative',boxShadow:'0 4px 20px rgba(0,0,0,.12)'}}>
        <svg width="100%" viewBox="0 0 100 90" style={{display:'block',background:'#e8f5e9'}}>
          {/* Roads */}
          <line x1="0" y1="50" x2="100" y2="50" stroke="#c8e6c9" strokeWidth="4"/>
          <line x1="50" y1="0" x2="50" y2="90" stroke="#c8e6c9" strokeWidth="4"/>
          <line x1="0" y1="25" x2="100" y2="25" stroke="#dcedc8" strokeWidth="2.5"/>
          <line x1="25" y1="0" x2="25" y2="90" stroke="#dcedc8" strokeWidth="2"/>
          <line x1="75" y1="0" x2="75" y2="90" stroke="#dcedc8" strokeWidth="2"/>
          {/* Buildings */}
          {[[5,5,8,6],[15,55,6,5],[35,35,7,6],[60,15,9,7],[80,70,6,5],[88,30,5,6],[40,78,8,5]].map(([x,y,w,h],i)=>(
            <rect key={i} x={x} y={y} width={w} height={h} rx={0.5} fill="#b2dfdb" opacity={.7}/>
          ))}
          {/* User location */}
          <circle cx="50" cy="50" r="4" fill={C.ind2} opacity={.2} style={{animation:'pulseRing 2s infinite'}}/>
          <circle cx="50" cy="50" r="3.5" fill="white" stroke={C.ind2} strokeWidth="2"/>
          <circle cx="50" cy="50" r="1.5" fill={C.ind2}/>
          <text x="50" y="46" textAnchor="middle" fontSize="3" fill={C.ind2} fontWeight="bold">YOU</text>
          {/* Hospital markers */}
          {HOSPITALS.map(h=>(
            <g key={h.id} onClick={()=>setSelected(selected?.id===h.id?null:h)} style={{cursor:'pointer'}}>
              <circle cx={h.mx} cy={h.my} r="5" fill={selected?.id===h.id?'white':h.col} stroke={h.col} strokeWidth={selected?.id===h.id?"2":"0"}/>
              <text x={h.mx} y={h.my+1} textAnchor="middle" fontSize="4.5" dominantBaseline="middle">
                {h.type==='Pharmacy'?'💊':h.type==='Hospital'?'🏥':'🏪'}
              </text>
              {selected?.id===h.id&&(
                <text x={h.mx} y={h.my-8} textAnchor="middle" fontSize="2.5" fill={C.text} fontWeight="bold">{h.name.split(' ').slice(0,2).join(' ')}</text>
              )}
            </g>
          ))}
        </svg>
        {selected&&(
          <div style={{position:'absolute',bottom:0,left:0,right:0,background:'white',borderRadius:'20px 20px 0 0',padding:'14px 16px',animation:'slideUp .2s ease',boxShadow:'0 -4px 20px rgba(0,0,0,.1)'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div>
                <div style={{fontWeight:600,fontSize:14,color:C.text}}>{selected.name}</div>
                <div style={{fontSize:12,color:C.muted,marginTop:2}}>{selected.dist} away</div>
              </div>
              <div style={{display:'flex',gap:8}}>
                {selected.phone&&<Btn sm col={C.green}><Phone size={12}/></Btn>}
                <Btn sm col={C.ind2}><Navigation size={12}/></Btn>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div style={{padding:'12px 16px 8px',display:'flex',gap:8,overflowX:'auto'}}>
        {HTYPES.map(t=><Pill key={t} active={filter===t} onClick={()=>setFilter(t)} small>{t}</Pill>)}
      </div>

      {/* List */}
      <div style={{flex:1,overflowY:'auto',padding:'0 16px 16px',display:'flex',flexDirection:'column',gap:10}}>
        {filtered.map((h,i)=>(
          <Card key={h.id} style={{animation:`slideUp .3s ease ${i*.07}s both`,padding:'14px 16px'}}>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div style={{width:44,height:44,borderRadius:14,background:h.col+'25',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>
                {h.type==='Pharmacy'?'💊':h.type==='Hospital'?'🏥':'🏪'}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:14,color:C.text,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{h.name}</div>
                <div style={{display:'flex',alignItems:'center',gap:8,marginTop:3,flexWrap:'wrap'}}>
                  <span style={{fontSize:11,background:h.col+'22',color:h.col,padding:'2px 8px',borderRadius:99,fontWeight:600}}>{h.type}</span>
                  <span style={{fontSize:11,color:C.muted,display:'flex',alignItems:'center',gap:3}}>
                    <MapPin size={10}/>{h.dist}
                  </span>
                  <span style={{fontSize:11,fontWeight:600,color:h.open?C.green:C.red}}>
                    {h.open?t('hospitals.open'):t('hospitals.closed')}
                  </span>
                </div>
              </div>
              <div style={{display:'flex',gap:6,flexShrink:0}}>
                {h.phone&&(
                  <button style={{width:36,height:36,borderRadius:10,background:C.greenL,border:'none',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <Phone size={15} color={C.green}/>
                  </button>
                )}
                <button style={{width:36,height:36,borderRadius:10,background:C.indL,border:'none',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <Navigation size={15} color={C.ind2}/>
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ─── CONSULT SCREEN ─────────────────────────────────────── */

function ConsultScreen(){
  const { t } = useTranslation();
  const [spec,setSpec]=useState('All');
  const [calling,setCalling]=useState(null);
  const filtered=spec==='All'?DOCTORS:DOCTORS.filter(d=>d.spec.includes(spec.replace('ics','').replace('ogy','')));

  return(
    <div style={{height:'calc(100vh - 65px)',display:'flex',flexDirection:'column',background:C.bg}}>
      <div style={{background:`linear-gradient(135deg,#7c3aed,${C.ind2})`,padding:'20px 20px 24px'}}>
        <div style={{fontSize:12,fontWeight:600,color:'rgba(255,255,255,.65)',letterSpacing:.5,marginBottom:4}}>{t('consult.telemedicine')}</div>
        <div style={{fontSize:22,fontWeight:700,color:'white'}}>{t('consult.doctorConsultation')}</div>
        <div style={{fontSize:13,color:'rgba(255,255,255,.7)',marginTop:4}}>{t('hospitals.videoVoiceCalls')}</div>
      </div>

      <div style={{padding:'12px 16px 8px',display:'flex',gap:8,overflowX:'auto'}}>
        {SPECS.slice(0,5).map(s=><Pill key={s} active={spec===s} onClick={()=>setSpec(s)} small col="#7c3aed">{s}</Pill>)}
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'0 16px 16px',display:'flex',flexDirection:'column',gap:12}}>
        {filtered.map((doc,i)=>(
          <Card key={doc.id} style={{animation:`slideUp .3s ease ${i*.08}s both`}}>
            <div style={{display:'flex',gap:14}}>
              <div style={{width:54,height:54,borderRadius:16,background:doc.col,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:700,color:C.ind,flexShrink:0}}>
                {doc.abbr}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700,fontSize:15,color:C.text}}>{doc.name}</div>
                <div style={{fontSize:13,color:C.muted}}>{doc.spec} · {doc.exp} yrs</div>
                <div style={{display:'flex',alignItems:'center',gap:4,marginTop:4}}>
                  <Star size={12} fill="#f59e0b" color="#f59e0b"/>
                  <span style={{fontSize:12,fontWeight:600,color:C.amber}}>{doc.rating}</span>
                  <span style={{fontSize:11,color:C.light,marginLeft:4}}>{doc.langs.join(' · ')}</span>
                </div>
              </div>
              <div style={{flexShrink:0}}>
                <span style={{fontSize:11,fontWeight:600,padding:'3px 10px',borderRadius:99,background:doc.available?C.greenL:C.border,color:doc.available?C.green:C.light}}>
                  {doc.available?t('consult.available'):t('consult.busy')}
                </span>
              </div>
            </div>
            {doc.available&&(
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:14}}>
                <Btn sm col={C.teal} onClick={()=>setCalling({...doc,mode:'voice'})}>
                  <Phone size={13}/> {t('consult.voiceCall')}
                </Btn>
                <Btn sm col='#7c3aed' onClick={()=>setCalling({...doc,mode:'video'})}>
                  <Video size={13}/> {t('consult.videoCall')}
                </Btn>
              </div>
            )}
          </Card>
        ))}
      </div>

      {calling&&(
        <div style={{position:'fixed',inset:0,background:`linear-gradient(180deg,${C.ind} 0%,#1e1b4b 100%)`,zIndex:300,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',animation:'fadeIn .3s'}}>
          <div style={{position:'absolute',top:0,left:0,right:0,bottom:0,background:'radial-gradient(circle at 50% 30%,rgba(99,102,241,.3) 0%,transparent 70%)'}}/>
          <div style={{position:'relative',zIndex:1,textAlign:'center',padding:32}}>
            <div style={{position:'relative',width:120,height:120,margin:'0 auto 24px'}}>
              <div style={{position:'absolute',inset:-20,borderRadius:'50%',border:'2px solid rgba(255,255,255,.1)',animation:'pulseRing 2s ease-out infinite'}}/>
              <div style={{position:'absolute',inset:-10,borderRadius:'50%',border:'2px solid rgba(255,255,255,.15)',animation:'pulseRing 2s ease-out .4s infinite'}}/>
              <div style={{width:120,height:120,borderRadius:'50%',background:calling.col,display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,fontWeight:700,color:C.ind}}>
                {calling.abbr}
              </div>
            </div>
            <div style={{fontSize:14,color:'rgba(255,255,255,.6)',marginBottom:6}}>Connecting via Jitsi...</div>
            <div style={{fontSize:24,fontWeight:700,color:'white',marginBottom:6}}>{calling.name}</div>
            <div style={{fontSize:15,color:'rgba(255,255,255,.7)',marginBottom:8}}>{calling.spec}</div>
            <div style={{display:'flex',justifyContent:'center',gap:6,marginBottom:40}}>
              {[0,.2,.4].map(d=>(
                <div key={d} style={{width:7,height:7,borderRadius:'50%',background:'rgba(255,255,255,.5)',animation:`dot .8s ease-in-out ${d}s infinite`}}/>
              ))}
            </div>
            <button onClick={()=>setCalling(null)} style={{width:64,height:64,borderRadius:'50%',background:C.red,border:'none',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto',boxShadow:`0 6px 24px ${C.red}60`}}>
              <Phone size={26} color="white" style={{transform:'rotate(135deg)'}}/>
            </button>
            <div style={{fontSize:13,color:'rgba(255,255,255,.5)',marginTop:12}}>Tap to end call</div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── EMERGENCY SCREEN ───────────────────────────────────── */

function EmergencyScreen({goBack}){
  const { t } = useTranslation();
  const [countdown,setCountdown]=useState(null);
  const [sent,setSent]=useState(false);
  const timerRef=useRef(null);

  function startSOS(){
    setCountdown(10);
    timerRef.current=setInterval(()=>{
      setCountdown(c=>{
        if(c<=1){clearInterval(timerRef.current);setSent(true);return null;}
        return c-1;
      });
    },1000);
  }
  function cancelSOS(){clearInterval(timerRef.current);setCountdown(null);}
  useEffect(()=>()=>clearInterval(timerRef.current),[]);

  return(
    <div style={{height:'calc(100vh - 65px)',background:`linear-gradient(180deg,#7f1d1d 0%,${C.red} 40%,#dc2626 100%)`,display:'flex',flexDirection:'column',overflow:'hidden',position:'relative'}}>
      <div style={{position:'absolute',inset:0,background:'radial-gradient(circle at 50% 60%,rgba(255,255,255,.06) 0%,transparent 70%)'}}/>

      <div style={{padding:'24px 20px 0',position:'relative',zIndex:1}}>
        <div style={{fontSize:12,fontWeight:600,color:'rgba(255,255,255,.6)',letterSpacing:.5,marginBottom:4}}>{t('emergency.emergencyResponse')}</div>
        <div style={{fontSize:24,fontWeight:700,color:'white'}}>{t('emergency.emergencyAlertTitle')}</div>
        <div style={{fontSize:13,color:'rgba(255,255,255,.7)',marginTop:4}}>{t('landing.locationShared')}</div>
      </div>

      {/* SOS Button */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',flex:'0 0 auto',padding:'32px 0',position:'relative',zIndex:1}}>
        <div style={{position:'relative'}}>
          {!sent&&[1,2,3].map(r=>(
            <div key={r} style={{position:'absolute',inset:-(r*22),borderRadius:'50%',border:'2px solid rgba(255,255,255,.12)',animation:`sosRing ${1.6+r*.3}s ease-out ${r*.25}s infinite`}}/>
          ))}
          {sent&&[1,2,3].map(r=>(
            <div key={r} style={{position:'absolute',inset:-(r*22),borderRadius:'50%',background:`rgba(255,255,255,.${4-r})`,animation:`sosRing 1.2s ease-out ${r*.2}s infinite`}}/>
          ))}
          <button onClick={sent?undefined:countdown===null?startSOS:cancelSOS}
            style={{width:140,height:140,borderRadius:'50%',background:sent?C.green:'white',border:'none',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6,
              boxShadow:`0 0 0 6px rgba(255,255,255,.2),0 12px 40px rgba(0,0,0,.3)`,transition:'background .4s',animation:sent?'none':'pulse 2.5s infinite'}}>
            {sent
              ? <><Check size={44} color="white" strokeWidth={3}/><span style={{fontSize:12,fontWeight:700,color:'white'}}>{t('landing.alertSent')}</span></>
              : countdown!==null
              ? <><span style={{fontSize:48,fontWeight:900,color:C.red,lineHeight:1}}>{countdown}</span><span style={{fontSize:11,fontWeight:700,color:C.red}}>{t('landing.tapToCancel')}</span></>
              : <><span style={{fontSize:28,fontWeight:900,color:C.red,lineHeight:1}}>SOS</span><span style={{fontSize:11,fontWeight:700,color:C.red}}>{t('landing.holdToSend')}</span></>
            }
          </button>
        </div>
      </div>

      {/* Quick call */}
      <div style={{padding:'0 20px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,position:'relative',zIndex:1}}>
        {[{n:t('landing.ambulance'),num:'108',icon:'🚑'},{n:t('landing.emergencyCall'),num:'112',icon:'�'}].map(e=>(
          <button key={e.num} onClick={()=>{}} style={{background:'rgba(255,255,255,.15)',backdropFilter:'blur(8px)',border:'1px solid rgba(255,255,255,.2)',borderRadius:18,padding:'14px',display:'flex',flexDirection:'column',alignItems:'center',gap:6}}>
            <span style={{fontSize:28}}>{e.icon}</span>
            <span style={{fontSize:11,fontWeight:600,color:'rgba(255,255,255,.75)'}}>{e.n}</span>
            <span style={{fontSize:22,fontWeight:800,color:'white',letterSpacing:1}}>{e.num}</span>
          </button>
        ))}
      </div>

      {/* Contacts */}
      <div style={{margin:'16px 20px 0',position:'relative',zIndex:1}}>
        <div style={{fontSize:12,fontWeight:600,color:'rgba(255,255,255,.6)',marginBottom:10}}>{t('landing.emergencyContacts')}</div>
        {[{name:'Amma (Mother)',phone:'9876543210'},{name:'Raju (Brother)',phone:'9123456780'}].map((c,i)=>(
          <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'rgba(255,255,255,.1)',borderRadius:14,padding:'12px 14px',marginBottom:8}}>
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <div style={{width:36,height:36,borderRadius:'50%',background:'rgba(255,255,255,.2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>👤</div>
              <div>
                <div style={{fontWeight:600,fontSize:14,color:'white'}}>{c.name}</div>
                <div style={{fontSize:12,color:'rgba(255,255,255,.6)'}}>{c.phone}</div>
              </div>
            </div>
            <button style={{width:36,height:36,borderRadius:'50%',background:'rgba(255,255,255,.2)',border:'none',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <Phone size={16} color="white"/>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── PROFILE SCREEN ─────────────────────────────────────── */

function ProfileScreen({user,lang,onLangChange,onLogout}){
  const { t } = useTranslation();
  const [editing,setEditing]=useState(false);
  
  // Build profile items only with real user data
  const items = [];
  
  // Only add blood type if user has it
  if (user.blood_type) {
    items.push({label:t('profile.bloodType'),value:user.blood_type,icon:'Blood'});
  }
  
  // Always show phone (required field)
  items.push({label:t('common.phoneNumber'),value:user.phone,icon:'Phone'});
  
  // Only add age if user has it
  if (user.age) {
    items.push({label:t('profile.age'),value:user.age + ' ' + t('profile.years'),icon:'Calendar'});
  }
  
  // Only add allergies if user has them
  if (user.allergies) {
    items.push({label:t('profile.allergies'),value:user.allergies,icon:'Alert'});
  }

  return(
    <div style={{height:'calc(100vh - 65px)',overflowY:'auto',background:C.bg}}>
      {/* Header */}
      <div style={{background:`linear-gradient(135deg,${C.amber}dd,#f97316)`,padding:'28px 20px 40px',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',right:-30,top:-30,width:160,height:160,background:'rgba(255,255,255,.1)',borderRadius:'50%'}}/>
        <div style={{position:'relative',zIndex:1,display:'flex',alignItems:'center',gap:16}}>
          <div style={{width:72,height:72,borderRadius:22,background:'rgba(255,255,255,.25)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,border:'3px solid rgba(255,255,255,.4)'}}>
            👤
          </div>
          <div>
            <div style={{fontSize:22,fontWeight:700,color:'white'}}>{user.name}</div>
            <div style={{fontSize:13,color:'rgba(255,255,255,.8)',marginTop:3}}>{t('profile.ruralCareMember')}</div>
            <div style={{fontSize:12,color:'rgba(255,255,255,.65)',marginTop:2}}>{user.phone}</div>
          </div>
        </div>
      </div>

      <div style={{padding:'0 16px 24px',marginTop:-16}}>
        {/* Stats - Only show if user has blood type */}
        {user.blood_type && (
          <Card style={{display:'grid',gridTemplateColumns:'1fr',gap:0,padding:0,overflow:'hidden',marginBottom:16}}>
            <div style={{textAlign:'center',padding:'16px 8px'}}>
              <div style={{fontSize:22,fontWeight:700,color:C.ind2}}>{user.blood_type}</div>
              <div style={{fontSize:11,color:C.muted,marginTop:2}}>{t('profile.bloodType')}</div>
            </div>
          </Card>
        )}

        {/* Language */}
        <Card style={{marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:600,color:C.muted,marginBottom:12,display:'flex',alignItems:'center',gap:6}}>
            <Globe size={13}/> {t('profile.languagePreference')}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {LANGUAGES.map((l,i)=>(
              <button key={l.code} onClick={()=>onLangChange(i)} style={{
                padding:'10px 12px',borderRadius:12,border:`2px solid ${lang===i?C.ind2:C.border}`,
                background:lang===i?C.indL:'white',display:'flex',alignItems:'center',gap:8,
                transition:'all .2s',
              }}>
                <span style={{fontSize:16}}>🌐</span>
                <div style={{textAlign:'left'}}>
                  <div style={{fontSize:13,fontWeight:lang===i?600:400,color:lang===i?C.ind2:C.text}}>{l.native}</div>
                  <div style={{fontSize:10,color:C.light}}>{l.name}</div>
                </div>
                {lang===i&&<Check size={14} color={C.ind2} style={{marginLeft:'auto'}}/>}
              </button>
            ))}
          </div>
        </Card>

        {/* Info */}
        <Card style={{marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:600,color:C.muted,marginBottom:12}}>{t('profile.healthProfile')}</div>
          {items.map((item,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'11px 0',borderBottom:i<items.length-1?`1px solid ${C.border}`:'none'}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <span style={{fontSize:18}}>{item.icon}</span>
                <span style={{fontSize:13,color:C.muted}}>{item.label}</span>
              </div>
              <span style={{fontSize:14,fontWeight:500,color:C.text}}>{item.value}</span>
            </div>
          ))}
        </Card>

        {/* Emergency Contacts - Only show if user has emergency contacts */}
        {(user.emergency_contact_phone || user.emergency_contact_relation) && (
          <Card style={{marginBottom:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
              <div style={{fontSize:12,fontWeight:600,color:C.muted}}>{t('landing.emergencyContacts')}</div>
              <button style={{fontSize:12,color:C.ind2,background:'none',border:'none',display:'flex',alignItems:'center',gap:4}}><Plus size={13}/>{t('profile.add')}</button>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:12,padding:'10px 0'}}>
              <div style={{width:40,height:40,borderRadius:12,background:C.indL,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>
                �
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:600,color:C.text}}>{user.emergency_contact_relation || 'Emergency Contact'}</div>
                <div style={{fontSize:11,color:C.muted}}>{user.emergency_contact_phone}</div>
              </div>
              <button style={{width:34,height:34,borderRadius:10,background:C.greenL,border:'none',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <Phone size={14} color={C.green}/>
              </button>
            </div>
          </Card>
        )}

        <button onClick={onLogout} style={{width:'100%',padding:'14px',borderRadius:16,background:C.redL,border:`1.5px solid ${C.red}30`,color:C.red,fontWeight:600,fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
          <LogOut size={16}/> {t('profile.signOut')}
        </button>
      </div>
    </div>
  );
}

/* ─── BOTTOM NAV ─────────────────────────────────────────── */

function BottomNav({active,onChange}){
  const { t } = useTranslation();
  const items=[
    {id:'chat',label:t('navigation.chat'),icon:'💬'},
    {id:'hospitals',label:t('navigation.nearby'),icon:'🏥'},
    {id:'emergency',label:t('navigation.emergency'),icon:'🚨'},
    {id:'consult',label:t('navigation.consult'),icon:'👨‍⚕️'},
    {id:'profile',label:t('navigation.profile'),icon:'👤'},
  ];
  return(
    <div style={{position:'fixed',bottom:0,left:'50%',transform:'translateX(-50%)',width:'100%',maxWidth:430,background:'white',borderTop:`1px solid ${C.border}`,display:'flex',justifyContent:'space-around',padding:'6px 0 10px',zIndex:100,boxShadow:'0 -4px 20px rgba(0,0,0,.06)'}}>
      {items.map(item=>(
        <button key={item.id} onClick={()=>onChange(item.id)} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:2,padding:'4px 12px',borderRadius:12,background:'none',border:'none',minWidth:56}}>
          <div style={{
            fontSize:item.id==='emergency'?26:22,
            filter:item.id==='emergency'?`drop-shadow(0 0 8px ${C.red}80)`:'none',
            animation:item.id==='emergency'?'pulse 2s infinite':'none',
            transform:active===item.id&&item.id!=='emergency'?'translateY(-2px)':'none',
            transition:'transform .2s',
          }}>{item.icon}</div>
          <span style={{fontSize:10,fontWeight:active===item.id?700:400,color:active===item.id?C.ind2:C.light,transition:'color .2s'}}>
            {item.label}
          </span>
          {active===item.id&&(
            <div style={{width:4,height:4,borderRadius:'50%',background:C.ind2,animation:'popIn .2s ease both'}}/>
          )}
        </button>
      ))}
    </div>
  );
}

/* ─── ROOT APP ───────────────────────────────────────────── */

export default function App(){
  const { i18n } = useTranslation();
  const [stage,setStage]=useState('landing'); // landing | main
  const [screen,setScreen]=useState('chat');
  const [user,setUser]=useState(null);
  const [lang,setLang]=useState(0);
  const [emergencyActive,setEmergencyActive]=useState(false);
  const styleRef=useRef(null);

  // Enhanced language change function that updates backend
  const updateLanguage = async (newLangIndex) => {
    setLang(newLangIndex);
    
    // Update i18n immediately
    const selectedLang = LANGUAGES[newLangIndex];
    if (selectedLang && i18n.language !== selectedLang.code) {
      i18n.changeLanguage(selectedLang.code);
    }
    
    // Update backend if user is logged in
    if (user && user.userId) {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${user.userId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: newLangIndex,
            preferred_language_code: LANGUAGES[newLangIndex]?.code || 'en'
          })
        });
        
        if (response.ok) {
          console.log('Language preference updated in backend');
        }
      } catch (error) {
        console.error('Failed to update language preference:', error);
      }
    }
  };

  useEffect(()=>{
    if(styleRef.current) return;
    const el=document.createElement('style');
    el.textContent=STYLES;
    document.head.appendChild(el);
    styleRef.current=el;
  },[]);

  // Sync i18n language when lang state changes
  useEffect(()=>{
    const currentLang = LANGUAGES[lang];
    if (currentLang && i18n.language !== currentLang.code) {
      i18n.changeLanguage(currentLang.code);
    }
  }, [lang, i18n]);

  function handleEnter(u){
    setUser(u);
    // Use the enhanced updateLanguage function
    updateLanguage(u.lang||0);
    setStage('main');
    setScreen('chat');
  }
  function handleLogout(){setStage('landing');setUser(null);setScreen('chat');}
  function handleEmergency(){setEmergencyActive(true);setScreen('emergency');}

  if(stage==='landing') return <LandingScreen onEnter={handleEnter}/>;

  return(
    <div style={{maxWidth:430,margin:'0 auto',minHeight:'100vh',background:C.bg,position:'relative',overflowX:'hidden'}}>
      {/* Language quick-toggle */}
      {screen!=='emergency'&&(
        <div style={{position:'fixed',top:12,right:12,zIndex:50}}>
          <div style={{display:'flex',gap:4}}>
            {LANGUAGES.map((l,i)=>(
              <button key={l.code} onClick={()=>{
                setLang(i);
                i18n.changeLanguage(l.code);
              }} style={{
                padding:'4px 8px',borderRadius:8,border:'none',fontSize:11,fontWeight:600,
                background:lang===i?C.ind2:'rgba(255,255,255,.85)',color:lang===i?'white':C.muted,
                backdropFilter:'blur(8px)',boxShadow:lang===i?`0 2px 8px ${C.ind}40`:'0 1px 4px rgba(0,0,0,.1)',
                transition:'all .15s',
              }}>{l.native}</button>
            ))}
          </div>
        </div>
      )}

      {/* Screens */}
      <div style={{paddingBottom:65}}>
        {screen==='chat'&&<ChatScreen lang={lang} user={user} onEmergency={handleEmergency}/>}
        {screen==='hospitals'&&<HospitalsScreen/>}
        {screen==='consult'&&<ConsultScreen/>}
        {screen==='emergency'&&<EmergencyScreen goBack={()=>setScreen('chat')}/>}
        {screen==='profile'&&user&&<ProfileScreen user={user} lang={lang} onLangChange={updateLanguage} onLogout={handleLogout}/>}
      </div>

      <BottomNav active={screen} onChange={s=>{setScreen(s);if(s!=='emergency')setEmergencyActive(false);}}/>
    </div>
  );
}
