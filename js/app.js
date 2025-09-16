// Main application initialization and core functionality

// Initialize the application
function initApp() {
    // Set up event listeners
    searchBox.addEventListener('input', handleSearchInput);
    searchButton.addEventListener('click', handleSearch);
    voiceButton.addEventListener('click', activateVoiceSearch);
    getLocationButton.addEventListener('click', getCurrentLocation);
    getHostelsButton.addEventListener('click', getAllHostels);
    
    // Add filter functionality
    addFilterButton();
    addFilterStyles();

    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (e.target !== searchBox && e.target !== suggestions) {
            suggestions.innerHTML = '';
        }
    });
    
    // Handle Enter key in search box
    searchBox.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
}

// Debounced search input handler
function handleSearchInput() {
    clearTimeout(debounceTimer);
    
    const query = searchBox.value.trim();
    
    if (query.length < 2) {
        suggestions.innerHTML = '';
        return;
    }
    
    debounceTimer = setTimeout(() => {
        fetchLocationSuggestions(query);
    }, 300);
}

// Handle search button click
async function handleSearch() {
    const address = searchBox.value.trim();
    
    if (!address) {
        showNotification('Please enter a location to search', 3000, 'warning');
        return;
    }
    
    try {
        showLoadingIndicator(locationInfo, 'Searching location...');
        locationInfo.classList.remove('hidden');
        
        const result = await geocodeAddress(address);
        
        if (!result) {
            locationInfo.innerHTML = 'Location not found. Please try another search.';
            return;
        }
        
        currentLocation = {
            lat: result.geometry.lat,
            lng: result.geometry.lng,
            address: result.formatted
        };
        
        displayLocationInfo(currentLocation);
        
        // Search for hostels near this location
        searchNearbyHostels(currentLocation);
    } catch (error) {
        locationInfo.innerHTML = `Error: ${error.message}`;
        console.error('Search error:', error);
    }
}

// Voice recognition functionality
function activateVoiceSearch() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        showNotification('Speech recognition is not supported in your browser', 4000, 'error');
        return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    voiceButton.innerHTML = '<i class="fas fa-microphone"></i> Listening...';
    voiceButton.classList.add('listening');
    
    recognition.start();
    
    recognition.onresult = (event) => {
        const voiceResult = event.results[0][0].transcript;
        searchBox.value = voiceResult;
        voiceButton.innerHTML = '<i class="fas fa-microphone"></i> Voice';
        voiceButton.classList.remove('listening');
        
        // Show what was recognized
        showNotification(`✓ Recognized: "${voiceResult}"`, 3000, 'success');
        
        // Trigger search with voice input
        handleSearch();
    };
    
    recognition.onend = () => {
        voiceButton.innerHTML = '<i class="fas fa-microphone"></i> Voice';
        voiceButton.classList.remove('listening');
    };
    
    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        voiceButton.innerHTML = '<i class="fas fa-microphone"></i> Voice';
        voiceButton.classList.remove('listening');
        showNotification(`Voice recognition error: ${event.error}`, 4000, 'error');
    };
}

// Get current location using geolocation API
function getCurrentLocation() {
    if (!navigator.geolocation) {
        locationInfo.innerHTML = 'Geolocation is not supported by your browser.';
        locationInfo.classList.remove('hidden');
        return;
    }
    
    getLocationButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting Location...';
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                
                // Use OpenStreetMap for reverse geocoding
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
                const data = await response.json();
                
                if (data && data.display_name) {
                    const address = data.display_name;
                    
                    currentLocation = {
                        lat: latitude,
                        lng: longitude,
                        address: address
                    };
                    
                    searchBox.value = address;
                    displayLocationInfo(currentLocation);
                    searchNearbyHostels(currentLocation);
                } else {
                    throw new Error('Could not reverse geocode coordinates');
                }
            } catch (error) {
                locationInfo.innerHTML = 'Error getting address information.';
                console.error('Reverse geocoding error:', error);
            } finally {
                getLocationButton.innerHTML = '<i class="fas fa-map-marker-alt"></i> Current Location';
            }
        },
        (error) => {
            let errorMessage = 'Error getting location. ';
            
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += 'Please allow location access.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += 'Location information unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage += 'Location request timed out.';
                    break;
                default:
                    errorMessage += 'Unknown error occurred.';
            }
            
            locationInfo.innerHTML = errorMessage;
            locationInfo.classList.remove('hidden');
            getLocationButton.innerHTML = '<i class="fas fa-map-marker-alt"></i> Current Location';
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Get all hostels regardless of location
function getAllHostels() {
    // Check if we have a current location
    if (!currentLocation) {
        // Set a default location (e.g., popular backpacking destination)
        currentLocation = {
            lat: 41.3851, // Barcelona coordinates as default
            lng: 2.1734,
            address: "Barcelona, Spain"
        };
        
        searchBox.value = "Barcelona, Spain";
    }
    
    // Display location info
    displayLocationInfo(currentLocation);
    
    // Search for hostels near this location with a larger radius
    searchNearbyHostels(currentLocation, 10000); // 10km radius
    
    showNotification("ℹ Showing hostels in popular backpacking destinations", 3000, 'info');
}

