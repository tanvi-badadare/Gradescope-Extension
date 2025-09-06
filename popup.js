// Popup JavaScript for Gradescope Auto-Fill Extension

class PopupManager {
    constructor() {
        this.currentTab = null;
        this.init();
    }

    async init() {
        try {
            // Check if we have necessary permissions
            await this.checkPermissions();
            
            // Get current active tab
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
            this.currentTab = tabs[0];
            
            // Get DOM elements
            this.autoDetectCheckbox = document.getElementById('auto-detect');
            this.showPromptsCheckbox = document.getElementById('show-prompts');
            this.pageInputs = document.querySelectorAll('.page-input');
            this.autoFillBtn = document.getElementById('auto-fill-btn');
            this.sidebarBtn = document.getElementById('sidebar-btn');
            this.refreshBtn = document.getElementById('refresh-btn');
            
            // Set up event listeners
            this.setupEventListeners();
            
                    // Check initial status
        this.checkStatus();
        
        // Load settings
        this.loadSettings();
        
        // Load saved question mapping
        this.loadQuestionMapping();
        
        // Sidebar handles all file processing now
        } catch (error) {
            console.error('Error initializing popup:', error);
            this.showError(`Initialization error: ${error.message}`);
        }
    }

    async checkPermissions() {
        try {
            // Check if we have the scripting permission
            if (!chrome.scripting) {
                throw new Error('Scripting permission not available');
            }
            
            // Check if we have the storage permission
            if (!chrome.storage) {
                throw new Error('Storage permission not available');
            }
            
            console.log('All required permissions are available');
        } catch (error) {
            console.error('Permission check failed:', error);
            throw error;
        }
    }

    setupEventListeners() {
        // Auto-fill button
        this.autoFillBtn.addEventListener('click', () => {
            this.triggerAutoFill();
        });
        
        // Refresh button
        this.refreshBtn.addEventListener('click', () => {
            this.checkStatus();
        });
        
        // Settings checkboxes
        this.autoDetectCheckbox.addEventListener('change', (e) => {
            this.saveSetting('auto-detect', e.target.checked);
        });
        
        this.showPromptsCheckbox.addEventListener('change', (e) => {
            this.saveSetting('show-prompts', e.target.checked);
        });

        // Question mapping input
        this.pageInputs.forEach(input => {
            input.addEventListener('input', () => {
                this.saveQuestionMapping();
            });
        });
        

        

        
        // Professional sidebar button
        this.sidebarBtn.addEventListener('click', () => {
            this.openPersistentSidebar();
        });
        
        // Footer links
        document.getElementById('help-link').addEventListener('click', (e) => {
            e.preventDefault();
            this.openHelp();
        });
        
        document.getElementById('feedback-link').addEventListener('click', (e) => {
            e.preventDefault();
            this.openFeedback();
        });
    }

