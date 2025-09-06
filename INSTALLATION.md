# 🚀 Extension Installation Guide

## Quick Installation Steps

### 1. **Open Chrome Extensions Page**
- Type `chrome://extensions/` in your Chrome address bar
- Or go to Chrome Menu → More Tools → Extensions

### 2. **Enable Developer Mode**
- Toggle the "Developer mode" switch in the top right corner

### 3. **Load the Extension**
- Click "Load unpacked" button
- Select the `GradescopeProject` folder (the folder containing `manifest.json`)
- Click "Select Folder"

### 4. **Verify Installation**
- You should see "Gradescope Auto-Fill Extension" in your extensions list
- The extension icon should appear in your Chrome toolbar

### 5. **Test the Extension**
- Go to any Gradescope page
- Click the extension icon to open the popup
- Check the browser console for any error messages

## 🔧 Troubleshooting

### **Extension Won't Load?**
- Make sure all files are in the same folder
- Check that `manifest.json` exists and is valid JSON
- Ensure `background.js`, `content.js`, and `popup.html` are present

### **Extension Loads But Doesn't Work?**
- Open Chrome DevTools (F12)
- Check the Console tab for error messages
- Look for errors in the Extensions tab

### **Common Issues:**
1. **Missing files** - Ensure all required files are present
2. **JSON syntax errors** - Check manifest.json for proper formatting
3. **Permission errors** - The extension needs permissions to run on Gradescope

## 📁 Required Files
```
GradescopeProject/
├── manifest.json      ← Extension configuration
├── background.js      ← Background service worker
├── content.js         ← Content script for Gradescope pages
├── popup.html         ← Extension popup interface
├── popup.js           ← Popup functionality
├── popup.css          ← Popup styling
├── extension.css      ← Extension styles
└── icons/             ← Extension icons
    ├── icon16.png
    └── icon.svg
```

## 🎯 Next Steps
After successful installation:
1. Visit a Gradescope page
2. Click the extension icon
3. The popup should show current page status
4. Check browser console for initialization messages

If you still have issues, check the browser console for specific error messages!
