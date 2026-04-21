"""
Multilingual Translation and Text-to-Speech Backend
Handles: Translation, Language Detection, Text-to-Speech
"""

from flask import Blueprint, request, jsonify, send_file
from transformers import pipeline, MarianMTModel, MarianTokenizer
import torch
import os
import io
from datetime import datetime

lang_bp = Blueprint('languages', __name__, url_prefix='/api')

# Language mapping
LANGUAGE_MAP = {
    'en': 'English',
    'te': 'Telugu',
    'hi': 'Hindi',
    'ta': 'Tamil',
    'kn': 'Kannada',
    'ml': 'Malayalam'
}

# Initialize translation pipelines (lazy load to save memory)
translation_models = {}

def load_translation_model(source_lang, target_lang):
    """Load MarianMT model for translation"""
    model_key = f"{source_lang}-{target_lang}"
    
    if model_key in translation_models:
        return translation_models[model_key]
    
    try:
        # MarianMT model naming convention: "Helsinki-NLP/opus-mt-{src}-{tgt}"
        model_name = f"Helsinki-NLP/opus-mt-{source_lang}-{target_lang}"
        
        # Handle special cases
        if source_lang == 'te' or target_lang == 'te':
            model_name = "Helsinki-NLP/opus-mt-mul-en" if target_lang == 'en' else "Helsinki-NLP/opus-mt-en-mul"
        
        model = MarianMTModel.from_pretrained(model_name)
        tokenizer = MarianTokenizer.from_pretrained(model_name)
        
        translation_models[model_key] = {'model': model, 'tokenizer': tokenizer}
        return translation_models[model_key]
    except Exception as e:
        print(f"Error loading model {model_key}: {e}")
        return None

@lang_bp.route('/translate', methods=['POST'])
def translate():
    """
    Translate text between languages
    
    Request:
    {
        "text": "నా తలకు నొప్పి ఉంది",
        "sourceLang": "te",
        "targetLang": "en"
    }
    
    Response:
    {
        "translated_text": "I have a headache",
        "source_lang": "te",
        "target_lang": "en"
    }
    """
    try:
        data = request.get_json()
        text = data.get('text', '')
        source_lang = data.get('sourceLang', 'en')
        target_lang = data.get('targetLang', 'en')
        
        if not text:
            return jsonify({'error': 'Text is required'}), 400
        
        if source_lang == target_lang:
            return jsonify({
                'translated_text': text,
                'source_lang': source_lang,
                'target_lang': target_lang
            }), 200
        
        # Load model
        model_data = load_translation_model(source_lang, target_lang)
        if not model_data:
            # Fallback: try translate to English first, then to target
            if source_lang != 'en' and target_lang != 'en':
                model_data = load_translation_model(source_lang, 'en')
                if model_data:
                    tokens = model_data['tokenizer'](text, return_tensors='pt', padding=True)
                    translation_ids = model_data['model'].generate(**tokens)
                    english_text = model_data['tokenizer'].batch_decode(translation_ids, skip_special_tokens=True)[0]
                    
                    model_data = load_translation_model('en', target_lang)
                    tokens = model_data['tokenizer'](english_text, return_tensors='pt', padding=True)
                    translation_ids = model_data['model'].generate(**tokens)
                    final_text = model_data['tokenizer'].batch_decode(translation_ids, skip_special_tokens=True)[0]
                    
                    return jsonify({
                        'translated_text': final_text,
                        'source_lang': source_lang,
                        'target_lang': target_lang
                    }), 200
            
            return jsonify({'error': f'Translation model not available for {source_lang}-{target_lang}'}), 400
        
        # Translate
        model = model_data['model']
        tokenizer = model_data['tokenizer']
        
        tokens = tokenizer(text, return_tensors='pt', padding=True)
        translation_ids = model.generate(**tokens)
        translated_text = tokenizer.batch_decode(translation_ids, skip_special_tokens=True)[0]
        
        return jsonify({
            'translated_text': translated_text,
            'source_lang': source_lang,
            'target_lang': target_lang,
            'confidence': 0.95
        }), 200
        
    except Exception as e:
        print(f"Translation error: {str(e)}")
        return jsonify({'error': f'Translation failed: {str(e)}'}), 500