    async checkStatus() {
        if (!this.currentTab) {
            this.updateStatus('error', 'No active tab found');
            this.updateCurrentPage('No tab');
            this.hideQuestionsCard();
            this.disableAutoFill();
            return;
        }

        // Check if we're on Gradescope
        const isGradescope = this.currentTab.url && this.currentTab.url.includes('gradescope.com');
        
        if (!isGradescope) {
            this.updateStatus('inactive', 'Not on Gradescope');
            this.updateCurrentPage('other');
            this.hideQuestionsCard();
            this.disableAutoFill();
            console.log('Not on Gradescope, showing current website info');
            return;
        }

        // Check if the page supports content script injection
        if (this.currentTab.url.startsWith('chrome://') || 
            this.currentTab.url.startsWith('chrome-extension://') ||
            this.currentTab.url.startsWith('about:') ||
            this.currentTab.url.startsWith('data:')) {
            this.updateStatus('error', 'Cannot inject scripts on this page type');
            this.updateCurrentPage('Unsupported page');
            this.hideQuestionsCard();
            this.disableAutoFill();
            return;
        }

        try {
            // Try to inject content script if it's not already running
            await this.ensureContentScript();
            
            // Send message to content script to get status
            const response = await chrome.tabs.sendMessage(this.currentTab.id, { action: 'getStatus' });
            
            console.log('Response from content script:', response);
            
            if (response) {
                this.updateStatus('active', 'Connected to Gradescope');
                
                // Check if we got a valid page type from the content script
                if (response.currentPage && response.currentPage !== 'other') {
                    this.updateCurrentPage(this.formatPageType(response.currentPage));
                } else {
                    // Fallback: show current URL info even on Gradescope
                    this.updateCurrentPage('other');
                }
                
                if (response.detectedQuestions && response.detectedQuestions.length > 0) {
                    this.showQuestionsCard(response.detectedQuestions);
                    this.enableAutoFill();
                } else {
                    this.hideQuestionsCard();
                    this.disableAutoFill();
                }
            } else {
                this.updateStatus('error', 'Extension not active on this page');
                this.updateCurrentPage('Extension not active');
                this.hideQuestionsCard();
                this.disableAutoFill();
            }
        } catch (error) {
            console.error('Error checking status:', error);
            
            // Handle specific connection errors
            if (error.message.includes('Could not establish connection') || 
                error.message.includes('Receiving end does not exist')) {
                this.updateStatus('error', 'Content script not loaded');
                this.updateCurrentPage('Script not ready');
                this.hideQuestionsCard();
                this.disableAutoFill();
                
                // Try to reload the content script
                setTimeout(() => {
                    this.retryContentScript();
                }, 1000);
            } else {
                this.updateStatus('error', 'Error connecting to page');
                this.updateCurrentPage('Connection error');
                this.hideQuestionsCard();
                this.disableAutoFill();
            }
        }
    }

    async ensureContentScript() {
        try {
            // Check if content script is already running by trying to send a simple message
            await chrome.tabs.sendMessage(this.currentTab.id, { action: 'ping' });
        } catch (error) {
            // Content script not running, inject it
            console.log('Content script not running, injecting...');
            
            try {
                await chrome.scripting.executeScript({
                    target: { tabId: this.currentTab.id },
                    files: ['content.js']
                });
                
                // Wait a bit for the script to initialize
                await new Promise(resolve => setTimeout(resolve, 500));
                
                // Verify the script is now running
                await chrome.tabs.sendMessage(this.currentTab.id, { action: 'ping' });
                console.log('Content script successfully injected and running');
                
            } catch (injectionError) {
                console.error('Failed to inject content script:', injectionError);
                throw new Error('Content script injection failed');
            }
        }
    }

    async retryContentScript() {
        try {
            console.log('Retrying content script injection...');
            await chrome.scripting.executeScript({
                target: { tabId: this.currentTab.id },
                files: ['content.js']
            });
            
            // Wait for initialization and retry status check
            setTimeout(() => {
                this.checkStatus();
            }, 1000);
        } catch (error) {
            console.error('Failed to retry content script:', error);
        }
    }

    updateStatus(type, text) {
        const statusIndicator = document.getElementById('status-indicator');
        const statusDot = statusIndicator.querySelector('.status-dot');
        const statusText = statusIndicator.querySelector('.status-text');
        
        // Remove all status classes
        statusDot.classList.remove('active', 'inactive', 'error');
        
        // Add appropriate class
        if (type === 'active') {
            statusDot.classList.add('active');
        } else if (type === 'inactive') {
            statusDot.classList.add('inactive');
        } else if (type === 'error') {
            statusDot.classList.add('error');
        }
        
        statusText.textContent = text;
    }

    updateCurrentPage(pageType) {
        const currentPageElement = document.getElementById('current-page');
        
        if (pageType === 'other') {
            // Show current website info for non-Gradescope pages
            if (this.currentTab && this.currentTab.url) {
                try {
                    const url = new URL(this.currentTab.url);
                    const hostname = url.hostname;
                    const pathname = url.pathname;
                    
                    // Format the display nicely
                    let displayText = hostname;
                    if (pathname && pathname !== '/') {
                        displayText += pathname;
                    }
                    
                    currentPageElement.textContent = displayText;
                } catch (error) {
                    currentPageElement.textContent = 'Current Website';
                }
            } else {
                currentPageElement.textContent = 'Current Website';
            }
        } else {
            // Show formatted Gradescope page type
            currentPageElement.textContent = this.formatPageType(pageType);
        }
    }

