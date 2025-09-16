// Fetch location suggestions from OpenCage API
async function fetchLocationSuggestions(query) {
    try {
        showLoadingIndicator(suggestions, 'Loading suggestions...');
        
        const response = await fetch(`${API_ENDPOINTS.geocode}?q=${encodeURIComponent(query)}&limit=5`);
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        renderSuggestions(data.results);
    } catch (error) {
        console.error('Error fetching autocomplete results:', error);
        suggestions.innerHTML = '<li>Error loading suggestions</li>';
    }
}

// Render suggestions list
function renderSuggestions(results) {
    suggestions.innerHTML = '';
    
    if (results.length === 0) {
        suggestions.innerHTML = '<li>No results found</li>';
        return;
    }
    
    results.forEach(result => {
        const listItem = document.createElement('li');
        listItem.textContent = result.formatted;
        
        // Add additional information if available
        if (result.components && result.components.country) {
            const details = document.createElement('small');
            details.textContent = ` (${result.components.country})`;
            details.style.color = '#777';
            listItem.appendChild(details);
        }
        
        listItem.addEventListener('click', () => {
            searchBox.value = result.formatted;
            suggestions.innerHTML = '';
            currentLocation = {
                lat: result.geometry.lat,
                lng: result.geometry.lng,
                address: result.formatted
            };
            
            // Trigger search after selecting suggestion
            displayLocationInfo(currentLocation);
            searchNearbyHostels(currentLocation);
        });
        
        suggestions.appendChild(listItem);
    });
}

// Geocode an address to coordinates using OpenCage
async function geocodeAddress(address) {
    const response = await fetch(`${API_ENDPOINTS.geocode}?q=${encodeURIComponent(address)}`);
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
        return data.results[0];
    }
    
    return null;
}

