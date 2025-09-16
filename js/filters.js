// Add filter button and dropdown functionality
function addFilterButton() {
    try {
        // First check if button already exists to prevent duplicates
        if (document.getElementById('filter-button')) {
            console.log('Filter button already exists');
            return;
        }
        
        // Get the search buttons container
        const searchButtons = document.querySelector('.search-buttons');
        if (!searchButtons) {
            console.error('Could not find search buttons container');
            return;
        }
        
        // Create the filter button
        const filterButton = document.createElement('button');
        filterButton.id = 'filter-button';
        filterButton.className = 'button outline-button';
        filterButton.innerHTML = '<i class="fas fa-filter"></i> Filter';
        
        // Add filter button to search buttons container
        searchButtons.appendChild(filterButton);
        
        // Create filter dropdown container
        const filterDropdown = document.createElement('div');
        filterDropdown.id = 'filter-dropdown';
        filterDropdown.className = 'filter-dropdown';
        filterDropdown.style.display = 'none';
        filterDropdown.style.position = 'absolute';
        filterDropdown.style.zIndex = '10000';
        
        // Add filter options HTML
        filterDropdown.innerHTML = `
            <div class="filter-header">
                <h3>Filter Hostels</h3>
                <button id="close-filter" class="button outline-button">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="filter-section">
                <label>Price Range:</label>
                <div class="price-range">
                    <label><input type="checkbox" name="price" value="1"> $ Budget</label>
                    <label><input type="checkbox" name="price" value="2"> $$ Mid-range</label>
                    <label><input type="checkbox" name="price" value="3"> $$$ Premium</label>
                </div>
            </div>
            <div class="filter-section">
                <label>Minimum Rating:</label>
                <div class="rating-filter">
                    <label><input type="radio" name="rating" value="0" checked> Any</label>
                    <label><input type="radio" name="rating" value="3"> 3+ Stars</label>
                    <label><input type="radio" name="rating" value="4"> 4+ Stars</label>
                </div>
            </div>
            <div class="filter-section">
                <label>Amenities:</label>
                <div class="amenities-filter">
                    <label><input type="checkbox" name="amenity" value="wifi" data-type="amenity"> WiFi</label>
                    <label><input type="checkbox" name="amenity" value="breakfast" data-type="amenity"> Breakfast</label>
                    <label><input type="checkbox" name="amenity" value="kitchen" data-type="amenity"> Kitchen</label>
                    <label><input type="checkbox" name="amenity" value="locker" data-type="amenity"> Lockers</label>
                </div>
            </div>
            <div class="filter-section">
                <label>Nearby Places:</label>
                <div class="nearby-places-filter">
                    ${placeCategories.map(category => `
                        <label><input type="checkbox" data-type="place" value="${category.query}"> 
                            <i class="${category.icon}"></i> ${category.name}
                        </label>
                    `).join('')}
                </div>
            </div>
            <div class="filter-section">
                <label>Transport Options:</label>
                <div class="transport-filter">
                    ${transportCategories.map(transport => `
                        <label><input type="checkbox" data-type="transport" value="${transport.query}"> 
                            <i class="${transport.icon}"></i> ${transport.name}
                        </label>
                    `).join('')}
                </div>
            </div>
            <div class="filter-buttons">
                <button id="apply-filters" class="button primary-button">Apply Filters</button>
                <button id="reset-filters" class="button outline-button">Reset</button>
            </div>
        `;
        
        // Add dropdown to the search container
        const searchContainer = document.querySelector('.search-container');
        if (!searchContainer) {
            console.error('Could not find search container');
            return;
        }
        searchContainer.appendChild(filterDropdown);
        
        // Add event listeners for the filter button
        filterButton.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (filterDropdown.style.display === 'none') {
                // Calculate position
                const buttonRect = filterButton.getBoundingClientRect();
                const topPosition = buttonRect.bottom + window.scrollY + 5;
                
                // Position the dropdown
                filterDropdown.style.top = `${topPosition}px`;
                filterDropdown.style.right = '20px';
                filterDropdown.style.display = 'block';
            } else {
                filterDropdown.style.display = 'none';
            }
        });
        
        // Add event listener for close button
        document.getElementById('close-filter').addEventListener('click', () => {
            filterDropdown.style.display = 'none';
        });
        
        // Add event listener for apply filters button
        document.getElementById('apply-filters').addEventListener('click', () => {
            applyFilters();
            filterDropdown.style.display = 'none';
        });
        
        // Add event listener for reset filters button
        document.getElementById('reset-filters').addEventListener('click', () => {
            resetFilters();
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!filterDropdown.contains(e.target) && e.target !== filterButton && filterDropdown.style.display === 'block') {
                filterDropdown.style.display = 'none';
            }
        });
        
        console.log('Filter button added successfully');
    } catch (error) {
        console.error('Error adding filter button:', error);
    }
}

