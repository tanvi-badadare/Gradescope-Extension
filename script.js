// Gradescope Select Pages Interface - JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the interface
    initializeInterface();
});

function initializeInterface() {
    // Question selection functionality
    const questionItems = document.querySelectorAll('.question-item');
    questionItems.forEach(item => {
        item.addEventListener('click', function() {
            selectQuestion(this);
        });
    });

    // Page selection functionality
    const pageThumbnails = document.querySelectorAll('.page-thumbnail');
    pageThumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            selectPage(this);
        });
    });

    // Page control buttons
    setupPageControls();
    
    // Sidebar toggle
    setupSidebarToggle();
    
    // Update action bar
    updateActionBar();
}

function selectQuestion(questionElement) {
    // Remove previous selection
    document.querySelectorAll('.question-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    // Select current question
    questionElement.classList.add('selected');
    
    // Update action bar
    updateActionBar();
    
    // Show selection feedback
    showFeedback(`Question ${questionElement.dataset.question} selected`);
}

function selectPage(pageElement) {
    // Toggle page selection
    pageElement.classList.toggle('selected');
    
    // Update action bar
    updateActionBar();
    
    // Show selection feedback
    const pageNumber = pageElement.dataset.page;
    const isSelected = pageElement.classList.contains('selected');
    showFeedback(`Page ${pageNumber} ${isSelected ? 'selected' : 'deselected'}`);
}

function setupPageControls() {
    // Remove page buttons
    document.querySelectorAll('.btn-remove').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const pageThumbnail = this.closest('.page-thumbnail');
            removePage(pageThumbnail);
        });
    });

    // Rotate page buttons
    document.querySelectorAll('.btn-rotate').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const pageThumbnail = this.closest('.page-thumbnail');
            rotatePage(pageThumbnail);
        });
    });

    // Zoom page buttons
    document.querySelectorAll('.btn-zoom').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const pageThumbnail = this.closest('.page-thumbnail');
            zoomPage(pageThumbnail);
        });
    });
}

function removePage(pageElement) {
    const pageNumber = pageElement.dataset.page;
    if (confirm(`Are you sure you want to remove Page ${pageNumber}?`)) {
        pageElement.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            pageElement.remove();
            updateActionBar();
            showFeedback(`Page ${pageNumber} removed`);
        }, 300);
    }
}

function rotatePage(pageElement) {
    const pageImage = pageElement.querySelector('.page-image');
    const currentRotation = pageImage.style.transform || 'rotate(0deg)';
    const currentAngle = parseInt(currentRotation.match(/rotate\((\d+)deg\)/)?.[1] || 0);
    const newAngle = (currentAngle + 90) % 360;
    
    pageImage.style.transform = `rotate(${newAngle}deg)`;
    showFeedback(`Page ${pageElement.dataset.page} rotated ${newAngle}°`);
}

function zoomPage(pageElement) {
    const pageNumber = pageElement.dataset.page;
    showFeedback(`Zooming Page ${pageNumber} - Feature coming soon!`);
}

function setupSidebarToggle() {
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
            
            // Update action bar position
            const actionBar = document.querySelector('.action-bar');
            if (sidebar.classList.contains('collapsed')) {
                actionBar.style.left = '60px';
            } else {
                actionBar.style.left = '280px';
            }
        });
    }
}

