#!/usr/bin/env python3
"""
OCR Server Startup Script
This script checks dependencies and starts the OCR server
"""

import subprocess
import sys
import os

def check_python_dependencies():
    """Check if required Python packages are installed"""
    required_packages = [
        'flask', 'flask_cors', 'pdfplumber', 
        'pytesseract', 'PIL', 'pdf2image'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            if package == 'PIL':
                import PIL
            elif package == 'flask_cors':
                import flask_cors
            else:
                __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print("❌ Missing Python packages:")
        for package in missing_packages:
            print(f"   - {package}")
        print("\n💡 Install them with:")
        print("   pip install -r requirements.txt")
        return False
    
    print("✅ All Python packages are installed")
    return True

def check_system_dependencies():
    """Check if system dependencies (Tesseract, Poppler) are available"""
    print("\n🔍 Checking system dependencies...")
    
    # Check Tesseract
    try:
        result = subprocess.run(['tesseract', '--version'], 
                              capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ Tesseract OCR is available")
            tesseract_ok = True
        else:
            print("❌ Tesseract OCR is not working properly")
            tesseract_ok = False
    except FileNotFoundError:
        print("❌ Tesseract OCR not found")
        print("   Install with: brew install tesseract (macOS) or download from GitHub")
        tesseract_ok = False
    
    # Check Poppler
    try:
        result = subprocess.run(['pdftoppm', '-h'], 
                              capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ Poppler (pdftoppm) is available")
            poppler_ok = True
        else:
            print("❌ Poppler is not working properly")
            poppler_ok = False
    except FileNotFoundError:
        print("❌ Poppler not found")
        print("   Install with: brew install poppler (macOS) or download for Windows/Linux")
        poppler_ok = False
    
    return tesseract_ok and poppler_ok

def start_server():
    """Start the OCR server"""
    print("\n🚀 Starting OCR server...")
    
    try:
        # Start the server
        subprocess.run([sys.executable, 'ocr_server.py'])
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"\n❌ Failed to start server: {e}")

def main():
    """Main startup function"""
    print("🔍 OCR Server Startup")
    print("=" * 40)
    
    # Check Python dependencies
    print("\n1️⃣ Checking Python dependencies...")
    if not check_python_dependencies():
        sys.exit(1)
    
    # Check system dependencies
    print("\n2️⃣ Checking system dependencies...")
    if not check_system_dependencies():
        print("\n⚠️  Some system dependencies are missing.")
        print("   The server may not work properly.")
        print("   Continue anyway? (y/N): ", end="")
        
        response = input().strip().lower()
        if response not in ['y', 'yes']:
            print("👋 Setup cancelled. Please install missing dependencies first.")
            sys.exit(1)
    
    # Start the server
    print("\n3️⃣ Starting OCR server...")
    start_server()

if __name__ == '__main__':
    main()
