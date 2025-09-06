// Gradescope Auto-Fill Extension - Background Script

class GradescopeBackground {
    constructor() {
        this.isInitialized = false;
        this.init();
    }

    init() {
        console.log('Gradescope Auto-Fill Extension background script loaded');
        this.setupListeners();
        this.isInitialized = true;
    }

    setupListeners() {
        // Handle extension installation
        chrome.runtime.onInstalled.addListener(() => {
            console.log('Gradescope Auto-Fill Extension installed');
            chrome.storage.sync.set({
                'auto-detect': true,
                'show-prompts': true
            });
        });

        // Handle messages from content scripts and popup
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
            return true;
        });
    }

    async handleMessage(message, sender, sendResponse) {
        try {
            switch (message.action) {
                case 'getStatus':
                    sendResponse({
                        isInitialized: this.isInitialized,
                        extensionVersion: chrome.runtime.getManifest().version
                    });
                    break;

                default:
                    sendResponse({ error: 'Unknown action' });
            }
        } catch (error) {
            console.error('Error handling message:', error);
            sendResponse({ error: error.message });
        }
    }
}

// Initialize the background script
const gradescopeBackground = new GradescopeBackground();