// Render hostel results to the page
function renderHostelResults(hostels, location, isAccommodationFallback = false) {
    const headerText = isAccommodationFallback ? 
        '<h3><i class="fas fa-bed"></i> Accommodations Near This Location</h3>' : 
        '<h3><i class="fas fa-building"></i> Hostels Near This Location</h3>';
        
    let hostelHTML = `
        <div class="location-header">
            ${headerText}
        </div>
        <div class="hostels-container">
    `;
    
    if (hostels.length === 0) {
        hostelHTML += `
            <div class="no-results">
                <i class="fas fa-exclamation-circle"></i>
                <p>No hostels found near this location.</p>
                <p>Try searching in a different area.</p>
            </div>
        `;
    } else {
        hostels.forEach((hostel, index) => {
            const hostelId = hostel.place_id || `hostel-${index}`;
            const rating = hostel.rating;
            const totalReviews = hostel.user_ratings_total || 0;
            
            // Generate star rating
            let starsHTML = '';
            if (rating) {
                const fullStars = Math.floor(rating);
                const hasHalfStar = rating % 1 >= 0.5;
                
                for (let i = 0; i < fullStars; i++) {
                    starsHTML += '<i class="fas fa-star"></i>';
                }
                if (hasHalfStar) {
                    starsHTML += '<i class="fas fa-star-half-alt"></i>';
                }
                const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
                for (let i = 0; i < emptyStars; i++) {
                    starsHTML += '<i class="far fa-star"></i>';
                }
            }
            
            // Generate price level
            let priceHTML = '';
            const priceLevel = hostel.price_level || Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < priceLevel; i++) {
                priceHTML += '<i class="fas fa-dollar-sign"></i>';
            }
            
            // Generate amenities HTML
            let amenitiesHTML = '';
            if (hostel.details && hostel.details.amenities && hostel.details.amenities.length > 0) {
                amenitiesHTML = hostel.details.amenities.map(amenity => `
                    <div class="amenity" data-type="${amenity.name.toLowerCase()}">
                        <i class="${amenity.icon}"></i>
                        <span>${amenity.name}</span>
                    </div>
                `).join('');
            } else {
                // Default amenities for hostels
                const defaultAmenities = [
                    { icon: 'fas fa-wifi', name: 'WiFi' },
                    { icon: 'fas fa-coffee', name: 'Breakfast' },
                    { icon: 'fas fa-utensils', name: 'Kitchen' },
                    { icon: 'fas fa-tshirt', name: 'Laundry' }
                ];
                amenitiesHTML = defaultAmenities.map(amenity => `
                    <div class="amenity" data-type="${amenity.name.toLowerCase()}">
                        <i class="${amenity.icon}"></i>
                        <span>${amenity.name}</span>
                    </div>
                `).join('');
            }
            
            hostelHTML += `
                <div class="hostel-card" id="${hostelId}">
                    <div class="hostel-header">
                        <h4 class="hostel-name">${hostel.name}</h4>
                        <div class="share-container">
                            <button class="share-button" onclick="toggleShareOptions('${hostelId}')">
                                <i class="fas fa-share-alt"></i>
                            </button>
                            <div class="share-dropdown" id="share-dropdown-${hostelId}">
                                <button onclick="shareOnSocial('whatsapp', '${hostel.name}', ${hostel.geometry.location.lat}, ${hostel.geometry.location.lng})">
                                    <i class="fab fa-whatsapp"></i> WhatsApp
                                </button>
                                <button onclick="shareOnSocial('facebook', '${hostel.name}', ${hostel.geometry.location.lat}, ${hostel.geometry.location.lng})">
                                    <i class="fab fa-facebook"></i> Facebook
                                </button>
                                <button onclick="shareOnSocial('twitter', '${hostel.name}', ${hostel.geometry.location.lat}, ${hostel.geometry.location.lng})">
                                    <i class="fab fa-twitter"></i> Twitter
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    ${rating ? `
                        <div class="rating">
                            ${starsHTML}
                            <span>${rating.toFixed(1)}</span>
                            <span>(${totalReviews} reviews)</span>
                        </div>
                    ` : ''}
                    
                    <div class="hostel-details">
                        <div class="detail">
                            <strong>Address:</strong>
                            <span>${hostel.formatted_address}</span>
                            ${hostel.distance ? `
                                <div class="distance">
                                    <i class="fas fa-map-marker-alt"></i>
                                    <span>${hostel.distance} km away</span>
                                </div>
                            ` : ''}
                        </div>
                        
                        <div class="detail">
                            <strong>Price Level:</strong>
                            <div class="price">${priceHTML}</div>
                            ${hostel.phone ? `
                                <div class="phone">
                                    <i class="fas fa-phone"></i>
                                    <span>${hostel.phone}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="amenities">
                        ${amenitiesHTML}
                    </div>
                    
                    <div class="nearby-preview">
                        <div class="nearby-preview-title">Nearby Places:</div>
                        <div class="nearby-preview-items loading-nearby">Loading nearby places...</div>
                    </div>

                    <!-- Add action buttons -->
                    <div class="hostel-actions" style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
                        <button class="button primary-button directions-to-hostel-btn" 
                            data-hostel-lat="${hostel.geometry.location.lat}" 
                            data-hostel-lng="${hostel.geometry.location.lng}"
                            data-hostel-name="${hostel.name}">
                            <i class="fas fa-directions"></i> Get Directions
                        </button>
                        <button class="button outline-button nearby-places-btn" 
                            data-lat="${hostel.geometry.location.lat}" 
                            data-lng="${hostel.geometry.location.lng}"
                            data-name="${hostel.name}">
                            <i class="fas fa-compass"></i> Explore Nearby
                        </button>
                        <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hostel.name)}&query_place_id=${hostel.place_id}" 
                           target="_blank" class="button outline-button" style="text-decoration: none;">
                            <i class="fas fa-map-marked-alt"></i> View on Map
                        </a>
                    </div>
                </div>
            `;
            
            // Fetch nearby places for this hostel after a short delay to avoid API limits
            setTimeout(() => {
                const nearbyContainer = document.querySelector(`#${hostelId} .nearby-preview-items`);
                if (nearbyContainer) {
                    fetchNearbyPreview(hostel.geometry.location.lat, hostel.geometry.location.lng, nearbyContainer);
                }
            }, index * 500); // Stagger requests
        });
    }
    
    hostelHTML += '</div>';
    hostelResults.innerHTML = hostelHTML;
    
    // Add event listeners to the nearby places buttons
    document.querySelectorAll('.nearby-places-btn').forEach(button => {
        button.addEventListener('click', () => {
            const lat = parseFloat(button.getAttribute('data-lat'));
            const lng = parseFloat(button.getAttribute('data-lng'));
            const name = button.getAttribute('data-name');
            
            findNearbyPlaces(lat, lng, name);
        });
    });
    
    // Add event listeners to the directions buttons
    document.querySelectorAll('.directions-to-hostel-btn').forEach(button => {
        button.addEventListener('click', () => {
            const hostelLat = parseFloat(button.getAttribute('data-hostel-lat'));
            const hostelLng = parseFloat(button.getAttribute('data-hostel-lng'));
            const hostelName = button.getAttribute('data-hostel-name');
            
            getDirectionsToHostel(hostelLat, hostelLng, hostelName);
        });
    });
    
    // After rendering the hostels, fetch nearby place previews for each one
    document.querySelectorAll('.hostel-card').forEach((card, index) => {
        const button = card.querySelector('.nearby-places-btn');
        const previewContainer = card.querySelector('.nearby-preview-items');
        
        if (button && previewContainer) {
            const lat = parseFloat(button.getAttribute('data-lat'));
            const lng = parseFloat(button.getAttribute('data-lng'));
            
            // Stagger the requests to avoid hitting API limits
            setTimeout(() => {
                fetchNearbyPreview(lat, lng, previewContainer);
            }, index * 500);
        }
    });
    
    // Add CSS for share functionality
    const shareStyles = `
        <style>
        .hostel-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 10px;
        }
        
        .share-container {
            position: relative;
        }
        
        .share-button {
            padding: 5px 10px;
            background-color: #f0f0f0;
            border: 1px solid #ddd;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        }
        
        .share-button:hover {
            background-color: #e0e0e0;
        }
        
        .share-dropdown {
            position: absolute;
            right: 0;
            top: 100%;
            background-color: white;
            border: 1px solid #ddd;
            border-radius: 4px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.15);
            z-index: 1000;
            display: none;
            min-width: 150px;
        }
        
        .share-dropdown.active {
            display: block;
        }
        
        .share-dropdown button {
            display: block;
            width: 100%;
            padding: 8px 12px;
            border: none;
            background: none;
            text-align: left;
            cursor: pointer;
            font-size: 14px;
            color: #333;
        }
        
        .share-dropdown button:hover {
            background-color: #f5f5f5;
        }
        
        .share-dropdown button i {
            margin-right: 8px;
            width: 16px;
        }
        </style>
    `;
    
    if (!document.getElementById('share-styles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'share-styles';
        styleElement.innerHTML = shareStyles;
        document.head.appendChild(styleElement);
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', initApp);