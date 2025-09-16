from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Get API keys from environment variables
OPENCAGE_API_KEY = os.getenv('OPENCAGE_API_KEY')
AZURE_MAPS_KEY = os.getenv('AZURE_MAPS_KEY')
RAPID_API_KEY = os.getenv('RAPID_API_KEY')

# Check if API keys are loaded
if not all([OPENCAGE_API_KEY, AZURE_MAPS_KEY, RAPID_API_KEY]):
    print("Warning: Some API keys are missing from environment variables")

@app.route('/')
def home():
    return jsonify({
        "status": "Hostel Finder API is running",
        "version": "1.0.0",
        "endpoints": [
            "/api/geocode",
            "/api/search-hostels",
            "/api/nearby-places",
            "/api/place-details"
        ]
    })

@app.route('/api/geocode', methods=['GET'])
def geocode():
    """Proxy for OpenCage Geocoding API"""
    query = request.args.get('q')
    limit = request.args.get('limit', 5)
    
    if not query:
        return jsonify({"error": "Query parameter 'q' is required"}), 400
    
    if not OPENCAGE_API_KEY:
        return jsonify({"error": "OpenCage API key not configured"}), 500
    
    try:
        url = f"https://api.opencagedata.com/geocode/v1/json"
        params = {
            'q': query,
            'key': OPENCAGE_API_KEY,
            'limit': limit
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        return jsonify(response.json())
    
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Geocoding request failed: {str(e)}"}), 500

@app.route('/api/search-hostels', methods=['GET'])
def search_hostels():
    """Proxy for Azure Maps POI search"""
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    query = request.args.get('query', 'hostel')
    radius = request.args.get('radius', 5000)
    limit = request.args.get('limit', 20)
    
    if not lat or not lon:
        return jsonify({"error": "Parameters 'lat' and 'lon' are required"}), 400
    
    if not AZURE_MAPS_KEY:
        return jsonify({"error": "Azure Maps API key not configured"}), 500
    
    try:
        url = "https://atlas.microsoft.com/search/poi/json"
        params = {
            'subscription-key': AZURE_MAPS_KEY,
            'api-version': '1.0',
            'query': query,
            'limit': limit,
            'lat': lat,
            'lon': lon,
            'radius': radius
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        return jsonify(response.json())
    
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Hostel search request failed: {str(e)}"}), 500

@app.route('/api/nearby-places', methods=['GET'])
def nearby_places():
    """Proxy for Azure Maps nearby places search"""
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    query = request.args.get('query')
    radius = request.args.get('radius', 2000)
    
    if not lat or not lon or not query:
        return jsonify({"error": "Parameters 'lat', 'lon', and 'query' are required"}), 400
    
    if not AZURE_MAPS_KEY:
        return jsonify({"error": "Azure Maps API key not configured"}), 500
    
    try:
        url = "https://atlas.microsoft.com/search/poi/json"
        params = {
            'api-version': '1.0',
            'query': query,
            'lat': lat,
            'lon': lon,
            'radius': radius,
            'subscription-key': AZURE_MAPS_KEY
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        return jsonify(response.json())
    
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Nearby places search failed: {str(e)}"}), 500

@app.route('/api/place-search', methods=['GET'])
def place_search():
    """Proxy for RapidAPI Google Places text search"""
    query = request.args.get('query')
    region = request.args.get('region', 'en')
    language = request.args.get('language', 'en')
    place_type = request.args.get('type', 'lodging')
    
    if not query:
        return jsonify({"error": "Parameter 'query' is required"}), 400
    
    if not RAPID_API_KEY:
        return jsonify({"error": "RapidAPI key not configured"}), 500
    
    try:
        url = "https://google-map-places.p.rapidapi.com/maps/api/place/textsearch/json"
        params = {
            'query': query,
            'region': region,
            'language': language,
            'type': place_type
        }
        
        headers = {
            'x-rapidapi-key': RAPID_API_KEY,
            'x-rapidapi-host': 'google-map-places.p.rapidapi.com'
        }
        
        response = requests.get(url, params=params, headers=headers)
        response.raise_for_status()
        
        return jsonify(response.json())
    
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Place search request failed: {str(e)}"}), 500

@app.route('/api/place-details', methods=['GET'])
def place_details():
    """Proxy for RapidAPI Google Places details"""
    place_id = request.args.get('place_id')
    region = request.args.get('region', 'en')
    language = request.args.get('language', 'en')
    
    if not place_id:
        return jsonify({"error": "Parameter 'place_id' is required"}), 400
    
    if not RAPID_API_KEY:
        return jsonify({"error": "RapidAPI key not configured"}), 500
    
    try:
        url = "https://google-map-places.p.rapidapi.com/maps/api/place/details/json"
        params = {
            'place_id': place_id,
            'region': region,
            'language': language
        }
        
        headers = {
            'x-rapidapi-key': RAPID_API_KEY,
            'x-rapidapi-host': 'google-map-places.p.rapidapi.com'
        }
        
        response = requests.get(url, params=params, headers=headers)
        response.raise_for_status()
        
        return jsonify(response.json())
    
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Place details request failed: {str(e)}"}), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)