// Apply filters to hostel results
async function applyFilters() {
    try {
        console.log('Starting to apply filters...');
        
        // Get all hostel cards
        const hostelCards = document.querySelectorAll('.hostel-card');
        console.log(`Found ${hostelCards.length} hostel cards before filtering`);
        
        // Get selected filter values
        const selectedPrices = Array.from(document.querySelectorAll('input[name="price"]:checked'))
            .map(checkbox => parseInt(checkbox.value));
        const minRating = parseFloat(document.querySelector('input[name="rating"]:checked').value);
        const selectedAmenities = Array.from(document.querySelectorAll('input[name="amenity"]:checked'))
            .map(checkbox => checkbox.value);
        const selectedPlaceFilters = Array.from(document.querySelectorAll('input[data-type="place"]:checked'))
            .map(checkbox => checkbox.value);
        const selectedTransportFilters = Array.from(document.querySelectorAll('input[data-type="transport"]:checked'))
            .map(checkbox => checkbox.value);
        
        console.log('Active filters:', {
            prices: selectedPrices,
            minRating,
            amenities: selectedAmenities,
            places: selectedPlaceFilters,
            transport: selectedTransportFilters
        });
        
        // Count active filters
        const activeFilterCount = 
            (selectedPrices.length > 0 ? 1 : 0) +
            (minRating > 0 ? 1 : 0) +
            (selectedAmenities.length > 0 ? 1 : 0) +
            (selectedPlaceFilters.length > 0 ? 1 : 0) +
            (selectedTransportFilters.length > 0 ? 1 : 0);
        
        console.log(`Total active filter categories: ${activeFilterCount}`);
        
        // If no filters are active, show all hostels
        if (activeFilterCount === 0) {
            console.log('No filters active, showing all hostels');
            document.querySelectorAll('.hostel-card').forEach(card => {
                card.style.display = 'block';
                
                // Reset any highlighting on nearby items
                const nearbyItems = card.querySelectorAll('.nearby-item');
                nearbyItems.forEach(item => {
                    item.classList.remove('filter-highlight');
                });
            });
            
            // Remove any "no results" message
            const noResultsMsg = document.querySelector('.no-filter-results');
            if (noResultsMsg) {
                noResultsMsg.parentNode.removeChild(noResultsMsg);
            }
            
            showNotification('Filters cleared - Showing all hostels', 3000, 'info');
            return;
        }
        
        let filteredCount = 0;
        
        // Filter each hostel card
        for (const card of hostelCards) {
            let shouldShow = true;
            const filterResults = {};
            
            // Apply price filter if selected
            if (selectedPrices.length > 0) {
                const priceElement = card.querySelector('.price');
                if (priceElement) {
                    const dollarSigns = priceElement.querySelectorAll('.fa-dollar-sign');
                    const priceLevel = dollarSigns ? dollarSigns.length : 0;
                    filterResults.price = selectedPrices.includes(priceLevel);
                    if (!filterResults.price) shouldShow = false;
                } else {
                    filterResults.price = false;
                    shouldShow = false;
                }
            }
            
            // Apply rating filter if selected
            if (minRating > 0 && shouldShow) {
                const ratingElement = card.querySelector('.rating span');
                if (ratingElement) {
                    const ratingText = ratingElement.textContent;
                    const rating = parseFloat(ratingText);
                    filterResults.rating = !isNaN(rating) && rating >= minRating;
                    if (!filterResults.rating) shouldShow = false;
                } else {
                    filterResults.rating = false;
                    shouldShow = false;
                }
            }

            // Apply amenity filters if selected
            if (selectedAmenities.length > 0 && shouldShow) {
                console.log(`Checking amenities for card: ${card.id || 'unknown'}`);
                console.log(`Looking for amenities:`, selectedAmenities);
                
                // Find all amenity elements in this card
                const amenityElements = card.querySelectorAll('.amenity');
                console.log(`Found ${amenityElements.length} amenity elements in card`);
                
                // Get all available amenities in this card
                const availableAmenities = Array.from(amenityElements).map(element => {
                    // Try different ways to get the amenity type
                    return element.getAttribute('data-type') || 
                           element.getAttribute('data-amenity') || 
                           element.className.split(' ').find(cls => cls.startsWith('amenity-')) ||
                           element.textContent.toLowerCase().trim();
                });
                
                console.log(`Available amenities in card:`, availableAmenities);
                
                // Check if all selected amenities are available
                const hasAllAmenities = selectedAmenities.every(amenity => {
                    const found = availableAmenities.some(available => {
                        // Try exact match first
                        if (available === amenity) return true;
                        
                        // Try partial match (in case of class names like 'amenity-wifi')
                        if (available && available.includes(amenity)) return true;
                        
                        // Try case-insensitive match
                        if (available && available.toLowerCase() === amenity.toLowerCase()) return true;
                        
                        return false;
                    });
                    
                    console.log(`Amenity '${amenity}' found: ${found}`);
                    return found;
                });
                
                filterResults.amenities = hasAllAmenities;
                console.log(`All required amenities found: ${hasAllAmenities}`);
                
                if (!hasAllAmenities) shouldShow = false;
            }
            
            // Apply nearby place and transport filters
            if ((selectedPlaceFilters.length > 0 || selectedTransportFilters.length > 0) && shouldShow) {
                const nearbyPreview = card.querySelector('.nearby-preview');
                let nearbyFilterPassed = true;
                
                if (nearbyPreview) {
                    // Reset highlight for all items
                    nearbyPreview.querySelectorAll('.nearby-item').forEach(item => {
                        item.classList.remove('filter-highlight');
                    });
                    
                    // Check place filters
                    if (selectedPlaceFilters.length > 0) {
                        const placeFiltersPassed = selectedPlaceFilters.every(filter => {
                            const item = nearbyPreview.querySelector(`.nearby-item[data-category="${filter}"]`);
                            if (!item) return false;
                            
                            const count = parseInt(item.dataset.count || '0');
                            const passes = count > 0;
                            
                            // Highlight if found and has items
                            if (passes) {
                                item.classList.add('filter-highlight');
                            }
                            
                            return passes;
                        });
                        
                        if (!placeFiltersPassed) {
                            nearbyFilterPassed = false;
                        }
                    }
                    
                    // Check transport filters
                    if (selectedTransportFilters.length > 0 && nearbyFilterPassed) {
                        const transportFiltersPassed = selectedTransportFilters.every(filter => {
                            const item = nearbyPreview.querySelector(`.nearby-item[data-category="${filter}"]`);
                            if (!item) return false;
                            
                            const count = parseInt(item.dataset.count || '0');
                            const passes = count > 0;
                            
                            // Highlight if found and has items
                            if (passes) {
                                item.classList.add('filter-highlight');
                            }
                            
                            return passes;
                        });
                        
                        if (!transportFiltersPassed) {
                            nearbyFilterPassed = false;
                        }
                    }
                } else {
                    // If no nearby preview exists, fail the filter
                    nearbyFilterPassed = false;
                }
                
                filterResults.nearby = nearbyFilterPassed;
                if (!nearbyFilterPassed) shouldShow = false;
            }
            
            // Log the results for this card
            console.log(`Hostel ${card.id || 'unknown'}: ${shouldShow ? 'PASS' : 'FAIL'}`, filterResults);
            
            // Show or hide based on results
            card.style.display = shouldShow ? 'block' : 'none';
            
            if (shouldShow) {
                filteredCount++;
            }
        }
        
        console.log(`${filteredCount} hostels passed all filters`);

        // Handle case when no results match filters
        if (filteredCount === 0) {
            // Show "no results" message
            const resultsContainer = document.querySelector('.hostels-container') || hostelResults;
            if (resultsContainer) {
                // Remove existing message if it exists
                const existingMsg = resultsContainer.querySelector('.no-filter-results');
                if (existingMsg) {
                    resultsContainer.removeChild(existingMsg);
                }
                
                const noResultsMsg = document.createElement('div');
                noResultsMsg.className = 'no-filter-results';
                noResultsMsg.innerHTML = `
                    <i class="fas fa-filter"></i>
                    <p>No hostels match your filters.</p>
                    <p>Try adjusting your filter criteria.</p>
                `;
                resultsContainer.appendChild(noResultsMsg);
            }
        } else {
            // Remove any existing "no results" message
            const noResultsMsg = document.querySelector('.no-filter-results');
            if (noResultsMsg) {
                noResultsMsg.parentNode.removeChild(noResultsMsg);
            }
        }
        
        showNotification(`✓ Filters applied: ${filteredCount} hostel${filteredCount === 1 ? '' : 's'} found`, 3000, 'success');
    } catch (error) {
        console.error('Error applying filters:', error);
        showNotification('Error applying filters. Please try again.', 4000, 'error');
    }
}