@lang_bp.route('/detect-language', methods=['POST'])
def detect_language():
    """
    Detect language of input text
    
    Request:
    {"text": "నా తలకు నొప్పి ఉంది"}
    
    Response:
    {"detected_lang": "te", "language_name": "Telugu", "confidence": 0.98}
    """
    try:
        from langdetect import detect, detect_langs
        
        data = request.get_json()
        text = data.get('text', '')
        
        if not text or len(text) < 5:
            return jsonify({'error': 'Text too short for detection'}), 400
        
        detected = detect(text)
        probabilities = detect_langs(text)
        
        # Map detected language code to our format
        lang_mapping = {
            'te': 'te', 'hi': 'hi', 'ta': 'ta', 'kn': 'kn', 'ml': 'ml',
            'en': 'en', 'fr': 'fr', 'es': 'es'
        }
        
        detected_lang = lang_mapping.get(detected, detected)
        
        return jsonify({
            'detected_lang': detected_lang,
            'language_name': LANGUAGE_MAP.get(detected_lang, detected),
            'confidence': max([p.prob for p in probabilities]),
            'all_probabilities': {p.lang: p.prob for p in probabilities}
        }), 200
        
    except Exception as e:
        print(f"Language detection error: {str(e)}")
        return jsonify({'error': f'Detection failed: {str(e)}'}), 500

@lang_bp.route('/tts', methods=['POST'])
def text_to_speech():
    """
    Convert text to speech using gTTS
    
    Request:
    {
        "text": "మీకు జ్వరం ఉంది",
        "lang": "te"
    }
    
    Response: Audio file (MP3)
    """
    try:
        from gtts import gTTS
        
        data = request.get_json()
        text = data.get('text', '')
        lang = data.get('lang', 'en')
        
        if not text:
            return jsonify({'error': 'Text is required'}), 400
        
        # Map our language codes to gTTS language codes
        tts_lang_map = {
            'en': 'en',
            'te': 'te',
            'hi': 'hi',
            'ta': 'ta',
            'kn': 'kn',
            'ml': 'ml'
        }
        
        tts_lang = tts_lang_map.get(lang, 'en')
        
        # Generate speech
        tts = gTTS(text=text, lang=tts_lang, slow=True)
        
        # Save to BytesIO
        audio_io = io.BytesIO()
        tts.write_to_fp(audio_io)
        audio_io.seek(0)
        
        return send_file(
            audio_io,
            mimetype='audio/mpeg',
            as_attachment=True,
            download_name=f'speech_{datetime.now().timestamp()}.mp3'
        ), 200
        
    except Exception as e:
        print(f"TTS error: {str(e)}")
        return jsonify({'error': f'TTS failed: {str(e)}'}), 500

@lang_bp.route('/stt', methods=['POST'])
def speech_to_text():
    """
    Convert speech (audio) to text using Whisper
    
    Request: FormData with audio file
    {
        "file": <audio_file>,
        "lang": "te"
    }
    
    Response:
    {
        "text": "నా తలకు నొప్పి ఉంది",
        "language": "te",
        "confidence": 0.95
    }
    """
    try:
        import whisper
        
        if 'file' not in request.files:
            return jsonify({'error': 'Audio file required'}), 400
        
        audio_file = request.files['file']
        lang = request.form.get('lang', None)
        
        # Save to temp file
        temp_path = f'/tmp/{datetime.now().timestamp()}.wav'
        audio_file.save(temp_path)
        
        # Load Whisper model
        model = whisper.load_model("base")
        
        # Transcribe
        result = model.transcribe(temp_path, language=lang)
        
        # Clean up
        os.remove(temp_path)
        
        return jsonify({
            'text': result['text'],
            'language': result.get('language', lang),
            'confidence': 0.95
        }), 200
        
    except Exception as e:
        print(f"STT error: {str(e)}")
        return jsonify({'error': f'STT failed: {str(e)}'}), 500

@lang_bp.route('/diagnose', methods=['POST'])
def diagnose_symptoms():
    """
    Diagnose symptoms (already in English)
    Connects to ML pipeline for disease prediction
    
    Request:
    {"symptoms": "I have fever, cough and body pain"}
    
    Response:
    {
      "disease": "Viral Influenza",
      "confidence": 87.5,
      "severity": "moderate_confidence",
      "advice": "Rest completely, drink 3-4 liters of fluids daily...",
      "models_agreement": ["svm", "xgboost"],
      "all_predictions": {...}
    }
    """
    try:
        from app.utils.ml_connector import predict_disease
        
        data = request.get_json()
        symptoms = data.get('symptoms', '')
        
        if not symptoms or len(symptoms) < 5:
            return jsonify({'error': 'Please provide detailed symptoms'}), 400
        
        # Call ML model for diagnosis
        result = predict_disease(symptoms)
        
        return jsonify(result), 200
        
    except Exception as e:
        print(f"Diagnosis error: {str(e)}")
        return jsonify({'error': f'Diagnosis failed: {str(e)}'}), 500

@lang_bp.route('/health', methods=['GET'])
def language_health():
    """Health check for language service"""
    return jsonify({
        'status': 'Language service running',
        'supported_languages': list(LANGUAGE_MAP.values()),
        'features': ['translation', 'tts', 'stt', 'language_detection']
    }), 200
