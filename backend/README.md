# RuralCareAI Backend
# Node: All secret keys and credentials should be in .env file, never in code

## Quick Start

1. **Install dependencies:**
   ```bash
   python -m pip install -r requirements.txt
   ```

2. **Setup environment variables:**
   - Copy `.env.example` to `.env`
   - Update `.env` with your MongoDB URI and other configurations

3. **Run the server:**
   ```bash
   python app.py
   ```

The server will start on `http://localhost:5000`

## Project Structure

```
backend/
├── app/
│   ├── models/           # Database models
│   │   ├── user.py
│   │   ├── consultation.py
│   │   ├── emergency.py
│   │   └── hospital.py
│   ├── routes/           # API endpoints
│   │   ├── users.py
│   │   ├── consultations.py
│   │   ├── emergencies.py
│   │   ├── hospitals.py
│   │   └── health.py
│   ├── utils/            # Helper functions
│   │   ├── logger.py
│   │   ├── responses.py
│   │   └── decorators.py
│   └── __init__.py
├── config/
│   ├── config.py         # Configuration management
│   └── __init__.py
├── app.py                # Main Flask application
├── requirements.txt      # Python dependencies
├── .env.example          # Environment variables template
└── .gitignore           # Git ignore rules
```

## API Endpoints

### Health Check
- `GET /api/health` - Check API status

### Users
- `POST /api/users/register` - Register new user
- `GET /api/users/<user_id>` - Get user profile
- `PUT /api/users/<user_id>` - Update user profile
- `DELETE /api/users/<user_id>` - Delete user account

### Consultations
- `POST /api/consultations` - Create new consultation
- `GET /api/consultations/<consultation_id>` - Get consultation
- `GET /api/consultations/user/<user_id>` - Get user's consultations
- `PUT /api/consultations/<consultation_id>` - Update consultation
- `PUT /api/consultations/<consultation_id>/close` - Close consultation

### Emergencies
- `POST /api/emergencies` - Create emergency alert
- `GET /api/emergencies/<emergency_id>` - Get emergency details
- `GET /api/emergencies/active` - Get active emergencies
- `PUT /api/emergencies/<emergency_id>/status` - Update status
- `POST /api/emergencies/<emergency_id>/responder` - Add responder

### Hospitals
- `POST /api/hospitals` - Create hospital record
- `GET /api/hospitals/<hospital_id>` - Get hospital details
- `GET /api/hospitals/nearby?lat=<lat>&lng=<lng>&radius=<km>` - Find nearby hospitals
- `GET /api/hospitals/emergency` - Get emergency hospitals
- `PUT /api/hospitals/<hospital_id>` - Update hospital info

## Environment Variables

See `.env.example` for all available configuration options. Key variables:

- `FLASK_ENV` - Environment (development/production/testing)
- `MONGODB_URI` - MongoDB connection string
- `MONGODB_DB_NAME` - Database name
- `FLASK_HOST` - Server host
- `FLASK_PORT` - Server port
- `CORS_ORIGINS` - Allowed CORS origins
- `JWT_SECRET_KEY` - JWT signing key

## Development

For development, the app includes:
- Automatic reload on file changes
- CORS support for frontend
- Detailed logging
- Error handling

## Database Setup

### MongoDB Collections

The app uses these collections:
- `users` - User profile information
- `consultations` - Diagnosis consultations
- `emergencies` - Emergency alerts
- `hospitals` - Hospital information

### Sample MongoDB Query for Geospatial Index

```javascript
db.hospitals.createIndex({ "location": "2dsphere" })
```

## Security Notes

1. **Never commit `.env` file** - Use `.env.example` as template
2. **Change secret keys in production** - Update `SECRET_KEY` and `JWT_SECRET_KEY`
3. **Use HTTPS in production** - Configure reverse proxy (nginx/Apache)
4. **Validate all inputs** - Use validators for email, phone, etc.
5. **Rate limit API** - Implement rate limiting for production

## Testing

Create a `test_api.py` or use Postman to test endpoints.

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`
- Verify credentials and permissions

### CORS Errors
- Check `CORS_ORIGINS` in `.env`
- Frontend URL must match CORS_ORIGINS

### Port Already in Use
- Change `FLASK_PORT` in `.env`
- Or kill process: `lsof -ti:5000 | xargs kill`

## Next Steps

1. Implement JWT authentication
2. Add input validation with Pydantic
3. Create database migration scripts
4. Add email notification service
5. Implement AI/ML service integration
6. Add API documentation (Swagger/OpenAPI)
7. Setup CI/CD pipeline
8. Add comprehensive test suite