function updateActionBar() {
    const selectedQuestions = document.querySelectorAll('.question-item.selected');
    const selectedPages = document.querySelectorAll('.page-thumbnail.selected');
    const actionInfo = document.querySelector('.action-info');
    const submitBtn = document.querySelector('.btn-primary');
    const sequentialBtn = document.querySelector('.btn-secondary');
    
    // Update action info
    if (selectedQuestions.length > 0 && selectedPages.length > 0) {
        actionInfo.textContent = `${selectedQuestions.length} question(s) and ${selectedPages.length} page(s) selected`;
        submitBtn.disabled = false;
        sequentialBtn.disabled = false;
    } else if (selectedQuestions.length > 0) {
        actionInfo.textContent = `${selectedQuestions.length} question(s) selected. Select pages to continue.`;
        submitBtn.disabled = true;
        sequentialBtn.disabled = true;
    } else if (selectedPages.length > 0) {
        actionInfo.textContent = `${selectedPages.length} page(s) selected. Select questions to continue.`;
        submitBtn.disabled = true;
        sequentialBtn.disabled = true;
    } else {
        actionInfo.textContent = 'Select a question or a page.';
        submitBtn.disabled = true;
        sequentialBtn.disabled = true;
    }
    
    // Add submit functionality
    if (submitBtn && !submitBtn.hasAttribute('data-listener-added')) {
        submitBtn.setAttribute('data-listener-added', 'true');
        submitBtn.addEventListener('click', function() {
            submitAssignment();
        });
    }
    
    // Add sequential assignment functionality
    if (sequentialBtn && !sequentialBtn.hasAttribute('data-listener-added')) {
        sequentialBtn.setAttribute('data-listener-added', 'true');
        sequentialBtn.addEventListener('click', function() {
            assignPagesSequentially();
        });
    }
}

function assignPagesSequentially() {
    const selectedQuestions = document.querySelectorAll('.question-item.selected');
    const selectedPages = document.querySelectorAll('.page-thumbnail.selected');
    
    if (selectedQuestions.length === 0 || selectedPages.length === 0) {
        showFeedback('Please select both questions and pages first.');
        return;
    }
    
    // Simple sequential assignment
    const questions = Array.from(selectedQuestions);
    const pages = Array.from(selectedPages);
    
    questions.forEach((question, index) => {
        if (index < pages.length) {
            const pageNumber = pages[index].dataset.page;
            const questionNumber = question.dataset.question;
            showFeedback(`Question ${questionNumber} assigned to Page ${pageNumber}`);
        }
    });
    
    showFeedback('Sequential assignment completed!');
}

function submitAssignment() {
    const selectedQuestions = document.querySelectorAll('.question-item.selected');
    const selectedPages = document.querySelectorAll('.page-thumbnail.selected');
    
    if (selectedQuestions.length === 0 || selectedPages.length === 0) {
        showFeedback('Please select both questions and pages before submitting.');
        return;
    }
    
    // Show submission confirmation
    const questionNumbers = Array.from(selectedQuestions).map(q => q.dataset.question);
    const pageNumbers = Array.from(selectedPages).map(p => p.dataset.page);
    
    const confirmation = confirm(
        `Submit assignment with:\n` +
        `Questions: ${questionNumbers.join(', ')}\n` +
        `Pages: ${pageNumbers.join(', ')}\n\n` +
        `Are you sure?`
    );
    
    if (confirmation) {
        showFeedback('Assignment submitted successfully!');
        // Here you would typically send data to a server
    }
}

function showFeedback(message) {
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

// Add CSS animations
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
    
    @keyframes fadeOut {
        from { opacity: 1; transform: scale(1); }
        to { opacity: 0; transform: scale(0.8); }
    }
    
    .sidebar.collapsed {
        width: 60px;
    }
    
    .sidebar.collapsed .sidebar-content,
    .sidebar.collapsed .course-title {
        display: none;
    }
    
    .sidebar.collapsed .logo img {
        height: 24px;
    }
    
    .main-content.expanded {
        margin-left: 0;
    }
`;
document.head.appendChild(style);

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // ESC key to deselect all
    if (e.key === 'Escape') {
        document.querySelectorAll('.question-item.selected, .page-thumbnail.selected').forEach(item => {
            item.classList.remove('selected');
        });
        updateActionBar();
        showFeedback('All selections cleared');
    }
    
    // Enter key to submit if submit button is enabled
    if (e.key === 'Enter') {
        const submitBtn = document.querySelector('.btn-primary');
        if (submitBtn && !submitBtn.disabled) {
            submitAssignment();
        }
    }
});

console.log('Gradescope Select Pages Interface loaded successfully!');
