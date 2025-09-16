// Google Translate Integration

// Initialize Google Translate
function googleTranslateElementInit() {
    try {
        // Check if the element exists
        const translateElement = document.getElementById('google_translate_element');
        if (!translateElement) {
            console.error('Google Translate element not found');
            return;
        }
        
        // Initialize the Google Translate widget
        new google.translate.TranslateElement({
            pageLanguage: 'en',
            layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
            includedLanguages: 'en,es,fr,de,it,pt,ru,ja,ko,zh,ar,hi,th,vi,tr,pl,nl,sv,da,no,fi'
        }, 'google_translate_element');
        
        console.log('Google Translate initialized successfully');
        
        // Add custom styling after a short delay to allow the widget to load
        setTimeout(addTranslateStyles, 500);
        
    } catch (error) {
        console.error('Error initializing Google Translate:', error);
        
        // Show fallback message if Google Translate fails to load
        const translateElement = document.getElementById('google_translate_element');
        if (translateElement) {
            translateElement.innerHTML = '<small style="color: #666; font-size: 12px;">Translate unavailable</small>';
        }
    }
}

// Add custom styling to Google Translate widget
function addTranslateStyles() {
    try {
        // Create custom CSS for Google Translate widget
        const style = document.createElement('style');
        style.id = 'google-translate-styles';
        style.textContent = `
            /* Google Translate Widget Styling */
            #google_translate_element {
                margin-left: 10px;
            }
            
            .goog-te-combo {
                background-color: white !important;
                border: 1px solid #ddd !important;
                border-radius: 4px !important;
                padding: 4px 8px !important;
                font-size: 13px !important;
                color: #333 !important;
                cursor: pointer !important;
                min-width: 100px !important;
            }
            
            .goog-te-combo:hover {
                border-color: #1e88e5 !important;
                box-shadow: 0 0 0 2px rgba(30, 136, 229, 0.1) !important;
            }
            
            .goog-te-combo:focus {
                outline: none !important;
                border-color: #1e88e5 !important;
                box-shadow: 0 0 0 2px rgba(30, 136, 229, 0.2) !important;
            }
            
            .goog-te-gadget {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
                color: white !important;
            }
            
            .goog-te-gadget-simple {
                background-color: transparent !important;
                border: none !important;
                font-size: 13px !important;
                display: inline-block !important;
            }
            
            .goog-te-gadget-icon {
                display: none !important;
            }
            
            .goog-te-gadget-simple .goog-te-menu-value {
                color: white !important;
                font-weight: 500 !important;
            }
            
            .goog-te-gadget-simple .goog-te-menu-value:before {
                content: '🌐 ';
                margin-right: 4px;
            }
            
            .goog-te-banner-frame {
                display: none !important;
            }
            
            .goog-te-menu-frame {
                max-height: 400px !important;
                overflow-y: auto !important;
                box-shadow: 0 4px 20px rgba(0,0,0,0.15) !important;
                border-radius: 4px !important;
            }
            
            /* Hide Google Translate banner */
            body {
                top: 0 !important;
            }
            
            .goog-te-banner-frame.skiptranslate {
                display: none !important;
            }
            
            body.goog-te-bidi {
                top: 0 !important;
            }
            
            /* Responsive adjustments */
            @media screen and (max-width: 768px) {
                #google_translate_element {
                    margin: 10px 0 0 0;
                    order: 3;
                }
                
                .goog-te-combo {
                    font-size: 12px !important;
                    min-width: 80px !important;
                }
            }
        `;
        
        // Only add styles if not already added
        if (!document.getElementById('google-translate-styles')) {
            document.head.appendChild(style);
            console.log('Google Translate styles added');
        }
        
    } catch (error) {
        console.error('Error adding Google Translate styles:', error);
    }
}

// Fallback initialization if the script loads after DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Check if Google Translate is available but not initialized
    setTimeout(() => {
        const translateElement = document.getElementById('google_translate_element');
        if (translateElement && translateElement.innerHTML.trim() === '') {
            console.log('Google Translate not loaded, checking again...');
            
            // Try to initialize manually if the API is available
            if (typeof google !== 'undefined' && google.translate && google.translate.TranslateElement) {
                googleTranslateElementInit();
            } else {
                // Show a loading message
                translateElement.innerHTML = '<small style="color: #ccc; font-size: 12px;">Loading translate...</small>';
                
                // Try again after a longer delay
                setTimeout(() => {
                    if (typeof google !== 'undefined' && google.translate && google.translate.TranslateElement) {
                        googleTranslateElementInit();
                    } else {
                        translateElement.innerHTML = '<small style="color: #666; font-size: 12px;">🌐 Translate</small>';
                    }
                }, 3000);
            }
        }
    }, 1000);
});