    formatPageType(pageType) {
        if (!pageType) return 'Unknown';
        
        // Handle specific Gradescope page types
        const pageTypeMap = {
            'gradescope_other': 'Gradescope (Other Page)',
            'upload': 'Gradescope Upload',
            'select_pages': 'Gradescope Select Pages',
            'assignments': 'Gradescope Assignments',
            'courses': 'Gradescope Courses',
            'dashboard': 'Gradescope Dashboard'
        };
        
        if (pageTypeMap[pageType]) {
            return pageTypeMap[pageType];
        }
        
        // Format other page types
        const formatted = pageType.replace('_', ' ').split(' ').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
        
        return formatted;
    }

    showQuestionsCard(questions) {
        const questionsCard = document.getElementById('questions-card');
        const questionCount = document.getElementById('question-count');
        const pageCount = document.getElementById('page-count');
        const avgConfidence = document.getElementById('avg-confidence');
        
        // Update counts
        questionCount.textContent = questions.length;
        
        const uniquePages = [...new Set(questions.map(q => q.page))];
        pageCount.textContent = uniquePages.length;
        
        // Calculate average confidence
        const totalConfidence = questions.reduce((sum, q) => sum + q.confidence, 0);
        const averageConfidence = totalConfidence / questions.length;
        avgConfidence.textContent = `${Math.round(averageConfidence * 100)}%`;
        
        // Show the card
        questionsCard.style.display = 'block';
    }

    hideQuestionsCard() {
        const questionsCard = document.getElementById('questions-card');
        questionsCard.style.display = 'none';
    }

    enableAutoFill() {
        this.autoFillBtn.disabled = false;
        this.autoFillBtn.textContent = 'Auto-Fill Interface';
    }

    disableAutoFill() {
        this.autoFillBtn.disabled = true;
        this.autoFillBtn.textContent = 'No Questions Detected';
    }

    async triggerAutoFill() {
        try {
            // Validate the question mapping
            const validation = this.validateQuestionMapping();
            if (!validation.valid) {
                this.showError(validation.error);
                return;
            }

            const questionMapping = this.getQuestionMappingFromTable();
            if (Object.keys(questionMapping).length === 0) {
                this.showError('Please enter at least one question mapping.');
                return;
            }

            // Send the mapping to the content script
            const response = await chrome.tabs.sendMessage(this.currentTab.id, {
                action: 'manualAutoFill',
                questionMapping: questionMapping
            });

            if (response && response.success) {
                this.showSuccess('Auto-fill completed successfully!');
            } else {
                this.showError('Auto-fill failed. Please try again.');
            }
        } catch (error) {
            console.error('Error triggering auto-fill:', error);
            this.showError('Error: ' + error.message);
        }
    }

    loadSettings() {
        chrome.storage.sync.get(['auto-detect', 'show-prompts'], (result) => {
            if (result['auto-detect'] !== undefined) {
                this.autoDetectCheckbox.checked = result['auto-detect'];
            }
            if (result['show-prompts'] !== undefined) {
                this.showPromptsCheckbox.checked = result['show-prompts'];
            }
        });
    }

    loadQuestionMapping() {
        chrome.storage.local.get(['question_mapping'], (result) => {
            if (result.question_mapping) {
                // Load saved mapping into table inputs
                Object.entries(result.question_mapping).forEach(([questionNum, pages]) => {
                    const input = document.querySelector(`.page-input[data-question="${questionNum}"]`);
                    if (input) {
                        input.value = pages.join(',');
                    }
                });
            }
        });
    }

    saveQuestionMapping() {
        const mapping = this.getQuestionMappingFromTable();
        if (Object.keys(mapping).length > 0) {
            chrome.storage.local.set({ 'question_mapping': mapping }, () => {
                console.log('Question mapping saved');
            });
        }
    }