// Reset all filters to their default state
function resetFilters() {
    try {
        console.log('Resetting all filters...');
        
        // Reset price filters - uncheck all
        document.querySelectorAll('input[name="price"]').forEach(input => {
            input.checked = false;
        });
        
        // Reset rating filter - set to "Any" (value 0)
        const anyRatingOption = document.querySelector('input[name="rating"][value="0"]');
        if (anyRatingOption) {
            anyRatingOption.checked = true;
        }
        
        // Reset amenity filters - uncheck all
        document.querySelectorAll('input[name="amenity"]').forEach(input => {
            input.checked = false;
        });
        
        // Reset nearby place filters - uncheck all
        document.querySelectorAll('input[data-type="place"]').forEach(input => {
            input.checked = false;
        });
        
        // Reset transport filters - uncheck all
        document.querySelectorAll('input[data-type="transport"]').forEach(input => {
            input.checked = false;
        });
        
        // Show all hostel cards
        document.querySelectorAll('.hostel-card').forEach(card => {
            card.style.display = 'block';
            
            // Remove any highlighting on nearby items
            const nearbyItems = card.querySelectorAll('.nearby-item');
            nearbyItems.forEach(item => {
                item.classList.remove('filter-highlight');
            });
        });
        
        // Remove any "no results" message
        const noResultsMsg = document.querySelector('.no-filter-results');
        if (noResultsMsg) {
            noResultsMsg.parentNode.removeChild(noResultsMsg);
        }
        
        console.log('All filters reset successfully');
        showNotification('✓ All filters reset - Showing all hostels', 3000, 'success');
    } catch (error) {
        console.error('Error resetting filters:', error);
        showNotification('Error resetting filters. Please try again.', 4000, 'error');
    }
}

// Helper function to add filter highlight styles if not already present
function addFilterStyles() {
    // Check if styles are already added
    if (!document.getElementById('filter-highlight-styles')) {
        const style = document.createElement('style');
        style.id = 'filter-highlight-styles';
        style.textContent = `
            .filter-highlight {
                background-color: rgba(66, 133, 244, 0.1);
                border: 1px solid rgba(66, 133, 244, 0.5);
                font-weight: bold;
                box-shadow: 0 0 5px rgba(66, 133, 244, 0.3);
                transition: all 0.3s ease;
            }
            
            .no-filter-results {
                text-align: center;
                padding: 40px 20px;
                margin: 20px 0;
                background-color: #f9f9f9;
                border-radius: 8px;
                border: 1px dashed #ddd;
            }
            
            .no-filter-results i {
                font-size: 48px;
                color: #ccc;
                margin-bottom: 15px;
            }
            
            .no-filter-results p {
                margin: 5px 0;
                color: #666;
            }
        `;
        document.head.appendChild(style);
        console.log('Added filter highlight styles');
    }
}