// Search for hostels near location using Azure Maps
async function searchNearbyHostels(location) {
    try {
        showLoadingIndicator(hostelResults, 'Searching for hostels near this location...');
        hostelResults.classList.remove('hidden');
        
        // First, use Azure Maps to find hostels via backend
        const hostelSearchUrl = `${API_ENDPOINTS.searchHostels}?query=hostel&limit=20&lat=${location.lat}&lon=${location.lng}&radius=5000`;
        
        const azureResponse = await fetch(hostelSearchUrl);
        
        if (!azureResponse.ok) {
            throw new Error('Failed to fetch hostels from Azure Maps');
        }
        
        const azureData = await azureResponse.json();
        
        if (azureData.results && azureData.results.length > 0) {
            // Get more details for each hostel using RapidAPI Google Places
            const hostels = await getHostelsDetails(azureData.results, location);
            renderHostelResults(hostels, location);
        } else {
            // If no hostels found, try broader accommodation search
            const fallbackUrl = `${API_ENDPOINTS.searchHostels}?query=accommodation&limit=20&lat=${location.lat}&lon=${location.lng}&radius=5000`;
            
            const fallbackResponse = await fetch(fallbackUrl);
            
            if (!fallbackResponse.ok) {
                throw new Error('Failed to fetch accommodations');
            }
            
            const fallbackData = await fallbackResponse.json();
            
            if (fallbackData.results && fallbackData.results.length > 0) {
                const accommodations = await getHostelsDetails(fallbackData.results, location);
                renderHostelResults(accommodations, location, true);
            } else {
                hostelResults.innerHTML = `
                    <div class="no-results">
                        <i class="fas fa-exclamation-circle"></i>
                        <p>No hostels or accommodations found near this location.</p>
                        <p>Try searching in a different area or zoom out.</p>
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error('Error searching for hostels:', error);
        hostelResults.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error searching for hostels: ${error.message}</p>
                <p>Please try again later or search in a different location.</p>
            </div>
        `;
    }
}

// Get detailed information about hostels using RapidAPI Google Places
async function getHostelsDetails(places, userLocation) {
    // Map Azure Maps results to expected format for rendering
    const placesWithDetails = places.map(place => {
        // Calculate distance if we have coordinates
        let distance = null;
        if (place.position && userLocation) {
            distance = calculateDistance(
                userLocation.lat,
                userLocation.lng,
                place.position.lat,
                place.position.lon
            ).toFixed(1);
        }
        
        // Extract phone number from Azure Maps data if available
        const phoneNumber = place.poi.phone || null;
        
        // Create a formatted object with Azure Maps data
        return {
            name: place.poi.name,
            formatted_address: place.address.freeformAddress,
            place_id: place.id,
            rating: place.poi.rating || null,
            user_ratings_total: place.poi.ratings || 0,
            geometry: {
                location: {
                    lat: place.position.lat,
                    lng: place.position.lon
                }
            },
            price_level: Math.floor(Math.random() * 3) + 1, // Random price level 1-3
            types: ['lodging'],
            distance: distance,
            phone: phoneNumber,
            details: {
                website: null,
                amenities: [],
                reviews: []
            }
        };
    });
    
    // Try to get more details using RapidAPI for the first few results
    try {
        // Only try to get details for the first 5 to avoid hitting API limits
        for (let i = 0; i < Math.min(5, placesWithDetails.length); i++) {
            const place = placesWithDetails[i];
            const query = `${place.name} hostel ${place.formatted_address}`;
            
            const placesUrl = `${API_ENDPOINTS.placeSearch}?query=${encodeURIComponent(query)}&region=en&language=en&type=lodging`;
            
            const options = {
                method: 'GET'
            };
            
            try {
                const response = await fetch(placesUrl, options);
                
                if (response.ok) {
                    const data = await response.json();
                    
                    if (data.results && data.results.length > 0) {
                        // Update with Google Places data (keeping the original name from Azure Maps)
                        const azureName = placesWithDetails[i].name;
                        const azurePhone = placesWithDetails[i].phone;
                        
                        placesWithDetails[i] = {
                            ...placesWithDetails[i],
                            ...data.results[0],
                            name: azureName, // Keep Azure Maps name
                            phone: azurePhone, // Keep Azure Maps phone number
                            distance: placesWithDetails[i].distance
                        };
                        
                        // Try to get place details for the first match
                        if (data.results[0].place_id) {
                            const detailsUrl = `${API_ENDPOINTS.placeDetails}?place_id=${data.results[0].place_id}&region=en&language=en`;
                            
                            const detailsResponse = await fetch(detailsUrl);
                            
                            if (detailsResponse.ok) {
                                const detailsData = await detailsResponse.json();
                                
                                if (detailsData.result) {
                                    // Extract amenities from types and attributes
                                    const amenities = [];
                                    
                                    // Map some common Google Places types to amenities
                                    const typesToAmenities = {
                                        'restaurant': { icon: 'fas fa-utensils', name: 'Restaurant' },
                                        'bar': { icon: 'fas fa-glass-cheers', name: 'Bar' },
                                        'store': { icon: 'fas fa-shopping-basket', name: 'Store' },
                                        'transit_station': { icon: 'fas fa-subway', name: 'Public Transit' },
                                        'atm': { icon: 'fas fa-money-bill-wave', name: 'ATM' },
                                        'bicycle_store': { icon: 'fas fa-bicycle', name: 'Bike Rental' },
                                        'parking': { icon: 'fas fa-parking', name: 'Parking' }
                                    };
                                    
                                    // Add amenities based on types
                                    if (detailsData.result.types) {
                                        detailsData.result.types.forEach(type => {
                                            if (typesToAmenities[type]) {
                                                amenities.push(typesToAmenities[type]);
                                            }
                                        });
                                    }
                                    
                                    // Extract reviews
                                    const reviews = detailsData.result.reviews || [];
                                    
                                    // Add additional amenities based on attributes if available
                                    if (detailsData.result.amenities) {
                                        detailsData.result.amenities.forEach(amenity => {
                                            amenities.push({
                                                icon: getAmenityIcon(amenity),
                                                name: amenity
                                            });
                                        });
                                    }
                                    
                                    // Use common amenities for hostels if none found
                                    if (amenities.length < 3) {
                                        const commonAmenities = [
                                            { icon: 'fas fa-wifi', name: 'Free WiFi' },
                                            { icon: 'fas fa-coffee', name: 'Breakfast' },
                                            { icon: 'fas fa-utensils', name: 'Kitchen' },
                                            { icon: 'fas fa-tshirt', name: 'Laundry' }
                                        ];
                                        
                                        // Add at least 3 common amenities
                                        for (let j = 0; j < Math.min(4, 3 - amenities.length); j++) {
                                            amenities.push(commonAmenities[j]);
                                        }
                                    }
                                    
                                    // Update details
                                    placesWithDetails[i].details = {
                                        ...detailsData.result,
                                        amenities: amenities,
                                        reviews: reviews
                                    };
                                    
                                    // Use rating and review count from Google if Azure doesn't have it
                                    if (!placesWithDetails[i].rating && detailsData.result.rating) {
                                        placesWithDetails[i].rating = detailsData.result.rating;
                                    }
                                    
                                    if (!placesWithDetails[i].user_ratings_total && detailsData.result.user_ratings_total) {
                                        placesWithDetails[i].user_ratings_total = detailsData.result.user_ratings_total;
                                    }
                                    
                                    // Use phone number from Google if Azure doesn't have it
                                    if (!placesWithDetails[i].phone && detailsData.result.formatted_phone_number) {
                                        placesWithDetails[i].phone = detailsData.result.formatted_phone_number;
                                    }
                                }
                            }
                        }
                    }
                }
            } catch (error) {
                console.error(`Error fetching details for ${place.name}:`, error);
                // Continue with next place if there's an error
            }
        }
    } catch (error) {
        console.error('Error fetching detailed data:', error);
        // Continue with the basic data we have
    }
    
    return placesWithDetails;
}

// Function to fetch nearby place previews
async function fetchNearbyPreview(lat, lon, container, selectedPlaceFilters = [], selectedTransportFilters = []) {
    try {
        const radius = 2000; // 2km radius
        let previewHTML = '';
        let hasAnyItems = false;
        
        // Fetch and process all place categories
        for (const category of placeCategories) {
            const url = `${API_ENDPOINTS.nearbyPlaces}?query=${encodeURIComponent(category.query)}&lat=${lat}&lon=${lon}&radius=${radius}`;
            
            const response = await fetch(url);
            const data = await response.json();
            
            const count = data.results ? data.results.length : 0;
            
            // Only add to preview if count > 0
            if (count > 0) {
                hasAnyItems = true;
                // Store the category query as data attribute for easier filtering
                previewHTML += `
                    <span class="nearby-item" data-category="${category.query}" data-count="${count}">
                        <i class="${category.icon}"></i> ${count} ${category.name}
                    </span>
                `;
            }
        }
        
        // Fetch and process all transport categories
        for (const transport of transportCategories) {
            const url = `${API_ENDPOINTS.nearbyPlaces}?query=${encodeURIComponent(transport.query)}&lat=${lat}&lon=${lon}&radius=${radius}`;
            
            const response = await fetch(url);
            const data = await response.json();
            
            const count = data.results ? data.results.length : 0;
            
            // Only add to preview if count > 0
            if (count > 0) {
                hasAnyItems = true;
                // Store the transport query as data attribute for easier filtering
                previewHTML += `
                    <span class="nearby-item" data-category="${transport.query}" data-count="${count}">
                        <i class="${transport.icon}"></i> ${count} ${transport.name}
                    </span>
                `;
            }
        }
        
        // Update the container with the preview data
        if (hasAnyItems) {
            container.innerHTML = previewHTML;
        } else {
            container.innerHTML = '<span class="no-nearby">No notable places found nearby</span>';
        }
        
        // Highlight the items that match current filters if any
        if (selectedPlaceFilters.length > 0 || selectedTransportFilters.length > 0) {
            container.querySelectorAll('.nearby-item').forEach(item => {
                const category = item.dataset.category;
                if (selectedPlaceFilters.includes(category) || selectedTransportFilters.includes(category)) {
                    item.classList.add('filter-highlight');
                } else {
                    item.classList.remove('filter-highlight');
                }
            });
        }
    } catch (error) {
        console.error('Error fetching nearby preview:', error);
        container.innerHTML = 'Unable to load nearby places';
    }
}