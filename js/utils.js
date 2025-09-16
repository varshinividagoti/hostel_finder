// Calculate distance between two coordinates in kilometers
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
        Math.sin(dLon/2) * Math.sin(dLon/2); 
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const distance = R * c; // Distance in km
    
    return distance;
}

// Convert degrees to radians
function deg2rad(deg) {
    return deg * (Math.PI/180);
}

// Show loading indicator
function showLoadingIndicator(element, text) {
    element.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin"></i>
            ${text}
        </div>
    `;
}

// Show notification at the bottom of the screen
function showNotification(message, duration = 3000, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    
    // Add icon based on type
    const icon = type === 'success' ? 'fas fa-check-circle' : 
                 type === 'error' ? 'fas fa-exclamation-triangle' :
                 type === 'warning' ? 'fas fa-exclamation-circle' :
                 'fas fa-info-circle';
    
    notification.innerHTML = `<i class="${icon}"></i> ${message}`;
    
    // Choose colors based on type
    let backgroundColor, borderColor;
    switch(type) {
        case 'success':
            backgroundColor = '#4CAF50';
            borderColor = '#45a049';
            break;
        case 'error':
            backgroundColor = '#f44336';
            borderColor = '#da190b';
            break;
        case 'warning':
            backgroundColor = '#ff9800';
            borderColor = '#f57c00';
            break;
        default:
            backgroundColor = '#2196F3';
            borderColor = '#0b7dda';
    }
    
    // Style the notification with better visibility
    Object.assign(notification.style, {
        position: 'fixed',
        bottom: '100px', // Higher position to avoid footer
        right: '20px',
        backgroundColor: backgroundColor,
        color: 'white',
        padding: '12px 20px',
        borderRadius: '8px',
        border: `2px solid ${borderColor}`,
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)', // Stronger shadow
        zIndex: '10000', // Higher z-index
        opacity: '0',
        transition: 'all 0.3s ease',
        transform: 'translateX(100%)', // Slide in effect
        maxWidth: '300px',
        minWidth: '200px',
        fontSize: '14px',
        fontWeight: '500',
        lineHeight: '1.4',
        backdropFilter: 'blur(10px)', // Add blur backdrop
        WebkitBackdropFilter: 'blur(10px)'
    });
    
    // Style the icon
    const iconElement = notification.querySelector('i');
    if (iconElement) {
        iconElement.style.marginRight = '8px';
        iconElement.style.fontSize = '16px';
    }
    
    // Add to document
    document.body.appendChild(notification);
    
    // Show notification with slide-in animation
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Add hover effect to pause auto-hide
    let timeoutId = setTimeout(() => hideNotification(), duration);
    
    notification.addEventListener('mouseenter', () => {
        clearTimeout(timeoutId);
        notification.style.transform = 'translateX(-5px) scale(1.02)';
    });
    
    notification.addEventListener('mouseleave', () => {
        notification.style.transform = 'translateX(0) scale(1)';
        timeoutId = setTimeout(() => hideNotification(), 1000);
    });
    
    // Add click to close
    notification.addEventListener('click', () => {
        clearTimeout(timeoutId);
        hideNotification();
    });
    
    function hideNotification() {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }
}

// Helper function to get an appropriate icon for amenities
function getAmenityIcon(amenityName) {
    const amenityIcons = {
        'wifi': 'fas fa-wifi',
        'breakfast': 'fas fa-coffee',
        'kitchen': 'fas fa-utensils',
        'laundry': 'fas fa-tshirt',
        'locker': 'fas fa-lock',
        'shower': 'fas fa-shower',
        'bar': 'fas fa-glass-cheers',
        'luggage': 'fas fa-luggage-cart',
        'reception': 'fas fa-concierge-bell',
        'tv': 'fas fa-tv',
        'pool': 'fas fa-swimming-pool',
        'parking': 'fas fa-parking',
        'air conditioning': 'fas fa-snowflake',
        'heating': 'fas fa-temperature-high',
        'elevator': 'fas fa-arrow-up',
        'terrace': 'fas fa-umbrella-beach',
        'garden': 'fas fa-leaf',
        'bicycle': 'fas fa-bicycle'
    };
    
    // Check if the amenity name contains any of our known keywords
    const amenityLower = amenityName.toLowerCase();
    for (const [keyword, icon] of Object.entries(amenityIcons)) {
        if (amenityLower.includes(keyword)) {
            return icon;
        }
    }
    
    // Default icon if no match
    return 'fas fa-check-circle';
}

// Display location information
function displayLocationInfo(location) {
    locationInfo.innerHTML = `
        <div class="location-header">
            <h3><i class="fas fa-map-marker-alt"></i> Location Details</h3>
            <button id="copy-coords" class="button outline-button" title="Copy coordinates to clipboard">
                <i class="fas fa-copy"></i>
            </button>
        </div>
        <div class="location-body">
            <strong>Address:</strong><br>
            ${location.address}<br><br>
            <strong>Coordinates:</strong><br>
            Latitude: ${location.lat.toFixed(6)}<br>
            Longitude: ${location.lng.toFixed(6)}<br><br>
            <a href="https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}" 
            target="_blank" class="map-link">
                <i class="fas fa-external-link-alt"></i> View on Google Maps
            </a>
        </div>
    `;
    
    locationInfo.classList.remove('hidden');
    
    // Add copy coordinates functionality
    document.getElementById('copy-coords').addEventListener('click', () => {
        const coordsText = `${location.lat.toFixed(6)},${location.lng.toFixed(6)}`;
        navigator.clipboard.writeText(coordsText)
            .then(() => showNotification('✓ Coordinates copied to clipboard', 2000, 'success'))
            .catch(err => console.error('Could not copy coordinates:', err));
    });
}

// Toggle share options dropdown
function toggleShareOptions(hostelId) {
    const dropdown = document.getElementById(`share-dropdown-${hostelId}`);
    
    // Close all other dropdowns first
    document.querySelectorAll('.share-dropdown.active').forEach(el => {
        if (el.id !== `share-dropdown-${hostelId}`) {
            el.classList.remove('active');
        }
    });
    
    // Toggle this dropdown
    dropdown.classList.toggle('active');
}

// Share on social media platforms
function shareOnSocial(platform, hostelName, lat, lon) {
    const url = window.location.origin + `/hostel-location/?lat=${lat}&lon=${lon}&name=${encodeURIComponent(hostelName)}`;
    const text = `Check out this hostel: ${hostelName}`;
    
    let shareUrl;
    
    switch(platform) {
        case 'whatsapp':
            shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`;
            break;
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
            break;
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
            break;
    }
    
    // Open share window
    window.open(shareUrl, '_blank', 'width=600,height=400');
    
    // Show notification
    showNotification(`✓ Sharing ${hostelName} on ${platform.charAt(0).toUpperCase() + platform.slice(1)}`, 2000, 'success');
    
    // Close dropdown after sharing
    setTimeout(() => {
        document.querySelectorAll('.share-dropdown.active').forEach(el => {
            el.classList.remove('active');
        });
    }, 300);
}

