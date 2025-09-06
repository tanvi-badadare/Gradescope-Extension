# Gradescope Select Pages Interface

A modern, responsive web interface that replicates the Gradescope "Select Pages" functionality for homework assignments. This project was extracted from a Gradescope web archive and rebuilt as a standalone application.

## 🚀 Features

- **Question Selection**: Interactive question outline with point values
- **Page Management**: Visual page thumbnails with controls
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Interactive Controls**: 
  - Page rotation
  - Page removal
  - Zoom functionality (not yet implemented)
- **Smart Validation**: Prevents submission without proper selections
- **Keyboard Shortcuts**: ESC to clear selections, Enter to submit
- **Modern UI**: Clean, professional interface with smooth animations

## 📁 Project Structure

```
GradescopeProject/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality
├── content.js          # Chrome extension content script
├── popup.js            # Chrome extension popup script
├── manifest.json       # Chrome extension manifest
├── ocr_server.py       # OCR server for PDF processing
├── requirements.txt     # Python dependencies
├── test_ocr.py         # OCR testing script
├── OCR_SETUP.md        # OCR setup instructions
├── README.md           # This file
├── properly_decoded.html # Original extracted HTML
├── application.css     # Original extracted CSS
├── design-library.js   # Original extracted JS
└── aptrinsic.js        # Original extracted JS
```

## 🎯 How It Works

1. **Question Selection**: Click on questions in the left sidebar to select them
2. **Page Selection**: Click on page thumbnails to select/deselect them
3. **Page Controls**: Use the buttons on each page for:
   - ❌ Remove page
   - 🔄 Rotate page
   - 🔍 Zoom page (not yet implemented)
4. **Submission**: Select both questions and pages to enable the submit button

## 🎨 Design Features

- **Sidebar Navigation**: Collapsible sidebar with course information
- **Grid Layout**: Responsive grid for page thumbnails
- **Color Coding**: Blue accents for selections and interactions
- **Smooth Animations**: CSS transitions and keyframe animations
- **Mobile Responsive**: Adapts to different screen sizes

## ⌨️ Keyboard Shortcuts

- **ESC**: Clear all selections
- **Enter**: Submit assignment (when enabled)

## 🚀 Getting Started

1. **Open the project**: Simply open `index.html` in a web browser
2. **No build process required**: This is a vanilla HTML/CSS/JS project
3. **Test the interface**: Try selecting questions and pages

## 🔧 Customization

### Adding More Questions
Edit the HTML to add more question items:
```html
<div class="question-item" data-question="9">
    <span class="question-number">9</span>
    <span class="question-title">Question 9</span>
    <span class="question-points">15.0 pts</span>
</div>
```

### Adding More Pages
Add more page thumbnails:
```html
<div class="page-thumbnail" data-page="6">
    <div class="page-image">
        <span class="page-number">6</span>
    </div>
    <!-- ... controls ... -->
</div>
```

### Styling Changes
Modify `styles.css` to change colors, spacing, or layout:
```css
:root {
    --primary-color: #0095ff;
    --secondary-color: #f0f0f0;
    --text-color: #333;
}
```

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers

## 🎯 Future Enhancements

- [ ] Real PDF page rendering
- [ ] Drag and drop page reordering
- [ ] Advanced zoom functionality
- [ ] Data persistence
- [ ] Server integration
- [ ] User authentication

## 🔍 OCR Server

The project now includes an independent OCR server for PDF text extraction:

### **Features:**
- **Digital Text Extraction**: Extracts text from searchable PDFs
- **OCR Processing**: Converts scanned PDFs to text using Tesseract
- **Web Interface**: Built-in testing interface at `http://localhost:5000`
- **API Endpoints**: RESTful API for future Chrome extension integration
- **Cross-Platform**: Works on macOS, Windows, and Linux

### **Quick Start:**
```bash
# Install dependencies
pip install -r requirements.txt

# Start the server
python ocr_server.py

# Test in browser
open http://localhost:5000
```

### **Testing:**
```bash
# Test server health
python test_ocr.py

# Test with specific PDF
python test_ocr.py path/to/your.pdf
```

For detailed setup instructions, see [OCR_SETUP.md](OCR_SETUP.md).

## 📄 License

This project is for educational purposes. The original Gradescope interface design and functionality belongs to Gradescope.

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests to improve this interface.

---

**Note**: This is a frontend-only implementation. For production use, you would need to integrate with a backend service to handle actual PDF processing and data storage.
