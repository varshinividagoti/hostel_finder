# Hostel Finder - Setup Instructions

## Overview
This project has been refactored to use a secure Flask backend to handle API calls, protecting your API keys from being exposed in the frontend.

## Project Structure
```
hostelfinder/
├── backend/           # Flask API server
│   ├── app.py        # Main Flask application
│   ├── .env          # Environment variables (API keys)
│   └── requirements.txt
├── js/               # Frontend JavaScript
├── css/              # Stylesheets
├── *.html            # Frontend HTML files
└── SETUP.md          # This file
```

## Prerequisites
- Python 3.7 or higher
- pip (Python package manager)

## Setup Instructions

### 1. Set up Python Virtual Environment (Recommended)
```bash
# Navigate to the project directory
cd "C:\Users\PC\OneDrive\Desktop\varshini projects\hostelfinder"

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate
```

### 2. Install Backend Dependencies
```bash
# Navigate to backend directory
cd backend

# Install required packages
pip install -r requirements.txt
```

### 3. Start the Flask Backend
```bash
# Make sure you're in the backend directory
python app.py
```

The Flask server will start on `http://127.0.0.1:5000`

### 4. Start the Frontend
Open a new terminal/command prompt and navigate to the project root directory:

```bash
cd "C:\Users\PC\OneDrive\Desktop\varshini projects\hostelfinder"
```

If you have Python's http.server module available:
```bash
python -m http.server 8080
```

Or use any static file server, or simply open `index.html` in your browser.

**Important**: Make sure the Flask backend is running on port 5000 before using the frontend.

## API Keys Configuration

Your API keys are now securely stored in `backend/.env`. The current keys have been migrated from your frontend code:

- **OpenCage API**: For geocoding and location search
- **Azure Maps**: For places and hostel search  
- **RapidAPI**: For enhanced place details

**Security Notes:**
- ✅ API keys are now hidden from frontend code
- ✅ Added `.gitignore` to prevent committing sensitive files
- ✅ Backend acts as a secure proxy for all API calls

## Usage

1. **Start Backend**: Run `python app.py` in the `backend/` directory
2. **Start Frontend**: Serve the HTML files (port 8080 recommended)
3. **Access App**: Visit `http://localhost:8080` in your browser

## API Endpoints

The Flask backend provides these endpoints:

- `GET /api/geocode` - Location geocoding
- `GET /api/search-hostels` - Hostel search
- `GET /api/nearby-places` - Nearby places search
- `GET /api/place-search` - Google Places search
- `GET /api/place-details` - Place details

## Troubleshooting

### Backend Issues
- Ensure Python and pip are installed
- Check that all packages from `requirements.txt` are installed
- Verify the `.env` file exists in the `backend/` directory

### Frontend Issues  
- Ensure the backend is running on `http://127.0.0.1:5000`
- Check browser console for CORS or network errors
- Make sure you're accessing the frontend via HTTP (not file://)

### CORS Issues
- The Flask app includes CORS support for all origins during development
- If you still encounter CORS issues, ensure you're not using file:// protocol

## Development Notes

- **Development Mode**: Flask runs in debug mode for easier development
- **CORS**: Enabled for all origins (suitable for development)
- **Security**: API keys are properly hidden and secured
- **Error Handling**: Backend includes comprehensive error handling

## Production Deployment

For production deployment:
1. Set `FLASK_ENV=production` in `.env`
2. Configure proper CORS origins
3. Use a production WSGI server (e.g., Gunicorn)
4. Consider using environment variables instead of `.env` file
5. Implement rate limiting and additional security measures