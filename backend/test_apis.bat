@echo off
REM API Testing Commands for Windows
REM Copy and paste these commands in PowerShell to test each endpoint

setlocal enabledelayedexpansion
set BASE_URL=http://localhost:5000/api

echo RuralCareAI Backend API - Testing Commands
echo ==========================================

REM ===== HEALTH CHECK =====
echo.
echo 1. Health Check
echo Command:
echo curl -X GET %BASE_URL%/health
echo.
curl -X GET %BASE_URL%/health

REM ===== USER REGISTRATION =====
echo.
echo.
echo 2. Register User
echo Command:
echo curl -X POST %BASE_URL%/users/register -H "Content-Type: application/json" -d "{...}"
echo.
curl -X POST %BASE_URL%/users/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test User\",\"phone\":\"9876543210\",\"age\":35,\"gender\":\"M\",\"blood\":\"O+\",\"language\":\"en\",\"email\":\"test@example.com\",\"emergencyContactPhone\":\"9876543211\",\"relation\":\"Friend\"}"

REM ===== USER LOGIN =====
echo.
echo.
echo 3. Login User
echo Command:
echo curl -X POST %BASE_URL%/users/login -H "Content-Type: application/json" -d "{\"phone\":\"9876543210\"}"
echo.
curl -X POST %BASE_URL%/users/login ^
  -H "Content-Type: application/json" ^
  -d "{\"phone\":\"9876543210\"}"

REM ===== LANGUAGE DETECTION =====
echo.
echo.
echo 4. Detect Language
echo Command:
echo curl -X POST %BASE_URL%/detect-language -H "Content-Type: application/json" -d "{\"text\":\"నా తలకు నొప్పి ఉంది\"}"
echo.
curl -X POST %BASE_URL%/detect-language ^
  -H "Content-Type: application/json" ^
  -d "{\"text\":\"నా తలకు నొప్పి ఉంది\"}"

REM ===== TRANSLATION ENGLISH TO TELUGU =====
echo.
echo.
echo 5. Translate English to Telugu
echo Command:
echo curl -X POST %BASE_URL%/translate -H "Content-Type: application/json" -d "{\"text\":\"I have a headache\",\"sourceLang\":\"en\",\"targetLang\":\"te\"}"
echo.
curl -X POST %BASE_URL%/translate ^
  -H "Content-Type: application/json" ^
  -d "{\"text\":\"I have a headache\",\"sourceLang\":\"en\",\"targetLang\":\"te\"}"

REM ===== TRANSLATION TELUGU TO ENGLISH =====
echo.
echo.
echo 6. Translate Telugu to English
echo Command:
echo curl -X POST %BASE_URL%/translate -H "Content-Type: application/json" -d "{\"text\":\"నా తలకు నొప్పి ఉంది\",\"sourceLang\":\"te\",\"targetLang\":\"en\"}"
echo.
curl -X POST %BASE_URL%/translate ^
  -H "Content-Type: application/json" ^
  -d "{\"text\":\"నా తలకు నొప్పి ఉంది\",\"sourceLang\":\"te\",\"targetLang\":\"en\"}"

REM ===== DIAGNOSIS =====
echo.
echo.
echo 7. Get Diagnosis
echo Command:
echo curl -X POST %BASE_URL%/diagnose -H "Content-Type: application/json" -d "{\"symptoms\":\"I have fever and cough\"}"
echo.
curl -X POST %BASE_URL%/diagnose ^
  -H "Content-Type: application/json" ^
  -d "{\"symptoms\":\"I have fever and cough\"}"

REM ===== TEXT-TO-SPEECH =====
echo.
echo.
echo 8. Text-to-Speech (Telugu)
echo Command:
echo curl -X POST %BASE_URL%/tts -H "Content-Type: application/json" -d "{\"text\":\"మీకు జ్వరం ఉంది\",\"lang\":\"te\"}" --output speech.mp3
echo.
curl -X POST %BASE_URL%/tts ^
  -H "Content-Type: application/json" ^
  -d "{\"text\":\"మీకు జ్వరం ఉంది\",\"lang\":\"te\"}" ^
  --output speech.mp3
if !errorlevel! equ 0 (echo Audio saved as speech.mp3) else (echo Failed to generate audio)

REM ===== HOSPITALS NEARBY =====
echo.
echo.
echo 9. Find Nearby Hospitals
echo Command:
echo curl -X GET "%BASE_URL%/hospitals/nearby?lat=17.3850&lon=78.4867&radius=10"
echo.
curl -X GET "%BASE_URL%/hospitals/nearby?lat=17.3850^&lon=78.4867^&radius=10"

echo.
echo.
echo ==========================================
echo Testing completed!
pause
