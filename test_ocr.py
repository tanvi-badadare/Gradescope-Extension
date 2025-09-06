#!/usr/bin/env python3
"""
Simple test script for the OCR server
Run this to test if your OCR server is working correctly
"""

import requests
import json
import sys
import os

def test_server_health():
    """Test if the OCR server is running and healthy"""
    try:
        response = requests.get('http://localhost:5000/health')
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Server is healthy: {result}")
            return True
        else:
            print(f"❌ Server health check failed: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Is it running on localhost:5000?")
        return False
    except Exception as e:
        print(f"❌ Health check error: {e}")
        return False

def test_ocr_endpoint(pdf_path):
    """Test the OCR endpoint with a PDF file"""
    if not os.path.exists(pdf_path):
        print(f"❌ PDF file not found: {pdf_path}")
        return False
    
    try:
        print(f"📄 Testing OCR with: {pdf_path}")
        
        with open(pdf_path, 'rb') as f:
            files = {'file': f}
            response = requests.post('http://localhost:5000/ocr', files=files)
        
        if response.status_code == 200:
            result = response.json()
            print("✅ OCR test successful!")
            print(f"   Filename: {result.get('filename', 'N/A')}")
            print(f"   Pages: {result.get('page_count', 'N/A')}")
            print(f"   Method: {result.get('method', 'N/A')}")
            print(f"   Text length: {len(result.get('text', ''))} characters")
            
            # Show first 200 characters of extracted text
            text = result.get('text', '')
            if text:
                print(f"\n📝 First 200 characters of extracted text:")
                print("-" * 50)
                print(text[:200] + "..." if len(text) > 200 else text)
                print("-" * 50)
            
            return True
        else:
            print(f"❌ OCR test failed: {response.status_code}")
            try:
                error_result = response.json()
                print(f"   Error: {error_result.get('error', 'Unknown error')}")
            except:
                print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ OCR test error: {e}")
        return False

def main():
    """Main test function"""
    print("🔍 OCR Server Test Script")
    print("=" * 40)
    
    # Test 1: Server health
    print("\n1️⃣ Testing server health...")
    if not test_server_health():
        print("\n💡 Make sure to start the OCR server first:")
        print("   python ocr_server.py")
        sys.exit(1)
    
    # Test 2: OCR endpoint (if PDF provided)
    if len(sys.argv) > 1:
        pdf_path = sys.argv[1]
        print(f"\n2️⃣ Testing OCR endpoint with: {pdf_path}")
        test_ocr_endpoint(pdf_path)
    else:
        print("\n2️⃣ Skipping OCR test (no PDF file provided)")
        print("   Usage: python test_ocr.py path/to/your.pdf")
        print("   Or test manually at: http://localhost:5000")
    
    print("\n🎯 Test completed!")
    print("   If everything is working, you're ready to integrate with the Chrome extension!")

if __name__ == '__main__':
    main()
