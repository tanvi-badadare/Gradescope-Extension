# 🔍 OCR Server Setup Guide

This guide will help you set up and test the OCR server independently before integrating it with your Chrome extension.

## 📋 Prerequisites

### System Dependencies

#### macOS:
```bash
# Install Tesseract OCR
brew install tesseract

# Install Poppler (for PDF to image conversion)
brew install poppler

# Verify installations
tesseract --version
pdftoppm -h
```

#### Windows:
1. **Tesseract**: Download from [UB-Mannheim/tesseract](https://github.com/UB-Mannheim/tesseract/wiki)
2. **Poppler**: Download from [poppler for Windows](http://blog.alivate.com.au/poppler-windows/)
3. Add both to your system PATH

#### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install tesseract-ocr poppler-utils
```

## 🐍 Python Setup

### 1. Install Python Dependencies
```bash
# Navigate to your project directory
cd /path/to/your/GradescopeProject

# Install Python packages
pip install -r requirements.txt
```

### 2. Verify Tesseract Python Binding
```bash
python -c "import pytesseract; print('Tesseract version:', pytesseract.get_tesseract_version())"
```

## 🚀 Running the OCR Server

### 1. Start the Server
```bash
# From your project directory
python ocr_server.py
```

### 2. Verify Server is Running
You should see output like:
```
🚀 Starting OCR Server on port 5000
📱 Test interface available at: http://localhost:5000
🔍 Health check available at: http://localhost:5000/health
📄 OCR endpoint available at: http://localhost:5000/ocr
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:5000
```

## 🧪 Testing the OCR Server

### 1. Web Interface Testing
- Open your browser and go to: `http://localhost:5000`
- You'll see a test interface with a file upload button
- Click "📁 Select PDF File" and choose a PDF to test
- The server will process it and show the extracted text

### 2. API Testing (Optional)
```bash
# Test health endpoint
curl http://localhost:5000/health

# Test OCR endpoint (replace path/to/test.pdf with actual file)
curl -X POST -F "file=@path/to/test.pdf" http://localhost:5000/ocr
```

### 3. Test with Different PDF Types
- **Digital PDFs**: Should extract text directly
- **Scanned PDFs**: Should use OCR to extract text
- **Mixed PDFs**: Should use digital extraction where possible, OCR as fallback

## 🔧 Troubleshooting

### Common Issues:

#### 1. Tesseract Not Found
```bash
# macOS: Make sure it's in PATH
export PATH="/usr/local/bin:$PATH"

# Windows: Check if tesseract.exe is in PATH
where tesseract

# Linux: Install if missing
sudo apt install tesseract-ocr
```

#### 2. Poppler Not Found
```bash
# macOS: Make sure it's in PATH
export PATH="/usr/local/bin:$PATH"

# Windows: Check if pdftoppm.exe is in PATH
where pdftoppm

# Linux: Install if missing
sudo apt install poppler-utils
```

#### 3. Python Import Errors
```bash
# Reinstall packages
pip uninstall -r requirements.txt -y
pip install -r requirements.txt
```

#### 4. Port Already in Use
```bash
# Change port in ocr_server.py
port = int(os.environ.get('PORT', 5001))  # Change to 5001 or another port
```

## 📊 Expected Results

### Successful OCR:
- Text extracted from all pages
- Page count matches your PDF
- Method shows either "digital_extraction" or "ocr"
- Extracted text is readable and searchable

### Failed OCR:
- Error message explaining what went wrong
- Check console for detailed error logs
- Verify system dependencies are installed

## 🔄 Next Steps

Once the OCR server is working correctly:

1. **Test with your actual assignment PDFs**
2. **Verify text extraction quality**
3. **Check processing speed**
4. **Ready for Chrome extension integration**

## 📝 Notes

- The server runs on `localhost:5000` by default
- CORS is enabled for future Chrome extension integration
- Both digital text extraction and OCR are supported
- Results are returned in JSON format for easy integration
- The test interface provides immediate visual feedback

## 🆘 Getting Help

If you encounter issues:
1. Check the console output for error messages
2. Verify all system dependencies are installed
3. Test with a simple, single-page PDF first
4. Check the health endpoint: `http://localhost:5000/health`