    getQuestionMappingFromTable() {
        const mapping = {};
        this.pageInputs.forEach(input => {
            const questionNum = parseInt(input.dataset.question);
            const pageText = input.value.trim();
            
            if (pageText && !isNaN(questionNum)) {
                const pages = pageText
                    .split(',')
                    .map(p => p.trim())
                    .filter(p => p.length > 0)
                    .map(p => parseInt(p))
                    .filter(p => !isNaN(p));
                
                if (pages.length > 0) {
                    mapping[questionNum] = pages;
                }
            }
        });
        
        return mapping;
    }

    validateQuestionMapping() {
        const mapping = this.getQuestionMappingFromTable();
        
        if (Object.keys(mapping).length === 0) {
            return { valid: false, error: 'Please enter at least one question mapping' };
        }
        
        // Check if all page numbers are valid
        for (const [questionNum, pages] of Object.entries(mapping)) {
            if (pages.some(page => page < 1 || page > 10)) {
                return { valid: false, error: `Invalid page number for Q${questionNum}. Pages should be 1-10.` };
            }
        }
        
        return { valid: true };
    }

    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showMessage(message, type) {
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.textContent = message;
        
        // Add to popup
        document.body.appendChild(messageEl);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 3000);
    }

    async saveSetting(key, value) {
        try {
            await chrome.storage.sync.set({ [key]: value });
        } catch (error) {
            console.error('Error saving setting:', error);
        }
    }

    openHelp() {
        // Open help documentation
        chrome.tabs.create({
            url: 'https://github.com/your-username/gradescope-auto-fill-extension#readme'
        });
    }

    openFeedback() {
        // Open feedback form or GitHub issues
        chrome.tabs.create({
            url: 'https://github.com/your-username/gradescope-auto-fill-extension/issues'
        });
    }

    async openPersistentSidebar() {
        try {
            // Show status briefly
            this.updateStatus('active', 'Opening sidebar...');
            
            // Inject sidebar into current page
            await chrome.scripting.executeScript({
                target: { tabId: this.currentTab.id },
                function: injectSidebar
            });
            
            // Close popup immediately after sidebar opens
            window.close();
            
        } catch (error) {
            console.error('Error opening sidebar:', error);
            this.showError(`Error opening sidebar: ${error.message}`);
        }
    }

    // Method to open sidebar directly (called from background script)
    async openSidebarDirectly() {
        try {
            // Inject sidebar into current page
            await chrome.scripting.executeScript({
                target: { tabId: this.currentTab.id },
                function: injectSidebar
            });
            
            console.log('Sidebar opened directly from extension icon click');
            
        } catch (error) {
            console.error('Error opening sidebar directly:', error);
        }
    }

    // Pending uploads functionality removed - sidebar handles everything now
}

// Global error handler to prevent popup crashes
window.addEventListener('error', (event) => {
    console.error('Global error caught:', event.error);
    // Prevent the popup from closing due to errors
    event.preventDefault();
});

// Global unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    // Prevent the popup from closing due to unhandled promises
    event.preventDefault();
});

