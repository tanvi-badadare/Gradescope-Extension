// Gradescope Auto-Fill Extension - Content Script
// This script runs on Gradescope pages and handles PDF processing and auto-fill

class GradescopeAutoFill {
    constructor() {
        this.isInitialized = false;
        this.currentPage = null;
        this.detectedQuestions = [];
        this.init();
    }

    init() {
        // Wait for page to load
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initialize());
        } else {
            this.initialize();
        }
    }

    initialize() {
        console.log('Gradescope Auto-Fill Extension initialized');
        
        // Detect which page we're on
        this.detectPageType();
        
        // Set up observers for dynamic content
        this.setupObservers();
        
        this.isInitialized = true;
    }

    detectPageType() {
        const url = window.location.href;
        const title = document.title;
        
        console.log('Detecting page type for:', url);
        console.log('Page title:', title);
        
        if (url.includes('/upload') || title.toLowerCase().includes('upload')) {
            this.currentPage = 'upload';
            this.setupUploadPage();
        } else if (url.includes('/select_pages') || title.toLowerCase().includes('select pages')) {
            this.currentPage = 'select_pages';
            this.setupSelectPagesPage();
        } else if (url.includes('gradescope.com')) {
            // Always try to set up auto-fill on Gradescope pages
            this.currentPage = 'gradescope_general';
            this.setupSelectPagesPage();
            
            // Try to detect more specific page types for logging
            if (url.includes('/assignments') || title.toLowerCase().includes('assignment')) {
                console.log('Assignment page detected');
            } else if (url.includes('/courses') || title.toLowerCase().includes('course')) {
                console.log('Course page detected');
            } else if (url.includes('/dashboard') || title.toLowerCase().includes('dashboard')) {
                console.log('Dashboard page detected');
            } else {
                console.log('Other Gradescope page detected');
            }
        } else {
            this.currentPage = 'other';
            console.log('Non-Gradescope page detected');
        }
        
        console.log(`Final detected page type: ${this.currentPage}`);
    }

    setupUploadPage() {
        console.log('Upload page detected');
        // Upload functionality removed
    }

    setupSelectPagesPage() {
        console.log('Setting up select pages page auto-fill');
        
        // Debug: Check what elements exist on the page
        this.debugPageElements();
        
        // Check if we have stored question data to auto-fill
        this.checkForStoredData();
        
        // Add auto-fill button if not already present
        this.addAutoFillButton();
    }

    debugPageElements() {
        console.log('=== DEBUGGING PAGE ELEMENTS ===');
        
        // Check for question elements
        const questionItems = document.querySelectorAll('.question-item');
        console.log('Found .question-item elements:', questionItems.length);
        
        // Check for page elements
        const pageThumbnails = document.querySelectorAll('.page-thumbnail');
        console.log('Found .page-thumbnail elements:', pageThumbnails.length);
        
        // Look for other potential selectors
        const allDivs = document.querySelectorAll('div');
        const potentialQuestions = Array.from(allDivs).filter(div => 
            div.textContent && div.textContent.includes('Question') || 
            div.textContent && div.textContent.includes('pts')
        );
        console.log('Potential question elements found:', potentialQuestions.length);
        
        // Look for elements with data attributes
        const elementsWithData = document.querySelectorAll('[data-question], [data-page]');
        console.log('Elements with data attributes:', elementsWithData.length);
        
        // Log the first few potential elements
        if (potentialQuestions.length > 0) {
            console.log('Sample question-like elements:', potentialQuestions.slice(0, 3));
        }
        
        console.log('=== END DEBUGGING ===');
    }

    findQuestionElements() {
        console.log('=== FINDING QUESTION ELEMENTS ===');
        
        // Look for the actual selectable question elements
        const questionSelectors = document.querySelectorAll('.selectPagesQuestionOutline--item[role="button"], [aria-label*="select Q"][role="button"]');
        console.log(`Found ${questionSelectors.length} question selectors`);
        
        if (questionSelectors.length > 0) {
            console.log('Using question selectors');
            console.log('Question selectors:', questionSelectors);
            return questionSelectors;
        }
        
        // Fallback: try to find question containers and extract their selectors
        console.log('No question selectors found, trying to find question containers...');
        const questionContainers = document.querySelectorAll('.selectPagesQuestionOutline--item, [class*="question"]');
        const questionElements = [];
        
        questionContainers.forEach(container => {
            const selector = container.querySelector('[role="button"], [aria-label*="select Q"]');
            if (selector) {
                questionElements.push(selector);
                console.log('Found selector in container:', selector);
            }
        });
        
        console.log(`Found ${questionElements.length} question elements from containers`);
        return questionElements;
    }

    findPageElements() {
        console.log('=== FINDING PAGE ELEMENTS ===');
        
        // Look for the actual selectable page elements (checkboxes)
        const pageSelectors = document.querySelectorAll('button.pageThumbnail--selector, [role="checkbox"]');
        console.log(`Found ${pageSelectors.length} page selectors (checkboxes)`);
        
        if (pageSelectors.length > 0) {
            console.log('Using page selectors (checkboxes)');
            console.log('Page selectors:', pageSelectors);
            
            // Try to determine page numbers by looking at the order and context
            const pageElementsWithNumbers = Array.from(pageSelectors).map((selector, index) => {
                // Try to find the page number from the parent container
                const parentContainer = selector.closest('.pageThumbnail, [class*="page"]');
                let pageNumber = null;
                
                if (parentContainer) {
                    // Look for page number in the container
                    const pageNumberElement = parentContainer.querySelector('.pageThumbnail--number, [class*="number"]');
                    if (pageNumberElement) {
                        const text = pageNumberElement.textContent || '';
                        const match = text.match(/(\d+)/);
                        if (match) {
                            pageNumber = parseInt(match[1]);
                        }
                    }
                }
                
                // If we couldn't find a page number, use the index + 1 as fallback
                if (!pageNumber) {
                    pageNumber = index + 1;
                }
                
                console.log(`Page selector ${index}: page number = ${pageNumber}`);
                
                // Add page number as a data attribute for easy access
                selector.dataset.extractedPageNumber = pageNumber;
                
                return selector;
            });
            
            return pageElementsWithNumbers;
        }
        
        // Fallback: try to find page containers and extract their selectors
        console.log('No page selectors found, trying to find page containers...');
        const pageContainers = document.querySelectorAll('.pageThumbnail, [class*="page"]');
        const pageElements = [];
        
        pageContainers.forEach(container => {
            const selector = container.querySelector('button[role="checkbox"], .pageThumbnail--selector');
            if (selector) {
                pageElements.push(selector);
                console.log('Found selector in container:', selector);
            }
        });
        
        console.log(`Found ${pageElements.length} page elements from containers`);
        return pageElements;
    }

    detectQuestionsFromPDF(file) {
        // TODO: Implement real PDF question detection algorithm
        // This should:
        // 1. Extract text content from PDF using PDF.js or similar
        // 2. Use NLP/pattern matching to identify question structures
        // 3. Detect question numbers, points, and content boundaries
        // 4. Return structured question data with confidence scores
        
        console.log('PDF question detection not yet implemented');
        return [];
    }

    detectQuestionsFromImage(file) {
        // TODO: Implement real image question detection algorithm
        // This should:
        // 1. Use OCR (Tesseract.js or similar) to extract text
        // 2. Apply image processing for question detection
        // 3. Use pattern recognition for question structures
        // 4. Return structured question data with confidence scores
        
        console.log('Image question detection not yet implemented');
        return [];
    }

    storeProcessedData() {
        const data = {
            questions: this.detectedQuestions,
            timestamp: Date.now(),
            url: window.location.href
        };
        
        chrome.storage.local.set({ 'gradescope_questions': data }, () => {
            console.log('Question data stored for auto-fill');
        });
    }

    checkForStoredData() {
        chrome.storage.local.get(['gradescope_questions'], (result) => {
            if (result.gradescope_questions) {
                this.detectedQuestions = result.gradescope_questions.questions;
                console.log('Found stored question data:', this.detectedQuestions);
                
                // Offer to auto-fill
                this.offerAutoFill();
            }
        });
    }

    offerAutoFill() {
        if (this.detectedQuestions.length > 0) {
            this.showAutoFillPrompt();
        }
    }

    showAutoFillPrompt() {
        const prompt = document.createElement('div');
        prompt.className = 'auto-fill-prompt';
        prompt.innerHTML = `
            <div class="auto-fill-content">
                <h3>🎯 Auto-Fill Available!</h3>
                <p>We detected ${this.detectedQuestions.length} questions in your uploaded files.</p>
                <p>Would you like to automatically fill out the page selection?</p>
                <div class="auto-fill-buttons">
                    <button class="btn btn-primary" id="auto-fill-yes">Yes, Auto-Fill!</button>
                    <button class="btn btn-secondary" id="auto-fill-no">No, thanks</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(prompt);
        
        // Add event listeners
        document.getElementById('auto-fill-yes').addEventListener('click', () => {
            this.autoFillInterface();
            prompt.remove();
        });
        
        document.getElementById('auto-fill-no').addEventListener('click', () => {
            prompt.remove();
        });
    }

    autoFillInterface() {
        console.log('Auto-filling Gradescope interface...');
        
        // Auto-fill questions
        this.autoFillQuestions();
        
        // Auto-fill pages
        this.autoFillPages();
        
        // Show completion message
        this.showAutoFillComplete();
    }

    async autoFillWithMapping(questionMapping) {
        console.log('=== AUTO-FILL WITH MAPPING STARTED ===');
        console.log('Question mapping:', questionMapping);
        
        // Clear any existing selections first
        console.log('Clearing existing selections...');
        await this.clearAllSelections();
        
        // Small delay to make the clearing visible and ensure cross button clicks take effect
        await this.delay(500);
        
        // Find elements using flexible selectors
        console.log('Finding question and page elements...');
        const questionElements = this.findQuestionElements();
        const pageElements = this.findPageElements();
        
        console.log('Question elements found:', questionElements.length);
        console.log('Page elements found:', pageElements.length);
        
        // Process questions one by one with their pages
        this.processQuestionsStepByStep(questionMapping, questionElements, pageElements);
    }

    async processQuestionsStepByStep(questionMapping, questionElements, pageElements) {
        console.log('=== PROCESSING QUESTIONS STEP BY STEP ===');
        
        // Get sorted list of questions to process
        const questionNumbers = Object.keys(questionMapping).map(Number).sort((a, b) => a - b);
        console.log('Questions to process in order:', questionNumbers);
        
        for (const questionNum of questionNumbers) {
            console.log(`\n--- PROCESSING QUESTION ${questionNum} ---`);
            
            // Find the question element
            const questionElement = this.findQuestionElement(questionNum, questionElements);
            if (!questionElement) {
                console.log(`Question ${questionNum} element not found, skipping...`);
                continue;
            }
            
            // Select the question
            console.log(`Selecting question ${questionNum}...`);
            await this.selectQuestion(questionElement, questionNum);
            
            // Get the pages for this question
            const pagesForQuestion = questionMapping[questionNum];
            console.log(`Question ${questionNum} should be assigned to pages:`, pagesForQuestion);
            
            // Assign pages to this question
            for (const pageNum of pagesForQuestion) {
                console.log(`Assigning page ${pageNum} to question ${questionNum}...`);
                await this.assignPageToQuestion(pageNum, questionNum, pageElements);
            }
            
            // Small delay to make the process visible
            await this.delay(200);
        }
        
        console.log('=== ALL QUESTIONS PROCESSED ===');
        
        // After all questions are done, deselect the last question by clicking it again
        if (questionNumbers.length > 0) {
            const lastQuestionNum = questionNumbers[questionNumbers.length - 1];
            const lastQuestionElement = this.findQuestionElement(lastQuestionNum, questionElements);
            if (lastQuestionElement) {
                console.log(`Deselecting last question ${lastQuestionNum} by clicking it again...`);
                await this.delay(300); // Small delay before deselecting
                lastQuestionElement.click();
                console.log(`Question ${lastQuestionNum} deselected`);
                
                // Show feedback that the last question was deselected
                this.showFeedback(`Question ${lastQuestionNum} deselected - all assignments complete!`);
            }
        }
        
        // Show completion message
        this.showAutoFillCompleteWithMapping(questionMapping);
    }

    findQuestionElement(questionNum, questionElements) {
        // Try to find question by aria-label first
        for (const element of questionElements) {
            const ariaLabel = element.getAttribute('aria-label') || '';
            if (ariaLabel.includes(`Q${questionNum}`)) {
                console.log(`Found question ${questionNum} by aria-label:`, element);
                return element;
            }
        }
        
        // Fallback: try to find by text content
        for (const element of questionElements) {
            const text = element.textContent || '';
            if (text.includes(`Question ${questionNum}`) || text.includes(`${questionNum}`)) {
                console.log(`Found question ${questionNum} by text content:`, element);
                return element;
            }
        }
        
        console.log(`Question ${questionNum} element not found`);
        return null;
    }

    async selectQuestion(questionElement, questionNum) {
        try {
            // Check current selection state
            const isSelected = questionElement.classList.contains('selected') || 
                             questionElement.getAttribute('aria-pressed') === 'true';
            console.log(`Question ${questionNum} currently selected: ${isSelected}`);
            
            // Click to select/deselect as needed
            if (!isSelected) {
                console.log(`Clicking question ${questionNum} to select it...`);
                questionElement.click();
                
                // Wait a moment and check if selection worked
                await this.delay(100);
                const newSelectionState = questionElement.classList.contains('selected') || 
                                        questionElement.getAttribute('aria-pressed') === 'true';
                console.log(`Question ${questionNum} selection state after click: ${newSelectionState}`);
                
                if (!newSelectionState) {
                    console.log(`Selection failed, trying fallback method...`);
                    questionElement.classList.add('selected');
                }
            } else {
                console.log(`Question ${questionNum} already selected`);
            }
        } catch (error) {
            console.error(`Error selecting question ${questionNum}:`, error);
        }
    }

    async assignPageToQuestion(pageNum, questionNum, pageElements) {
        try {
            // Find the page element
            const pageElement = this.findPageElement(pageNum, pageElements);
            if (!pageElement) {
                console.log(`Page ${pageNum} element not found, skipping...`);
                return;
            }
            
            // Check current selection state
            const isSelected = pageElement.classList.contains('selected') || 
                             pageElement.getAttribute('aria-checked') === 'true';
            console.log(`Page ${pageNum} currently selected: ${isSelected}`);
            
            // Click to select/deselect as needed
            if (!isSelected) {
                console.log(`Clicking page ${pageNum} to assign it to question ${questionNum}...`);
                pageElement.click();
                
                // Wait a moment and check if selection worked
                await this.delay(100);
                const newSelectionState = pageElement.classList.contains('selected') || 
                                        pageElement.getAttribute('aria-checked') === 'true';
                console.log(`Page ${pageNum} selection state after click: ${newSelectionState}`);
                
                if (!newSelectionState) {
                    console.log(`Selection failed, trying fallback method...`);
                    pageElement.classList.add('selected');
                }
            } else {
                console.log(`Page ${pageNum} already selected`);
            }
        } catch (error) {
            console.error(`Error assigning page ${pageNum} to question ${questionNum}:`, error);
        }
    }

    findPageElement(pageNum, pageElements) {
        // Look for page element with the right page number
        for (const element of pageElements) {
            const extractedPageNumber = element.dataset.extractedPageNumber;
            if (extractedPageNumber && parseInt(extractedPageNumber) === pageNum) {
                console.log(`Found page ${pageNum} element:`, element);
                return element;
            }
        }
        
        console.log(`Page ${pageNum} element not found`);
        return null;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async clearAllSelections() {
        console.log('=== CLEARING ALL SELECTIONS ===');
        
        // Show feedback that selections are being cleared
        this.showFeedback('Clearing prior selections...');
        
        // First, let's dynamically detect what's on this page
        console.log('=== DYNAMIC DETECTION ===');
        const pageInfo = this.detectPageStructure();
        console.log('Page structure detected:', pageInfo);
        
        // Strategy 1: Look for cross/deselect buttons with multiple approaches
        console.log('=== STRATEGY 1: CROSS BUTTONS ===');
        
        // Try multiple selectors for cross buttons
        const crossButtonSelectors = [
            // Target the actual Gradescope unassign buttons (universal)
            'button[aria-label*="Un-assign"]',
            'button.tagButton.tagButton--questionNumber',
            'button.tagButton.tagButton--pageNumber',
            // Generic unassign patterns
            'button[aria-label*="remove"]',
            'button[aria-label*="deselect"]',
            'button[aria-label*="clear"]',
            'button[aria-label*="unassign"]',
            // Fallback selectors
            '.remove-btn',
            '.deselect-btn',
            '.clear-btn',
            '.unassign-btn',
            '[class*="remove"]',
            '[class*="deselect"]',
            '[class*="clear"]',
            '[class*="unassign"]',
            'button[title*="remove"]',
            'button[title*="deselect"]',
            'button[title*="clear"]',
            'button[title*="unassign"]',
            '[role="button"][aria-label*="remove"]',
            '[role="button"][aria-label*="deselect"]',
            '[role="button"][aria-label*="clear"]',
            '[role="button"][aria-label*="unassign"]'
        ];
        
        let totalCrossButtons = 0;
        crossButtonSelectors.forEach(selector => {
            try {
                const buttons = document.querySelectorAll(selector);
                if (buttons.length > 0) {
                    console.log(`Selector "${selector}" found ${buttons.length} buttons:`, buttons);
                    totalCrossButtons += buttons.length;
                    
                    // Click each button found
                    buttons.forEach(button => {
                        if (button.click && typeof button.click === 'function') {
                            try {
                                button.click();
                                console.log('✅ Clicked cross button:', button);
                            } catch (error) {
                                console.log('❌ Click failed on cross button:', error);
                            }
                        } else {
                            console.log('⚠️ Button has no click method:', button);
                        }
                    });
                }
            } catch (error) {
                console.log(`Error with selector "${selector}":`, error);
            }
        });
        
        console.log(`Total cross buttons found and clicked: ${totalCrossButtons}`);
        
        // Strategy 1.5: Target the specific Gradescope unassign buttons we know exist
        console.log('=== STRATEGY 1.5: SPECIFIC GRADESCOPE UNASSIGN BUTTONS ===');
        
        // Use the page info we detected earlier
        const specificUnassignButtons = pageInfo.unassignButtons;
        console.log(`Found specific unassign buttons: ${specificUnassignButtons.length}`);
        
        let totalSpecificButtons = 0;
        
        // Add a small delay between clicks to ensure they register
        const clickUnassignButtons = async () => {
            for (let i = 0; i < specificUnassignButtons.length; i++) {
                const buttonInfo = specificUnassignButtons[i];
                const button = buttonInfo.element;
                const ariaLabel = buttonInfo.ariaLabel;
                
                console.log(`Processing unassign button ${i + 1}/${specificUnassignButtons.length}: ${ariaLabel}`);
                
                if (button && button.click && typeof button.click === 'function') {
                    try {
                        // Log button details before clicking
                        console.log(`Button details:`, {
                            tagName: button.tagName,
                            className: button.className,
                            ariaLabel: button.getAttribute('aria-label'),
                            disabled: button.disabled,
                            style: button.style.cssText
                        });
                        
                        // Click the button
                        button.click();
                        console.log('✅ Clicked specific unassign button:', ariaLabel);
                        totalSpecificButtons++;
                        
                        // Small delay between clicks
                        await this.delay(100);
                        
                    } catch (error) {
                        console.log('❌ Click failed on specific unassign button:', error);
                    }
                } else {
                    console.log('⚠️ Specific unassign button has no click method:', ariaLabel);
                    console.log('Button object:', button);
                }
            }
        };
        
        // Execute the clicking
        await clickUnassignButtons();
        
        console.log(`Total specific unassign buttons clicked: ${totalSpecificButtons}`);
        
        // Verify that assignments were actually removed
        console.log('=== VERIFICATION: CHECKING IF ASSIGNMENTS WERE REMOVED ===');
        await this.delay(200); // Wait a bit for the clicks to take effect
        
        const remainingUnassignButtons = document.querySelectorAll('button[aria-label*="Un-assign"], button.tagButton.tagButton--questionNumber, button.tagButton.tagButton--pageNumber');
        console.log(`Remaining unassign buttons after clicking: ${remainingUnassignButtons.length}`);
        
        if (remainingUnassignButtons.length > 0) {
            console.log('⚠️ Some assignments may not have been removed. Remaining buttons:');
            remainingUnassignButtons.forEach((btn, index) => {
                console.log(`Remaining button ${index}:`, btn.getAttribute('aria-label'));
            });
        } else {
            console.log('✅ All assignments appear to have been removed successfully!');
        }
        
        // Strategy 2: Look for question buttons that are assigned/selected
        console.log('=== STRATEGY 2: ASSIGNED QUESTIONS ===');
        
        const questionSelectors = [
            '.selectPagesQuestionOutline--item[aria-pressed="true"]',
            '[class*="assigned"]',
            '[class*="selected"]',
            '[class*="active"]',
            '[data-state="assigned"]',
            '[data-state="selected"]',
            '[data-state="active"]'
        ];
        
        let totalAssignedQuestions = 0;
        questionSelectors.forEach(selector => {
            try {
                const questions = document.querySelectorAll(selector);
                if (questions.length > 0) {
                    console.log(`Question selector "${selector}" found ${questions.length} elements:`, questions);
                    totalAssignedQuestions += questions.length;
                    
                    questions.forEach(question => {
                        if (question.click && typeof question.click === 'function') {
                            try {
                                question.click();
                                console.log('✅ Clicked question to deselect:', question);
                            } catch (error) {
                                console.log('❌ Click failed on question:', error);
                            }
                        } else {
                            console.log('⚠️ Question has no click method:', question);
                        }
                    });
                }
            } catch (error) {
                console.log(`Error with question selector "${selector}":`, error);
            }
        });
        
        console.log(`Total assigned questions found and clicked: ${totalAssignedQuestions}`);
        
        // Strategy 3: Look for checked page checkboxes
        console.log('=== STRATEGY 3: CHECKED PAGES ===');
        
        const pageSelectors = [
            'button.pageThumbnail--selector[aria-checked="true"]',
            '[role="checkbox"][aria-checked="true"]',
            '[class*="checked"]',
            '[class*="selected"]',
            'input[type="checkbox"]:checked'
        ];
        
        let totalCheckedPages = 0;
        pageSelectors.forEach(selector => {
            try {
                const pages = document.querySelectorAll(selector);
                if (pages.length > 0) {
                    console.log(`Page selector "${selector}" found ${pages.length} elements:`, pages);
                    totalCheckedPages += pages.length;
                    
                    pages.forEach(page => {
                        if (page.click && typeof page.click === 'function') {
                            try {
                                page.click();
                                console.log('✅ Clicked page to uncheck:', page);
                            } catch (error) {
                                console.log('❌ Click failed on page:', error);
                            }
                        } else {
                            console.log('⚠️ Page has no click method:', page);
                        }
                    });
                }
            } catch (error) {
                console.log(`Error with page selector "${selector}":`, error);
            }
        });
        
        console.log(`Total checked pages found and clicked: ${totalCheckedPages}`);
        
        // Strategy 4: Fallback - look for any remaining selected elements
        console.log('=== STRATEGY 4: FALLBACK CLEARING ===');
        
        const fallbackSelectors = [
            '.question-item.selected',
            '.question.selected',
            '[data-question].selected',
            '.page-thumbnail.selected',
            '.page.selected',
            '[data-page].selected'
        ];
        
        let totalFallbackElements = 0;
        fallbackSelectors.forEach(selector => {
            try {
                const elements = document.querySelectorAll(selector);
                if (elements.length > 0) {
                    console.log(`Fallback selector "${selector}" found ${elements.length} elements:`, elements);
                    totalFallbackElements += elements.length;
                    
                    elements.forEach(element => {
                        if (element.click && typeof element.click === 'function') {
                            try {
                                element.click();
                                console.log('✅ Fallback: clicked to deselect:', element);
                            } catch (error) {
                                console.log('❌ Fallback click failed, removing class:', error);
                                element.classList.remove('selected');
                            }
                        } else {
                            element.classList.remove('selected');
                            console.log('✅ Fallback: removed selected class from:', element);
                        }
                    });
                }
            } catch (error) {
                console.log(`Error with fallback selector "${selector}":`, error);
            }
        });
        
        console.log(`Total fallback elements cleared: ${totalFallbackElements}`);
        
        // Summary
        console.log('=== CLEARING SUMMARY ===');
        console.log(`Page structure: ${pageInfo.totalQuestions} questions, ${pageInfo.totalPages} pages`);
        console.log(`Existing assignments detected: ${pageInfo.existingAssignments}`);
        console.log(`Cross buttons: ${totalCrossButtons}`);
        console.log(`Specific unassign buttons: ${totalSpecificButtons}`);
        console.log(`Assigned questions: ${totalAssignedQuestions}`);
        console.log(`Checked pages: ${totalCheckedPages}`);
        console.log(`Fallback elements: ${totalFallbackElements}`);
        console.log(`Total elements cleared: ${totalCrossButtons + totalSpecificButtons + totalAssignedQuestions + totalCheckedPages + totalFallbackElements}`);
        
        if (totalCrossButtons + totalSpecificButtons + totalAssignedQuestions + totalCheckedPages + totalFallbackElements === 0) {
            console.log('⚠️ WARNING: No elements were found to clear! This might mean the selectors are wrong.');
            this.showFeedback('⚠️ No elements found to clear - check console for details');
        } else {
            this.showFeedback(`Cleared ${totalCrossButtons + totalSpecificButtons + totalAssignedQuestions + totalCheckedPages + totalFallbackElements} elements from ${pageInfo.totalQuestions}Q/${pageInfo.totalPages}P assignment`);
        }
        
        console.log('=== END CLEARING ===');
        
        // DEBUG: Now let's see what's actually on the page (at the end)
        console.log('=== DEBUGGING PAGE ELEMENTS ===');
        this.debugAllElements();
    }

    detectPageStructure() {
        console.log('=== DETECTING PAGE STRUCTURE ===');
        
        const pageInfo = {
            totalQuestions: 0,
            totalPages: 0,
            questionNumbers: [],
            pageNumbers: [],
            existingAssignments: [],
            unassignButtons: []
        };
        
        // Detect questions dynamically
        const questionElements = document.querySelectorAll('.selectPagesQuestionOutline--item, [class*="question"], [aria-label*="select Q"]');
        pageInfo.totalQuestions = questionElements.length;
        
        questionElements.forEach((question, index) => {
            const ariaLabel = question.getAttribute('aria-label') || '';
            const questionMatch = ariaLabel.match(/select\s*Q(\d+)/i);
            if (questionMatch) {
                pageInfo.questionNumbers.push(parseInt(questionMatch[1]));
            } else {
                pageInfo.questionNumbers.push(index + 1);
            }
        });
        
        // Detect pages dynamically
        const pageElements = document.querySelectorAll('button.pageThumbnail--selector, [role="checkbox"], [class*="page"]');
        pageInfo.totalPages = pageElements.length;
        
        pageElements.forEach((page, index) => {
            const ariaLabel = page.getAttribute('aria-label') || '';
            const pageMatch = ariaLabel.match(/Page\s*(\d+)/i);
            if (pageMatch) {
                pageInfo.pageNumbers.push(parseInt(pageMatch[1]));
            } else {
                pageInfo.pageNumbers.push(index + 1);
            }
        });
        
        // Detect existing assignments by looking for unassign buttons
        const unassignButtons = document.querySelectorAll('button[aria-label*="Un-assign"], button.tagButton.tagButton--questionNumber, button.tagButton.tagButton--pageNumber');
        pageInfo.unassignButtons = Array.from(unassignButtons).map(btn => ({
            ariaLabel: btn.getAttribute('aria-label') || '',
            className: btn.className,
            element: btn
        }));
        
        pageInfo.existingAssignments = pageInfo.unassignButtons.length;
        
        console.log('Page structure detected:', pageInfo);
        return pageInfo;
    }

    debugAllElements() {
        console.log('=== DEBUGGING ALL PAGE ELEMENTS ===');
        
        // Look for any buttons on the page
        const allButtons = document.querySelectorAll('button');
        console.log(`Total buttons on page: ${allButtons.length}`);
        
        // Look for buttons with aria-labels
        const buttonsWithAria = document.querySelectorAll('button[aria-label]');
        console.log(`Buttons with aria-label: ${buttonsWithAria.length}`);
        buttonsWithAria.forEach((btn, index) => {
            console.log(`Button ${index}:`, {
                ariaLabel: btn.getAttribute('aria-label'),
                className: btn.className,
                textContent: btn.textContent?.substring(0, 50),
                outerHTML: btn.outerHTML.substring(0, 200)
            });
        });
        
        // Look for buttons with titles
        const buttonsWithTitle = document.querySelectorAll('button[title]');
        console.log(`Buttons with title: ${buttonsWithTitle.length}`);
        buttonsWithTitle.forEach((btn, index) => {
            console.log(`Button ${index}:`, {
                title: btn.getAttribute('title'),
                className: btn.className,
                textContent: btn.textContent?.substring(0, 50),
                outerHTML: btn.outerHTML.substring(0, 200)
            });
        });
        
        // Look for any elements with "remove", "deselect", "clear" in their text
        const allElements = document.querySelectorAll('*');
        const elementsWithKeywords = Array.from(allElements).filter(el => {
            const text = el.textContent || '';
            return text.toLowerCase().includes('remove') || 
                   text.toLowerCase().includes('deselect') || 
                   text.toLowerCase().includes('clear') ||
                   text.toLowerCase().includes('unassign') ||
                   text.toLowerCase().includes('×') ||
                   text.toLowerCase().includes('✕');
        });
        console.log(`Elements with keywords (remove/deselect/clear): ${elementsWithKeywords.length}`);
        elementsWithKeywords.forEach((el, index) => {
            console.log(`Element text: ${el.textContent?.substring(0, 50)}`);
        });
        
        console.log('=== END DEBUGGING ===');
    }

    autoFillQuestionsWithMapping(questionMapping, questionElements) {
        console.log('=== AUTO-FILLING QUESTIONS ===');
        console.log('Question mapping:', questionMapping);
        console.log('Question elements to process:', questionElements);
        
        questionElements.forEach((item, index) => {
            console.log(`\n--- Processing Question Element ${index} ---`);
            console.log('Element:', item);
            console.log('Element HTML:', item.outerHTML);
            
            // Try to get question number from aria-label first
            let questionNumber = null;
            
            if (item.getAttribute('aria-label')) {
                const ariaLabel = item.getAttribute('aria-label');
                console.log('Aria-label:', ariaLabel);
                const match = ariaLabel.match(/select\s*Q(\d+)/i);
                if (match) {
                    questionNumber = match[1];
                    console.log('Extracted question number from aria-label:', questionNumber);
                }
            }
            
            // If no aria-label, try to extract from text content
            if (!questionNumber) {
                const text = item.textContent || '';
                console.log('Element text content:', text);
                const match = text.match(/Question\s*(\d+)/i);
                if (match) {
                    questionNumber = match[1];
                    console.log('Extracted question number from text:', questionNumber);
                } else {
                    // Fallback: use index + 1
                    questionNumber = (index + 1).toString();
                    console.log('Using fallback question number (index + 1):', questionNumber);
                }
            }
            
            const questionNum = parseInt(questionNumber);
            console.log(`Final question number: ${questionNum}`);
            
            if (questionMapping[questionNum]) {
                console.log(`Question ${questionNum} found in mapping:`, questionMapping[questionNum]);
                
                // Check if element is already selected
                const isSelected = item.classList.contains('selected') || 
                                 item.getAttribute('aria-pressed') === 'true';
                console.log(`Element currently selected: ${isSelected}`);
                
                // Use the existing selection mechanism instead of adding custom elements
                // Try to trigger a click event to use Gradescope's built-in selection
                if (item.click && typeof item.click === 'function') {
                    console.log('Element has click method, triggering click...');
                    try {
                        item.click();
                        console.log(`Successfully clicked question ${questionNum}`);
                        
                        // Check if selection state changed
                        setTimeout(() => {
                            const newSelectionState = item.classList.contains('selected') || 
                                                    item.getAttribute('aria-pressed') === 'true';
                            console.log(`After click, selection state: ${newSelectionState}`);
                        }, 100);
                        
                    } catch (error) {
                        console.error(`Error clicking question ${questionNum}:`, error);
                        // Fallback: add selected class
                        item.classList.add('selected');
                        console.log(`Added selected class to question ${questionNum} as fallback`);
                    }
                } else {
                    console.log('Element has no click method, using fallback');
                    // Fallback: add selected class if click doesn't work
                    item.classList.add('selected');
                    console.log(`Added selected class to question ${questionNum}`);
                }
            } else {
                console.log(`Question ${questionNum} not found in mapping, skipping...`);
            }
        });
        
        console.log('=== QUESTION AUTO-FILL COMPLETED ===');
    }

    autoFillPagesWithMapping(questionMapping, pageElements) {
        console.log('=== AUTO-FILLING PAGES ===');
        console.log('Question mapping:', questionMapping);
        console.log('Page elements to process:', pageElements);
        
        // Get all pages that have questions
        const allPages = new Set();
        Object.values(questionMapping).forEach(pages => {
            pages.forEach(page => allPages.add(page));
        });
        
        console.log('Pages that should be selected:', Array.from(allPages));
        
        pageElements.forEach((thumbnail, index) => {
            console.log(`\n--- Processing Page Element ${index} ---`);
            console.log('Element:', thumbnail);
            console.log('Element HTML:', thumbnail.outerHTML);
            
            // Use the page number we extracted earlier
            let pageNumber = thumbnail.dataset.extractedPageNumber;
            
            if (pageNumber) {
                console.log('Using extracted page number from data attribute:', pageNumber);
            } else {
                // Fallback: try to get page number from aria-label
                if (thumbnail.getAttribute('aria-label')) {
                    const ariaLabel = thumbnail.getAttribute('aria-label');
                    console.log('Aria-label:', ariaLabel);
                    const match = ariaLabel.match(/Page\s*(\d+)/i);
                    if (match) {
                        pageNumber = match[1];
                        console.log('Extracted page number from aria-label:', pageNumber);
                    }
                }
                
                // If still no page number, use index + 1
                if (!pageNumber) {
                    pageNumber = (index + 1).toString();
                    console.log('Using fallback page number (index + 1):', pageNumber);
                }
            }
            
            const pageNum = parseInt(pageNumber);
            console.log(`Final page number: ${pageNum}`);
            
            if (allPages.has(pageNum)) {
                console.log(`Page ${pageNum} should be selected`);
                
                // Check if element is already selected
                const isSelected = thumbnail.classList.contains('selected') || 
                                 thumbnail.getAttribute('aria-checked') === 'true';
                console.log(`Element currently selected: ${isSelected}`);
                
                // Use the existing selection mechanism instead of adding custom elements
                // Try to trigger a click event to use Gradescope's built-in selection
                if (thumbnail.click && typeof thumbnail.click === 'function') {
                    console.log('Element has click method, triggering click...');
                    try {
                        thumbnail.click();
                        console.log(`Successfully clicked page ${pageNum}`);
                        
                        // Check if selection state changed
                        setTimeout(() => {
                            const newSelectionState = thumbnail.classList.contains('selected') || 
                                                    thumbnail.getAttribute('aria-checked') === 'true';
                            console.log(`After click, selection state: ${newSelectionState}`);
                        }, 100);
                        
                    } catch (error) {
                        console.error(`Error clicking page ${pageNum}:`, error);
                        // Fallback: add selected class
                        thumbnail.classList.add('selected');
                        console.log(`Added selected class to page ${pageNum} as fallback`);
                    }
                } else {
                    console.log('Element has no click method, using fallback');
                    // Fallback: add selected class if click doesn't work
                    thumbnail.classList.add('selected');
                    console.log(`Added selected class to page ${pageNum}`);
                }
            } else {
                console.log(`Page ${pageNum} not in mapping, skipping...`);
            }
        });
        
        console.log('=== PAGE AUTO-FILL COMPLETED ===');
    }

    showAutoFillCompleteWithMapping(questionMapping) {
        const totalQuestions = Object.keys(questionMapping).length;
        const totalPages = new Set(Object.values(questionMapping).flat()).size;
        
        const message = document.createElement('div');
        message.className = 'auto-fill-complete';
        message.innerHTML = `
            <div class="complete-content">
                <h3>✅ Auto-Fill Complete!</h3>
                <p>We've automatically selected:</p>
                <ul>
                    <li>${totalQuestions} questions</li>
                    <li>${totalPages} pages</li>
                </ul>
                <p>Based on your custom mapping!</p>
                <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">Got it!</button>
            </div>
        `;
        
        document.body.appendChild(message);
    }

    showFeedback(message) {
        // Create feedback element
        const feedback = document.createElement('div');
        feedback.className = 'feedback';
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #0095ff;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(feedback);
        
        // Remove feedback after 3 seconds
        setTimeout(() => {
            feedback.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (feedback.parentNode) {
                    feedback.parentNode.removeChild(feedback);
                }
            }, 300);
        }, 3000);
    }

    autoFillQuestions() {
        const questionItems = document.querySelectorAll('.question-item');
        
        questionItems.forEach(item => {
            const questionNumber = parseInt(item.dataset.question);
            const question = this.detectedQuestions.find(q => q.number === questionNumber);
            
            if (question) {
                // Select the question
                item.classList.add('selected');
                
                // Add confidence indicator
                const confidenceBadge = document.createElement('span');
                confidenceBadge.className = 'confidence-badge';
                confidenceBadge.textContent = `${Math.round(question.confidence * 100)}%`;
                confidenceBadge.style.cssText = `
                    background: #28a745;
                    color: white;
                    padding: 2px 6px;
                    border-radius: 10px;
                    font-size: 10px;
                    margin-left: 8px;
                `;
                
                item.appendChild(confidenceBadge);
            }
        });
    }

    autoFillPages() {
        const pageThumbnails = document.querySelectorAll('.page-thumbnail');
        
        // Get unique pages from detected questions
        const pagesWithQuestions = [...new Set(this.detectedQuestions.map(q => q.page))];
        
        pageThumbnails.forEach(thumbnail => {
            const pageNumber = parseInt(thumbnail.dataset.page);
            if (pagesWithQuestions.includes(pageNumber)) {
                thumbnail.classList.add('selected');
                
                // Add question indicator
                const questionsOnPage = this.detectedQuestions.filter(q => q.page === pageNumber);
                const questionIndicator = document.createElement('div');
                questionIndicator.className = 'question-indicator';
                questionIndicator.innerHTML = `
                    <span class="question-count">${questionsOnPage.length} Q</span>
                `;
                questionIndicator.style.cssText = `
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    background: #0095ff;
                    color: white;
                    padding: 4px 8px;
                    border-radius: 12px;
                    font-size: 11px;
                    font-weight: bold;
                `;
                
                thumbnail.appendChild(questionIndicator);
            }
        });
    }

    showAutoFillComplete() {
        const message = document.createElement('div');
        message.className = 'auto-fill-complete';
        message.innerHTML = `
            <div class="complete-content">
                <h3>✅ Auto-Fill Complete!</h3>
                <p>We've automatically selected:</p>
                <ul>
                    <li>${this.detectedQuestions.length} questions</li>
                    <li>${[...new Set(this.detectedQuestions.map(q => q.page))].length} pages</li>
                </ul>
                <p>Review the selections and submit when ready!</p>
                <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">Got it!</button>
            </div>
        `;
        
        document.body.appendChild(message);
    }

    addAutoFillButton() {
        // Look for existing action buttons to add our auto-fill button
        const actionBar = document.querySelector('.action-bar');
        if (actionBar && !document.getElementById('auto-fill-btn')) {
            const autoFillBtn = document.createElement('button');
            autoFillBtn.id = 'auto-fill-btn';
            autoFillBtn.className = 'btn btn-secondary';
            autoFillBtn.innerHTML = '<i class="fas fa-magic"></i> Auto-Fill';
            autoFillBtn.style.marginRight = '12px';
            
            autoFillBtn.addEventListener('click', () => {
                if (this.detectedQuestions.length > 0) {
                    this.autoFillInterface();
                } else {
                    this.showErrorMessage('No question data available. Please upload files first.');
                }
            });
            
            const actionButtons = actionBar.querySelector('.action-buttons');
            if (actionButtons) {
                actionButtons.insertBefore(autoFillBtn, actionButtons.firstChild);
            }
        }
        
        // If no action bar found, try to add button elsewhere
        if (!actionBar) {
            this.addAutoFillButtonFallback();
        }
    }

    addAutoFillButtonFallback() {
        console.log('Trying fallback method to add auto-fill button');
        
        // Look for common button containers
        const buttonContainers = [
            '.action-buttons',
            '.btn-group',
            '.button-container',
            '.controls',
            '.toolbar'
        ];
        
        for (const selector of buttonContainers) {
            const container = document.querySelector(selector);
            if (container && !document.getElementById('auto-fill-btn')) {
                const autoFillBtn = document.createElement('button');
                autoFillBtn.id = 'auto-fill-btn';
                autoFillBtn.className = 'btn btn-secondary';
                autoFillBtn.innerHTML = '<i class="fas fa-magic"></i> Auto-Fill';
                autoFillBtn.style.marginRight = '12px';
                
                autoFillBtn.addEventListener('click', () => {
                    this.triggerManualAutoFill();
                });
                
                container.insertBefore(autoFillBtn, container.firstChild);
                console.log('Added auto-fill button to:', selector);
                break;
            }
        }
    }

    triggerManualAutoFill() {
        console.log('Manual auto-fill triggered');
        // This will be called when the button is clicked
        // The actual auto-fill will be triggered from the popup
    }

    showProcessingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'processing-indicator';
        indicator.innerHTML = `
            <div class="processing-content">
                <div class="spinner"></div>
                <h3>Processing Files...</h3>
                <p>Detecting questions and analyzing content...</p>
            </div>
        `;
        
        document.body.appendChild(indicator);
        
        // Remove after processing (handled by success/error methods)
        this.processingIndicator = indicator;
    }

    showSuccessMessage() {
        if (this.processingIndicator) {
            this.processingIndicator.remove();
        }
        
        const message = document.createElement('div');
        message.className = 'success-message';
        message.innerHTML = `
            <div class="success-content">
                <h3>✅ Files Processed Successfully!</h3>
                <p>Detected ${this.detectedQuestions.length} questions across ${[...new Set(this.detectedQuestions.map(q => q.page))].length} pages.</p>
                <p>Navigate to the page selection interface to use auto-fill.</p>
                <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">Got it!</button>
            </div>
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (message.parentNode) {
                message.remove();
            }
        }, 5000);
    }

    showErrorMessage(errorText) {
        if (this.processingIndicator) {
            this.processingIndicator.remove();
        }
        
        const message = document.createElement('div');
        message.className = 'error-message';
        message.innerHTML = `
            <div class="error-content">
                <h3>❌ Error Processing Files</h3>
                <p>${errorText}</p>
                <button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">OK</button>
            </div>
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (message.parentNode) {
                message.remove();
            }
        }, 5000);
    }

    setupObservers() {
        // Watch for dynamic content changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    // Check if new content was added that we need to handle
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            // Look for new file inputs or page selection elements
                            if (node.querySelector && node.querySelector('input[type="file"]')) {
                                const fileInputs = node.querySelectorAll('input[type="file"]');
                                fileInputs.forEach(input => this.interceptFileUpload(input));
                            }
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // File processing is now handled in the processing tab (processing.js)




}

// Initialize the extension
const gradescopeAutoFill = new GradescopeAutoFill();

// Listen for messages from popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('=== MESSAGE RECEIVED ===');
    console.log('Request:', request);
    console.log('Sender:', sender);
    
    if (request.action === 'ping') {
        console.log('Ping received, sending pong');
        sendResponse({ pong: true, timestamp: Date.now() });
    } else if (request.action === 'getStatus') {
        console.log('Status request received');
        const response = {
            isInitialized: gradescopeAutoFill.isInitialized,
            currentPage: gradescopeAutoFill.currentPage,
            detectedQuestions: gradescopeAutoFill.detectedQuestions
        };
        console.log('Sending status response:', response);
        sendResponse(response);
    } else if (request.action === 'manualAutoFill') {
        console.log('Manual auto-fill request received');
        console.log('Question mapping:', request.questionMapping);
        
        if (request.questionMapping) {
            console.log('Calling autoFillWithMapping with:', request.questionMapping);
            try {
                // Handle the async nature of autoFillWithMapping
                gradescopeAutoFill.autoFillWithMapping(request.questionMapping).then(() => {
                    console.log('autoFillWithMapping completed successfully');
                    sendResponse({ success: true });
                }).catch((error) => {
                    console.error('Error in autoFillWithMapping:', error);
                    sendResponse({ success: false, error: error.message });
                });
            } catch (error) {
                console.error('Error in autoFillWithMapping:', error);
                sendResponse({ success: false, error: error.message });
            }
        } else {
            console.log('No question mapping, calling autoFillInterface');
            try {
                gradescopeAutoFill.autoFillInterface();
                console.log('autoFillInterface completed successfully');
                sendResponse({ success: true });
            } catch (error) {
                console.error('Error in autoFillInterface:', error);
                sendResponse({ success: false, error: error.message });
            }
        }
    } else {
        console.log('Unknown action:', request.action);
        sendResponse({ success: false, error: 'Unknown action' });
    }
    
    console.log('=== MESSAGE HANDLED ===');
    return true;
});

// Add CSS animations for feedback messages
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .feedback {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #0095ff;
        color: white;
        padding: 12px 20px;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    }
`;
document.head.appendChild(style);
