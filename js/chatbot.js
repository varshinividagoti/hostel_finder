// Chatbot functionality for hostel finder

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initChatbot();
});

function initChatbot() {
    // DOM elements
    const chatbotToggle = document.getElementById('chatbot-toggle');
    const chatbotContainer = document.getElementById('chatbot-container');
    const chatbotClose = document.getElementById('chatbot-close');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotInput = document.getElementById('chatbot-input-field');
    const chatbotSend = document.getElementById('chatbot-send');

    // Toggle chatbot visibility
    chatbotToggle.addEventListener('click', function() {
        chatbotContainer.style.display = chatbotContainer.style.display === 'none' || chatbotContainer.style.display === '' ? 'flex' : 'none';
        if (chatbotContainer.style.display === 'flex' && chatbotMessages.children.length === 0) {
            // First-time opening - show welcome message
            setTimeout(() => {
                addBotMessage("👋 Hi there! I'm your Hostel Helper. How can I assist you with finding the perfect hostel today?");
                showQuickReplies([
                    "Find hostels near me",
                    "Search by location",
                    "How to use this app?",
                    "Filter options"
                ]);
            }, 500);
        }
        chatbotInput.focus();
    });

    // Close chatbot
    chatbotClose.addEventListener('click', function() {
        chatbotContainer.style.display = 'none';
    });

    // Send message on button click
    chatbotSend.addEventListener('click', sendMessage);

    // Send message on Enter key
    chatbotInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Send user message and get response
    function sendMessage() {
        const message = chatbotInput.value.trim();
        if (!message) return;

        // Add user message to chat
        addUserMessage(message);
        chatbotInput.value = '';

        // Show typing indicator
        showTypingIndicator();

        // Process user message and generate response
        setTimeout(() => {
            // Remove typing indicator
            removeTypingIndicator();
            
            // Generate and display bot response
            processUserMessage(message);
        }, 1000);
    }

    // Process user message and generate appropriate response
    function processUserMessage(message) {
        // Convert message to lowercase for easier matching
        const lowerMessage = message.toLowerCase();
        
        // Check message content and respond accordingly
        if (containsAny(lowerMessage, ['hi', 'hello', 'hey', 'greetings'])) {
            addBotMessage("Hello! 👋 I'm here to help you find the perfect hostel. What would you like to know?");
            showQuickReplies(["Find hostels", "My location", "Filter options"]);
        }
        else if (containsAny(lowerMessage, ['find', 'search', 'locate', 'look for']) && containsAny(lowerMessage, ['hostel', 'accommodation'])) {
            addBotMessage("I can help you find hostels! Would you like to search by your current location or enter a specific place?");
            showQuickReplies(["Use my location", "Enter location"]);
        }
        else if (containsAny(lowerMessage, ['current location', 'my location', 'where i am', 'where am i', 'near me'])) {
            addBotMessage("I'll help you find hostels near your current location.");
            addBotMessage("Click the button below and I'll use your device's GPS to find nearby hostels.");
            addActionButton("Find Hostels Near Me", function() {
                getCurrentLocation();
                chatbotContainer.style.display = 'none';
            });
        }
        else if (containsAny(lowerMessage, ['filter', 'sort', 'options', 'preferences'])) {
            addBotMessage("You can filter hostels based on various criteria like price, rating, and distance.");
            addBotMessage("I've opened the filter options for you. Use them to refine your search.");
            addActionButton("Open Filters", function() {
                toggleFilters();
                chatbotContainer.style.display = 'none';
            });
        }
        else if (containsAny(lowerMessage, ['how to', 'help', 'guide', 'tutorial', 'instructions'])) {
            provideTutorial();
        }
        else if (containsAny(lowerMessage, ['cheap', 'budget', 'affordable', 'inexpensive'])) {
            addBotMessage("Looking for budget-friendly options? I can help you find affordable hostels.");
            addBotMessage("First, search for a location, then I can help you filter by price.");
            showQuickReplies(["Search location", "Use my location"]);
        }
        else if (containsAny(lowerMessage, ['best', 'top', 'highest rated', 'good'])) {
            addBotMessage("Want to find the best hostels? I'll help you find highly-rated accommodations.");
            addBotMessage("Search for your destination first, then we can sort by rating.");
            showQuickReplies(["Search now", "Show example"]);
        }
        else if (containsAny(lowerMessage, ['share', 'send', 'social'])) {
            addBotMessage("You can easily share hostel information with friends on WhatsApp, Facebook, or Twitter.");
            addBotMessage("Once you find a hostel you like, click the 'Share' button on its card to see sharing options.");
        }
        else if (containsAny(lowerMessage, ['thanks', 'thank you', 'thx'])) {
            addBotMessage("You're welcome! Is there anything else I can help you with?");
            showQuickReplies(["Find more hostels", "No thanks"]);
        }
        else if (containsAny(lowerMessage, ['no', 'nope', 'nothing', 'bye', 'goodbye'])) {
            addBotMessage("Alright! Feel free to ask if you need any help finding the perfect hostel. Happy travels! 🌍");
            setTimeout(() => {
                chatbotContainer.style.display = 'none';
            }, 3000);
        }
        else {
            // Default response for unrecognized queries
            addBotMessage("I'm not sure I understand. Can you try asking in a different way? Here are some things I can help with:");
            showQuickReplies([
                "Find hostels",
                "Use my location", 
                "How to use this app", 
                "Filter options"
            ]);
        }
    }

    // Check if message contains any of the words in the array
    function containsAny(message, wordsArray) {
        return wordsArray.some(word => message.includes(word));
    }

    // Add user message to chat
    function addUserMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'message user-message';
        messageElement.textContent = message;
        
        const timeElement = document.createElement('span');
        timeElement.className = 'message-time';
        timeElement.textContent = getCurrentTime();
        messageElement.appendChild(timeElement);
        
        chatbotMessages.appendChild(messageElement);
        scrollToBottom();
    }

    // Add bot message to chat
    function addBotMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'message bot-message';
        messageElement.textContent = message;
        
        const timeElement = document.createElement('span');
        timeElement.className = 'message-time';
        timeElement.textContent = getCurrentTime();
        messageElement.appendChild(timeElement);
        
        chatbotMessages.appendChild(messageElement);
        scrollToBottom();
    }

    // Show typing indicator
    function showTypingIndicator() {
        const typingElement = document.createElement('div');
        typingElement.className = 'typing-indicator';
        typingElement.id = 'typing-indicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            typingElement.appendChild(dot);
        }
        
        chatbotMessages.appendChild(typingElement);
        scrollToBottom();
    }

    // Remove typing indicator
    function removeTypingIndicator() {
        const typingElement = document.getElementById('typing-indicator');
        if (typingElement) {
            typingElement.remove();
        }
    }

    // Show quick reply buttons
    function showQuickReplies(replies) {
        const quickRepliesContainer = document.createElement('div');
        quickRepliesContainer.className = 'quick-replies';
        
        replies.forEach(reply => {
            const button = document.createElement('button');
            button.className = 'quick-reply-btn';
            button.textContent = reply;
            
            button.addEventListener('click', function() {
                addUserMessage(reply);
                
                // Remove all quick replies after selection
                document.querySelectorAll('.quick-replies').forEach(el => el.remove());
                
                // Show typing and respond
                showTypingIndicator();
                setTimeout(() => {
                    removeTypingIndicator();
                    processUserMessage(reply);
                }, 800);
            });
            
            quickRepliesContainer.appendChild(button);
        });
        
        chatbotMessages.appendChild(quickRepliesContainer);
        scrollToBottom();
    }

    // Add action button
    function addActionButton(text, callback) {
        const container = document.createElement('div');
        container.style.textAlign = 'center';
        
        const button = document.createElement('button');
        button.className = 'action-button';
        button.innerHTML = text + ' <i class="fas fa-arrow-right"></i>';
        button.addEventListener('click', callback);
        
        container.appendChild(button);
        chatbotMessages.appendChild(container);
        scrollToBottom();
    }

    // Provide tutorial steps
    function provideTutorial() {
        addBotMessage("Here's a quick guide on how to use this Hostel Finder app:");
        
        setTimeout(() => {
            addBotMessage("1️⃣ Search: Enter a location in the search box or use your current location.");
        }, 600);
        
        setTimeout(() => {
            addBotMessage("2️⃣ View Results: Browse the list of hostels with details like ratings, prices, and amenities.");
        }, 1200);
        
        setTimeout(() => {
            addBotMessage("3️⃣ Filter: Use filters to narrow down results by price, rating, or distance.");
        }, 1800);
        
        setTimeout(() => {
            addBotMessage("4️⃣ Share: Share interesting hostels with friends via WhatsApp, Facebook, or Twitter.");
        }, 2400);
        
        setTimeout(() => {
            addBotMessage("Would you like to try any of these features?");
            showQuickReplies(["Search now", "Use filters", "Current location"]);
        }, 3000);
    }

    // Get current time for message timestamp
    function getCurrentTime() {
        const now = new Date();
        return now.getHours().toString().padStart(2, '0') + ':' + 
               now.getMinutes().toString().padStart(2, '0');
    }

    // Scroll chat to bottom
    function scrollToBottom() {
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    // Toggle filters dialog
    function toggleFilters() {
        console.log("Toggle filters called from chatbot");

        try {
            // First check if filter button already exists
            let filterButton = document.getElementById('filter-button');
            const chatbotContainer = document.getElementById('chatbot-container');

            if (!filterButton) {
                console.log("Filter button not found, attempting to create it");
                
                // Check if placeCategories and transportCategories are defined
                if (typeof placeCategories === 'undefined' || typeof transportCategories === 'undefined') {
                    console.error("Required category data is missing");
                    if (chatbotContainer) {
                        chatbotContainer.style.display = 'flex';
                        addBotMessage("I couldn't access the filter categories. Please try the filter button manually.");
                    }
                    return;
                }
                
                // Add the filter button if it doesn't exist
                addFilterButton();
                
                // Get reference to the newly created button
                filterButton = document.getElementById('filter-button');
                
                if (!filterButton) {
                    console.error("Failed to create filter button");
                    if (chatbotContainer) {
                        chatbotContainer.style.display = 'flex';
                        addBotMessage("I couldn't create the filter button. Please try using the filter button in the main app.");
                    }
                    return;
                }
            }

            console.log("Filter button found, triggering click event");

            // Instead of manipulating the dropdown directly, simulate a click on the button
            // This ensures we use the original event handler code
            const clickEvent = new MouseEvent('click', {
                view: window,
                bubbles: true,
                cancelable: true
            });

            filterButton.dispatchEvent(clickEvent);

            // Hide chatbot after triggering the filter
            if (chatbotContainer) {
                chatbotContainer.style.display = 'none';
            }

            // Add filter styles if not present
            addFilterStyles();

            // Make sure our dropdown is on top of everything
            ensureDropdownVisibility();

            // Initialize previews if they're not already loaded
            setTimeout(() => {
                if (typeof initializeNearbyPreviews === 'function') initializeNearbyPreviews();
                if (typeof initializeFilters === 'function') initializeFilters();
            }, 300);

        } catch (error) {
            console.error("Error in toggleFilters:", error);

            // Show error in chatbot if available
            const chatbotContainer = document.getElementById('chatbot-container');
            if (chatbotContainer) {
                chatbotContainer.style.display = 'flex';
                addBotMessage("Sorry, something went wrong. Please try using the filter button manually.");
            }
        }
    }

    // Function to make sure the dropdown is visible
    function ensureDropdownVisibility() {
        const filterDropdown = document.getElementById('filter-dropdown');
        if (filterDropdown) {
            // Force extreme z-index to ensure visibility
            filterDropdown.style.zIndex = '999999';

            // Make sure it's positioned correctly
            const filterButton = document.getElementById('filter-button');
            if (filterButton) {
                const buttonRect = filterButton.getBoundingClientRect();
                filterDropdown.style.top = `${buttonRect.bottom + window.scrollY + 5}px`;
                filterDropdown.style.right = '20px';
            }

            // Add a new style block to ensure visibility
            const styleId = 'force-dropdown-visibility';
            if (!document.getElementById(styleId)) {
                const style = document.createElement('style');
                style.id = styleId;
                style.textContent = `
                    #filter-dropdown {
                        display: block !important;
                        visibility: visible !important;
                        opacity: 1 !important;
                        pointer-events: auto !important;
                        z-index: 999999 !important;
                    }
                `;
                document.head.appendChild(style);
                
                // Add enhanced close button functionality
                const closeBtn = document.getElementById('close-filter');
                if (closeBtn) {
                    // Remove existing event listeners
                    const newCloseBtn = closeBtn.cloneNode(true);
                    closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
                    
                    // Add new event listener that also removes the force-visibility style
                    newCloseBtn.addEventListener('click', () => {
                        const filterDropdown = document.getElementById('filter-dropdown');
                        if (filterDropdown) filterDropdown.style.display = 'none';
                        
                        // Remove the force-visibility style
                        const forceStyle = document.getElementById('force-dropdown-visibility');
                        if (forceStyle) forceStyle.remove();
                    });
                }
            }
        }
    }
}