// Sidebar injection function (will be executed in the page context)
function injectSidebar() {
    // Create sidebar container
    const sidebar = document.createElement('div');
    sidebar.id = 'gradescope-sidebar';
    sidebar.innerHTML = `
        <div class="sidebar-header">
            <h3>📚 Gradescope Auto-Fill</h3>
            <button class="close-btn" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="sidebar-content">
            <div class="upload-section">
                <h4>Upload PDF for Processing</h4>
                <input type="file" id="sidebar-file-input" accept=".pdf,.jpg,.jpeg,.png" style="display: none;">
                <button class="upload-btn" onclick="document.getElementById('sidebar-file-input').click()">
                    📁 Select File
                </button>
                <div class="file-info" id="sidebar-file-info" style="display: none;"></div>
            </div>
            <div class="processing-section" id="sidebar-processing" style="display: none;">
                <h4>Processing...</h4>
                <div class="progress-bar">
                    <div class="progress-fill"></div>
                </div>
            </div>
            <div class="results-section" id="sidebar-results" style="display: none;">
                <h4>Questions Detected</h4>
                <div class="questions-list"></div>
                <button class="auto-fill-btn">🎯 Auto-Fill Gradescope</button>
            </div>
        </div>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        #gradescope-sidebar {
            position: fixed;
            top: 0;
            right: 0;
            width: 350px;
            height: 100vh;
            background: white;
            border-left: 2px solid #0095ff;
            box-shadow: -2px 0 10px rgba(0,0,0,0.1);
            z-index: 10000;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            overflow-y: auto;
        }
        .sidebar-header {
            background: #0095ff;
            color: white;
            padding: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .sidebar-header h3 {
            margin: 0;
            font-size: 16px;
        }
        .close-btn {
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            padding: 0;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .sidebar-content {
            padding: 20px;
        }
        .upload-section, .processing-section, .results-section {
            margin-bottom: 20px;
        }
        .upload-btn, .auto-fill-btn {
            background: #0095ff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            width: 100%;
            margin-top: 10px;
        }
        .upload-btn:hover, .auto-fill-btn:hover {
            background: #007acc;
        }
        .progress-bar {
            width: 100%;
            height: 8px;
            background: #e9ecef;
            border-radius: 4px;
            overflow: hidden;
            margin-top: 10px;
        }
        .progress-fill {
            height: 100%;
            background: #0095ff;
            width: 0%;
            transition: width 0.3s ease;
        }
        .file-info {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 5px;
            padding: 10px;
            margin-top: 10px;
            font-size: 12px;
        }
        .questions-list {
            max-height: 200px;
            overflow-y: auto;
            border: 1px solid #e9ecef;
            border-radius: 5px;
            padding: 10px;
            margin-top: 10px;
        }
    `;
    
    // Add to page
    document.head.appendChild(style);
    document.body.appendChild(sidebar);
    
    // Set up file handling
    const fileInput = document.getElementById('sidebar-file-input');
    fileInput.addEventListener('change', handleSidebarFileSelection);
    
    function handleSidebarFileSelection(event) {
        const file = event.target.files[0];
        if (file) {
            // Show file info
            const fileInfo = document.getElementById('sidebar-file-info');
            fileInfo.innerHTML = `
                <strong>File:</strong> ${file.name}<br>
                <strong>Type:</strong> ${file.type}<br>
                <strong>Size:</strong> ${(file.size / 1024).toFixed(1)} KB
            `;
            fileInfo.style.display = 'block';
            
            // Show processing section
            document.getElementById('sidebar-processing').style.display = 'block';
            
            // TODO: Implement real file processing
            // This should:
            // 1. Process the uploaded file (PDF/image)
            // 2. Extract question data using OCR/text analysis
            // 3. Show real progress based on actual processing
            // 4. Display actual detected questions and pages
            
            console.log('File processing not yet implemented');
            showProcessingPlaceholder();
        }
    }
    
    function showProcessingPlaceholder() {
        const processingSection = document.getElementById('sidebar-processing');
        const progressFill = document.querySelector('.progress-fill');
        const questionsList = document.querySelector('.questions-list');

        // Hide results and show placeholder
        processingSection.style.display = 'block';
        questionsList.style.display = 'none';

        // Reset progress bar
        progressFill.style.width = '0%';
        progressFill.textContent = '0%';
    }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        const popupManager = new PopupManager();
        
        // No need for complex lifecycle protection - sidebar handles everything
        console.log('Popup initialized successfully');
        
    } catch (error) {
        console.error('Error initializing popup:', error);
        // Show error in popup instead of crashing
        document.body.innerHTML = `
            <div style="padding: 20px; text-align: center;">
                <h3>Extension Error</h3>
                <p>There was an error loading the extension.</p>
                <p>Error: ${error.message}</p>
                <button onclick="location.reload()">Reload</button>
            </div>
        `;
    }
});

// Listen for storage changes (if settings are changed elsewhere)
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync') {
        // Reload settings if they were changed
        location.reload();
    }
});