// Get directions to a specific hostel
function getDirectionsToHostel(hostelLat, hostelLng, hostelName) {
    // Check if we have a current location or search location to start from
    if (currentLocation) {
        // Use the current location as starting point
        const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.lat},${currentLocation.lng}&destination=${hostelLat},${hostelLng}&destination_name=${encodeURIComponent(hostelName)}`;
        window.open(directionsUrl, '_blank');
        showNotification(`✓ Opening directions to ${hostelName}`, 2000, 'success');
    } else {
        // If no current location, try to get user's current location
        if (navigator.geolocation) {
            showNotification('Getting your location for directions...', 3000, 'info');
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userLat = position.coords.latitude;
                    const userLng = position.coords.longitude;
                    const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${hostelLat},${hostelLng}&destination_name=${encodeURIComponent(hostelName)}`;
                    window.open(directionsUrl, '_blank');
                    showNotification(`Opening directions to ${hostelName}`);
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    // Fallback: just open the destination on Google Maps
                    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${hostelLat},${hostelLng}&query_place_name=${encodeURIComponent(hostelName)}`;
                    window.open(fallbackUrl, '_blank');
                    showNotification(`Opening ${hostelName} on Google Maps`);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        } else {
            // Geolocation not supported, just open the destination
            const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${hostelLat},${hostelLng}&query_place_name=${encodeURIComponent(hostelName)}`;
            window.open(fallbackUrl, '_blank');
            showNotification(`Opening ${hostelName} on Google Maps`);
        }
    }
}

// Add event listener to close dropdowns when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('.share-container')) {
        document.querySelectorAll('.share-dropdown.active').forEach(el => {
            el.classList.remove('active');
        });
    }
});
