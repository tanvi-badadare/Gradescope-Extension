# 🎯 Gradescope Auto-Fill Extension

A powerful Chrome extension that automatically detects questions in PDFs and images, then intelligently fills out Gradescope's page selection interface. Save time and eliminate manual work when submitting homework assignments!

## 🚀 Features

### **Core Functionality**
- **📄 PDF Processing**: Automatically detects questions in uploaded PDF files
- **🖼️ Image Analysis**: Processes image files using OCR and pattern recognition
- **🤖 Smart Auto-Fill**: Intelligently maps questions to pages in Gradescope
- **⚡ Real-time Processing**: Intercepts file uploads and processes them instantly
- **💾 Data Persistence**: Stores detected questions for later use across pages

### **User Experience**
- **🎨 Beautiful Interface**: Modern, responsive design with smooth animations
- **📱 Mobile Friendly**: Works seamlessly on all device sizes
- **🎯 Smart Prompts**: Context-aware suggestions and confirmations
- **⚙️ Customizable Settings**: User preferences for auto-detection and prompts
- **🔍 Visual Feedback**: Clear indicators for confidence levels and question counts

### **Technical Features**
- **🔒 Secure**: Processes files locally, no data sent to external servers
- **🔄 Real-time Updates**: Dynamic content detection and interface updates
- **📊 Analytics**: Question confidence scores and detection statistics
- **🛠️ Extensible**: Modular architecture for easy feature additions

## 📁 Project Structure

```
GradescopeAutoFillExtension/
├── manifest.json           # Extension configuration
├── content.js             # Main content script (runs on Gradescope pages)
├── extension.css          # Extension UI styles
├── popup.html             # Extension popup interface
├── popup.css              # Popup styling
├── popup.js               # Popup functionality
├── background.js          # Background service worker
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # This file
```

## 🎯 How It Works

### **1. File Upload Interception**
- Extension detects when you're on Gradescope's upload page
- Intercepts PDF and image files before they reach Gradescope servers
- Processes files locally for question detection

### **2. Question Detection**
- **PDF Analysis**: Extracts text and identifies question patterns
- **Image Processing**: Uses OCR to detect text and question structures
- **Pattern Recognition**: Identifies question numbers, points, and content
- **Confidence Scoring**: Provides accuracy ratings for each detection

### **3. Smart Auto-Fill**
- Maps detected questions to appropriate pages
- Automatically selects questions and pages in Gradescope interface
- Provides visual indicators for confidence levels
- Allows manual overrides and adjustments

### **4. Seamless Integration**
- Works within Gradescope's existing interface
- No disruption to normal workflow
- Maintains all original functionality
- Adds enhancement layer on top

## 🚀 Installation

### **Chrome/Edge Installation**
1. **Download the extension files** to a local folder
2. **Open Chrome/Edge** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in top right)
4. **Click "Load unpacked"** and select the extension folder
5. **Pin the extension** to your toolbar for easy access

### **Firefox Installation**
1. **Download the extension files** to a local folder
2. **Open Firefox** and navigate to `about:debugging#/runtime/this-firefox`
3. **Click "Load Temporary Add-on"** and select any file in the extension folder
4. **The extension will load** and appear in your add-ons list

## 📖 Usage Guide

### **First Time Setup**
1. **Install the extension** following the installation instructions
2. **Navigate to Gradescope** and open an assignment
3. **Upload your PDF/image** as usual
4. **Extension will automatically process** the file and detect questions
5. **Navigate to page selection** interface
6. **Click "Auto-Fill"** or let the extension prompt you

### **Daily Usage**
1. **Upload homework files** to Gradescope
2. **Extension processes files** in the background
3. **Navigate to page selection** when ready
4. **Review auto-filled selections** and make adjustments if needed
5. **Submit assignment** with confidence!

### **Settings & Customization**
- **Auto-detect questions**: Automatically process uploaded files
- **Show prompts**: Display confirmation dialogs for auto-fill
- **Confidence thresholds**: Adjust detection sensitivity
- **Theme preferences**: Light/dark mode support

## 🔧 Technical Details

