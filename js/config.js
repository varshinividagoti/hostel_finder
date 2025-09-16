// Backend API Configuration
const API_BASE_URL = 'http://127.0.0.1:5000/api';

// API Endpoints
const API_ENDPOINTS = {
    geocode: `${API_BASE_URL}/geocode`,
    searchHostels: `${API_BASE_URL}/search-hostels`,
    nearbyPlaces: `${API_BASE_URL}/nearby-places`,
    placeSearch: `${API_BASE_URL}/place-search`,
    placeDetails: `${API_BASE_URL}/place-details`
};

// Global variables
let debounceTimer;
let currentLocation = null;

// Place and transport categories for filtering
const placeCategories = [
    { name: 'Restaurants', icon: 'fas fa-utensils', query: 'restaurant' },
    { name: 'ATMs', icon: 'fas fa-money-bill-wave', query: 'atm' },
    { name: 'Supermarkets', icon: 'fas fa-shopping-cart', query: 'supermarket' },
    { name: 'Pharmacies', icon: 'fas fa-pills', query: 'pharmacy' },
    { name: 'Gas Stations', icon: 'fas fa-gas-pump', query: 'gas station' },
    { name: 'Parks', icon: 'fas fa-tree', query: 'park' },
    { name: 'Museums', icon: 'fas fa-building-columns', query: 'museum' },
    { name: 'Hospitals', icon: 'fas fa-hospital', query: 'hospital' }
];

const transportCategories = [
    { name: 'Bus Stations', icon: 'fas fa-bus', query: 'bus station' },
    { name: 'Train Stations', icon: 'fas fa-train', query: 'train station' },
    { name: 'Metro Stations', icon: 'fas fa-subway', query: 'metro station' },
    { name: 'Airports', icon: 'fas fa-plane', query: 'airport' }
];

// DOM Elements
const searchBox = document.getElementById('search-box');
const suggestions = document.getElementById('suggestions');
const searchButton = document.getElementById('search-button');
const voiceButton = document.getElementById('voice-button');
const getLocationButton = document.getElementById('get-location');
const getHostelsButton = document.getElementById('get-hostels');
const locationInfo = document.getElementById('location-info');
const hostelResults = document.getElementById('hostel-results');