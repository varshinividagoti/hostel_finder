// Nearby Places Functionality with Azure Maps

// Place and transport categories with colors and icons
const extendedPlaceCategories = [
    { name: 'Restaurants', query: 'restaurant', color: '#E53935', icon: 'fas fa-utensils' },
    { name: 'Attractions', query: 'tourist attraction', color: '#43A047', icon: 'fas fa-landmark' },
    { name: 'Nightlife', query: 'bar OR club', color: '#9C27B0', icon: 'fas fa-glass-cheers' },
    { name: 'Shopping', query: 'shop OR mall', color: '#FF9800', icon: 'fas fa-shopping-bag' },
    { name: 'Universities & Colleges', query: 'university college', color: '#9C27B0', icon: 'fas fa-graduation-cap' },
    { name: 'IT Offices & Solutions', query: 'it office software company', color: '#00BCD4', icon: 'fas fa-laptop-code' }
];

const extendedTransportCategories = [
    { name: 'Metro/Subway', query: 'subway station', color: '#3F51B5', icon: 'fas fa-subway' },
    { name: 'Bus Stop', query: 'bus stop', color: '#607D8B', icon: 'fas fa-bus' },
    { name: 'Train Station', query: 'train station', color: '#795548', icon: 'fas fa-train' }
];