### **Architecture**
- **Content Scripts**: Run on Gradescope pages for real-time interaction
- **Background Service Worker**: Handles extension lifecycle and background tasks
- **Popup Interface**: User control panel for settings and status
- **Storage API**: Local data persistence for question detection results

### **File Processing**
- **PDF.js Integration**: Client-side PDF text extraction
- **OCR Capabilities**: Image text recognition for handwritten content
- **Pattern Matching**: Intelligent question detection algorithms
- **Confidence Scoring**: Statistical analysis of detection accuracy

### **Security Features**
- **Local Processing**: All file analysis happens in your browser
- **No External APIs**: No data sent to third-party services
- **Privacy First**: Your files never leave your device
- **Secure Storage**: Local storage with automatic cleanup

## 🎨 Customization

### **Styling**
- Modify `extension.css` for custom visual themes
- Adjust colors, fonts, and layout to match your preferences
- Support for both light and dark mode

### **Functionality**
- Extend question detection algorithms in `content.js`
- Add new file format support
- Customize auto-fill behavior and logic

### **Integration**
- Connect to external question detection APIs
- Add support for different assignment types
- Integrate with other educational tools

## 🐛 Troubleshooting

### **Common Issues**

#### **Extension Not Working**
- Ensure you're on a Gradescope page
- Check that the extension is enabled
- Refresh the page and try again
- Check browser console for error messages

#### **Files Not Processing**
- Verify file format (PDF, JPG, PNG supported)
- Check file size (recommended under 50MB)
- Ensure file contains readable text or clear images
- Try refreshing the page and re-uploading

#### **Auto-Fill Not Working**
- Navigate to the page selection interface
- Check that questions were detected during upload
- Use the manual auto-fill button if needed
- Verify file processing completed successfully

### **Getting Help**
- **Check the console** for detailed error messages
- **Review extension status** in the popup interface
- **Reset extension settings** if needed
- **Report issues** through the feedback link

## 🔮 Future Enhancements

### **Planned Features**
- [ ] **Advanced OCR**: Better handwriting recognition
- [ ] **Multi-language Support**: International question formats
- [ ] **Cloud Processing**: Server-side analysis for complex files
- [ ] **Analytics Dashboard**: Detailed submission statistics
- [ ] **Template Library**: Common assignment type recognition

### **API Integration**
- [ ] **Gradescope API**: Direct integration for enhanced functionality
- [ ] **External Services**: Connect to educational analysis tools
- [ ] **Cloud Storage**: Sync settings across devices
- [ ] **Collaboration**: Share question detection patterns

### **User Experience**
- [ ] **Keyboard Shortcuts**: Quick access to common actions
- [ ] **Voice Commands**: Hands-free operation
- [ ] **Mobile App**: Companion app for mobile devices
- [ ] **Offline Mode**: Work without internet connection

## 🤝 Contributing

### **How to Contribute**
1. **Fork the repository** on GitHub
2. **Create a feature branch** for your changes
3. **Make your improvements** following the coding standards
4. **Test thoroughly** on different file types and scenarios
5. **Submit a pull request** with detailed description

### **Development Setup**
1. **Clone the repository** locally
2. **Install development dependencies** (if any)
3. **Load extension in browser** for testing
4. **Make changes** and test in real scenarios
5. **Build and package** for distribution

### **Coding Standards**
- **JavaScript**: ES6+ with clear variable names
- **CSS**: BEM methodology for class naming
- **HTML**: Semantic markup with accessibility in mind
- **Documentation**: Clear comments and README updates

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Gradescope** for providing the excellent platform
- **Open source community** for PDF.js and other libraries
- **Students and educators** for feedback and suggestions
- **Browser extension developers** for documentation and examples

## 📞 Support & Contact

- **GitHub Issues**: Report bugs and request features
- **Documentation**: Comprehensive guides and tutorials
- **Community**: Join discussions and share experiences
- **Email**: Direct support for urgent issues

---

**🎯 Built with ❤️ for students everywhere**

*Save time, reduce stress, and focus on learning - not on clicking through interfaces!*