// Initialize nearby places modal and event handlers
function initializeNearbyPlaces() {
    // Initialize modal close handlers
    const closeModal = document.querySelector('.close-modal');
    const modal = document.getElementById('nearby-places-modal');
    
    if (closeModal && modal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
}

// Load Azure Maps script if not already loaded
function loadAzureMapsScript() {
    return new Promise((resolve, reject) => {
        if (typeof atlas !== 'undefined') {
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = 'https://atlas.microsoft.com/sdk/javascript/mapcontrol/2/atlas.min.js';
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
            // Also load the CSS
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://atlas.microsoft.com/sdk/javascript/mapcontrol/2/atlas.min.css';
            document.head.appendChild(link);
            
            resolve();
        };
        script.onerror = reject;
        
        document.head.appendChild(script);
    });
}

// Main function to find and display nearby places
async function findNearbyPlaces(lat, lon, hostelName) {
    const modal = document.getElementById('nearby-places-modal');
    const placesList = document.getElementById('nearby-places-list');
    const mapContainer = document.getElementById('nearby-map');
    const radius = 2000; // 2km radius
    
    if (!modal || !placesList) {
        console.error('Modal elements not found');
        return;
    }
    
    modal.style.display = 'block';
    placesList.innerHTML = '<p><i class="fas fa-spinner fa-spin"></i> Loading nearby places...</p>';
    
    // Hide map for now and focus on just showing the places list
    if (mapContainer) {
        mapContainer.style.display = 'none';
    }
    
    try {
        let resultsHTML = `<h3>Places Near ${hostelName || 'Hostel'}</h3>`;
        let totalPlacesFound = 0;
        
        // Fetch places for each category
        for (const category of extendedPlaceCategories) {
            try {
                const url = `${API_ENDPOINTS.nearbyPlaces}?query=${encodeURIComponent(category.query)}&lat=${lat}&lon=${lon}&radius=${radius}`;
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                
                if (data.error) {
                    throw new Error(data.error);
                }
                
                resultsHTML += `<div class="place-category">
                    <span class="category-bullet" style="background-color: ${category.color};"></span>
                    <i class="${category.icon}"></i> ${category.name}
                </div>`;
                
                if (data.results && data.results.length > 0) {
                    totalPlacesFound += data.results.length;
                    data.results.slice(0, 5).forEach((place, i) => {
                        // Calculate distance in meters
                        const distance = calculateDistance(lat, lon, place.position.lat, place.position.lon) * 1000;
                        const distanceDisplay = distance < 1000 ? 
                            `${Math.round(distance)}m` : 
                            `${(distance/1000).toFixed(1)}km`;
                        
                        resultsHTML += `
                            <div class="place-item">
                                <div class="place-name">${i + 1}. ${place.poi.name}</div>
                                <div class="place-distance">${distanceDisplay} away</div>
                                ${place.address.streetName ? `<div class="place-address">${place.address.streetName}</div>` : ''}
                                <div class="place-actions">
                                    <button class="directions-btn button outline-button" 
                                      data-origin-lat="${lat}" 
                                      data-origin-lon="${lon}" 
                                      data-dest-lat="${place.position.lat}" 
                                      data-dest-lon="${place.position.lon}" 
                                      data-name="${place.poi.name}">
                                        <i class="fas fa-directions"></i> Get Directions
                                    </button>
                                </div>
                            </div>
                        `;
                    });
                } else {
                    resultsHTML += `<div class="place-item no-places">No ${category.name.toLowerCase()} found nearby</div>`;
                }
            } catch (error) {
                console.error(`Error fetching ${category.name}:`, error);
                resultsHTML += `<div class="place-item error">Error loading ${category.name.toLowerCase()}: ${error.message}</div>`;
            }
        }
        
        // Add transport categories
        resultsHTML += `<div class="place-category">
            <span class="category-bullet" style="background-color: #3F51B5;"></span>
            <i class="fas fa-bus"></i> Public Transportation
        </div>`;
        
        for (const transport of extendedTransportCategories) {
            try {
                const url = `${API_ENDPOINTS.nearbyPlaces}?query=${encodeURIComponent(transport.query)}&lat=${lat}&lon=${lon}&radius=${radius}`;
                const response = await fetch(url);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                
                if (data.error) {
                    throw new Error(data.error);
                }
                
                resultsHTML += `<div class="subcategory">
                    <span class="category-bullet" style="background-color: ${transport.color};"></span>
                    <i class="${transport.icon}"></i> ${transport.name}
                </div>`;
                
                if (data.results && data.results.length > 0) {
                    totalPlacesFound += data.results.length;
                    data.results.slice(0, 5).forEach((place, i) => {
                        // Calculate distance
                        const distance = calculateDistance(lat, lon, place.position.lat, place.position.lon) * 1000;
                        const distanceDisplay = distance < 1000 ? 
                            `${Math.round(distance)}m` : 
                            `${(distance/1000).toFixed(1)}km`;
                            
                        resultsHTML += `
                            <div class="place-item">
                                <div class="place-name">${i + 1}. ${place.poi.name}</div>
                                <div class="place-distance">${distanceDisplay} away</div>
                                ${place.address.streetName ? `<div class="place-address">${place.address.streetName}</div>` : ''}
                                <div class="place-actions">
                                    <button class="directions-btn button outline-button" 
                                      data-origin-lat="${lat}" 
                                      data-origin-lon="${lon}" 
                                      data-dest-lat="${place.position.lat}" 
                                      data-dest-lon="${place.position.lon}" 
                                      data-name="${place.poi.name}">
                                        <i class="fas fa-directions"></i> Get Directions
                                    </button>
                                </div>
                            </div>
                        `;
                    });
                } else {
                    resultsHTML += `<div class="place-item no-places">No ${transport.name.toLowerCase()} found nearby</div>`;
                }
            } catch (error) {
                console.error(`Error fetching ${transport.name}:`, error);
                resultsHTML += `<div class="place-item error">Error loading ${transport.name.toLowerCase()}: ${error.message}</div>`;
            }
        }
        
        if (totalPlacesFound === 0) {
            resultsHTML += '<div class="no-results"><i class="fas fa-exclamation-circle"></i><p>No places found nearby. The area might be rural or the APIs might be experiencing issues.</p></div>';
        }
        
        placesList.innerHTML = resultsHTML;
        
        // Add event listeners for the direction buttons
        attachDirectionButtonHandlers();
        
    } catch (error) {
        console.error('Error in findNearbyPlaces:', error);
        placesList.innerHTML = `<p class="error">Error loading nearby places: ${error.message}<br>Please try again later.</p>`;
    }
}

// Function to attach event handlers to direction buttons
function attachDirectionButtonHandlers() {
    // For regular list buttons
    document.querySelectorAll('.directions-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent any default action
            
            const originLat = button.getAttribute('data-origin-lat');
            const originLon = button.getAttribute('data-origin-lon');
            const destLat = button.getAttribute('data-dest-lat');
            const destLon = button.getAttribute('data-dest-lon');
            const name = button.getAttribute('data-name');
            
            // Open Google Maps in a new tab
            openDirectionsInGoogleMaps(
                {lat: originLat, lon: originLon},
                {lat: destLat, lon: destLon},
                name
            );
        });
    });
    
    // Add listener for popup buttons - needs to be handled differently since they're in the map popup
    document.querySelectorAll('.popup-directions-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent any default action
            
            const originLat = button.getAttribute('data-origin-lat');
            const originLon = button.getAttribute('data-origin-lon');
            const destLat = button.getAttribute('data-dest-lat');
            const destLon = button.getAttribute('data-dest-lon');
            const name = button.getAttribute('data-name');
            
            // Open Google Maps in a new tab
            openDirectionsInGoogleMaps(
                {lat: originLat, lon: originLon},
                {lat: destLat, lon: destLon},
                name
            );
        });
    });
    
    // Special handling for popup buttons that might be added later
    // Use event delegation since popups are dynamically created
    document.addEventListener('click', (e) => {
        if (e.target && (e.target.classList.contains('popup-directions-btn') || 
                         (e.target.parentElement && e.target.parentElement.classList.contains('popup-directions-btn')))) {
            e.preventDefault();
            
            // Get the button (might be the icon inside the button)
            const button = e.target.classList.contains('popup-directions-btn') ? 
                           e.target : e.target.parentElement;
            
            const originLat = button.getAttribute('data-origin-lat');
            const originLon = button.getAttribute('data-origin-lon');
            const destLat = button.getAttribute('data-dest-lat');
            const destLon = button.getAttribute('data-dest-lon');
            const name = button.getAttribute('data-name');
            
            // Open Google Maps in a new tab
            openDirectionsInGoogleMaps(
                {lat: originLat, lon: originLon},
                {lat: destLat, lon: destLon},
                name
            );
        }
    });
}

// Function to open Google Maps directions in a new tab
function openDirectionsInGoogleMaps(origin, destination, destinationName) {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lon}&destination=${destination.lat},${destination.lon}&destination_name=${encodeURIComponent(destinationName)}`;
    window.open(url, '_blank');
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeNearbyPlaces);