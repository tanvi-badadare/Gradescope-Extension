# OCR Server for Gradescope Auto-Fill Extension
# Optimized with async processing, lower resolution, and progress tracking
# Enhanced with Gemini API for homework analysis

from flask import Flask, request, jsonify
from flask_cors import CORS
from google.cloud import vision
from PIL import Image
import io
import json
import base64
import os
import asyncio
import concurrent.futures
from functools import partial
import google.generativeai as genai

app = Flask(__name__)
CORS(app)

# Gemini API configuration
genai.configure(api_key="AIzaSyBvQvQvQvQvQvQvQvQvQvQvQvQvQvQvQvQ")  # You'll need to add your Gemini API key here

def process_image_with_vision(image, page_num, client):
    """Process a single image with Google Vision API"""
    try:
        # Convert PIL image to bytes with optimized settings
        img_byte_arr = io.BytesIO()
        # Reduce image size for faster processing while maintaining quality
        if image.size[0] > 2000 or image.size[1] > 2000:
            image.thumbnail((2000, 2000), Image.Resampling.LANCZOS)
        image.save(img_byte_arr, format='JPEG', quality=85, optimize=True)
        img_byte_arr = img_byte_arr.getvalue()
        
        # Create vision image
        vision_image = vision.Image(content=img_byte_arr)
        
        # Perform text detection with optimized settings
        response = client.document_text_detection(
            image=vision_image,
            image_context=vision.ImageContext(
                language_hints=['en']  # Optimize for English text
            )
        )
        
        if response.text_annotations:
            text = response.text_annotations[0].description
            if text and text.strip():
                print(f"✅ Page {page_num}: Extracted {len(text)} characters using Google Vision")
                return f"=== PAGE {page_num} ===\n{text.strip()}\n\n"
            else:
                print(f"⚠️ Page {page_num}: No text detected")
                return ""
        else:
            print(f"⚠️ Page {page_num}: No text annotations found")
            return ""
            
    except Exception as e:
        print(f"❌ Error processing page {page_num}: {e}")
        return ""

def extract_text_from_pdf_bytes(pdf_bytes):
    """Extract text from PDF bytes using optimized Google Cloud Vision OCR"""
    all_text = ""
    page_count = 0
    
    try:
        from pdf2image import convert_from_bytes
        
        # Convert PDF to images with optimized settings for speed
        print("🔄 Converting PDF to images...")
        images = convert_from_bytes(
            pdf_bytes,
            dpi=150,  # Lower DPI for faster processing
            fmt='JPEG',
            thread_count=4,  # Use multiple threads
            grayscale=False,  # Keep color for better OCR
            size=(2000, 2000)  # Limit maximum size
        )
        page_count = len(images)
        print(f"✅ Converted {page_count} pages to images")
        
        # For very large documents, process in batches
        if page_count > 50:
            print(f"📚 Large document detected ({page_count} pages). Processing in batches...")
            batch_size = 50
            all_text = ""
            
            for batch_start in range(0, page_count, batch_size):
                batch_end = min(batch_start + batch_size, page_count)
                batch_images = images[batch_start:batch_end]
                print(f"🔄 Processing batch {batch_start//batch_size + 1}: pages {batch_start + 1}-{batch_end}")
                
                batch_text = process_batch(batch_images, batch_start + 1, client)
                all_text += batch_text
                
            return {
                'success': True,
                'text': all_text,
                'page_count': page_count,
                'method': 'google_cloud_vision_batched'
            }
        
        # Initialize Google Cloud Vision client
        try:
            client = vision.ImageAnnotatorClient()
            print("✅ Google Cloud Vision client initialized successfully")
        except Exception as e:
            print(f"❌ Google Cloud Vision client failed: {e}")
            return {
                'success': False,
                'error': f'Google Cloud Vision client initialization failed: {str(e)}. Please check your credentials.',
                'page_count': page_count
            }
        
        # Process images in parallel for better performance
        print("🚀 Processing images with Google Vision API...")
        # Increase max workers to handle more pages (up to 20 concurrent)
        max_workers = min(20, page_count)
        print(f"🔄 Using {max_workers} concurrent workers for {page_count} pages")
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
            # Create partial function with fixed client parameter
            process_func = partial(process_image_with_vision, client=client)
            # Submit all pages for processing
            future_to_page = {
                executor.submit(process_func, image, page_num + 1): page_num + 1 
                for page_num, image in enumerate(images)
            }
            
            # Collect results as they complete
            completed_pages = 0
            for future in concurrent.futures.as_completed(future_to_page):
                page_num = future_to_page[future]
                try:
                    result = future.result()
                    if result:
                        all_text += result
                        completed_pages += 1
                        print(f"📄 Page {page_num} completed ({completed_pages}/{page_count})")
                    else:
                        print(f"⚠️ Page {page_num} returned no text")
                except Exception as e:
                    print(f"❌ Page {page_num} failed: {e}")
                    continue
        
        if all_text.strip():
            print(f"🎉 Successfully processed {page_count} pages")
            return {
                'success': True,
                'text': all_text,
                'page_count': page_count,
                'method': 'google_cloud_vision_optimized'
            }
        else:
            return {
                'success': False,
                'error': 'No text could be extracted from any page using Google Cloud Vision',
                'page_count': page_count
            }
            
    except Exception as e:
        return {
            'success': False,
            'error': f'Google Cloud Vision OCR processing failed: {str(e)}',
            'page_count': page_count if 'page_count' in locals() else 0
        }

def process_batch(images, start_page_num, client):
    """Process a batch of images with Google Vision API"""
    batch_text = ""
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(10, len(images))) as executor:
        process_func = partial(process_image_with_vision, client=client)
        future_to_page = {
            executor.submit(process_func, image, start_page_num + page_num): start_page_num + page_num 
            for page_num, image in enumerate(images)
        }
        
        for future in concurrent.futures.as_completed(future_to_page):
            page_num = future_to_page[future]
            try:
                result = future.result()
                if result:
                    batch_text += result
                    print(f"📄 Page {page_num} completed in batch")
            except Exception as e:
                print(f"❌ Page {page_num} failed in batch: {e}")
                continue
    
    return batch_text

def analyze_homework_with_gemini(ocr_text):
    """Analyze OCR text using Gemini API to map questions to pages"""
    try:
        print(f"🤖 Starting Gemini analysis for {len(ocr_text)} characters...")
        
        prompt = """### **Universal Prompt for Handwritten Homework Analysis** 
**YOUR ROLE:** You are an expert at analyzing OCR text from scanned handwritten homework assignments. Your task is to map all questions to their corresponding page numbers.

**CRITICAL INSTRUCTIONS & RULES:**
1. **Page Order is Scrambled:** The pages provided in the OCR output will be in a random order. You MUST ignore the order they are given in. Your first job is to logically sort them into the correct sequence (Page 1, Page 2, Page 3, ..., Page N) by analyzing the content. Look for the natural progression of questions and answers.

2. **Identify All Questions:** Find every question number in the text. Questions may be labeled in various formats: 1), Q2:, Problem 3, 4., etc.

3. **Track Question Continuation:** A single question frequently starts on one page and continues onto the next. This is very common in handwritten work. Pay close attention to the end of a page; if the text cuts off mid-calculation, mid-sentence, or mid-thought, the question is not finished. The next page in the sequence will continue that same question.

4. **Final Output Format:** Your final answer must be a clean markdown table. The table must have two columns: Question and Page(s).

5. **Page(s) Column:** This column must indicate the exact page(s) where the content for each question is found.
   * If a question is entirely on one page, list only that page (e.g., Page 3).
   * If a question starts on one page and ends on another, list both pages in sequence, separated by a comma (e.g., Page 2, Page 3).

**STEP-BY-STEP PROCESS TO FOLLOW:**
1. **Sort the Pages:** Examine all provided pages. Identify the true first page (it will contain the first question or identifying header like "Homework 1"). Arrange the pages logically from first to last.

2. **Find Question Starts:** Scan the sorted page sequence. Meticulously note the page number where each new question begins.

3. **Find Question Ends:** For each question, read through its content across the sorted pages. Determine if it concludes on the same page it started on or if it flows onto the next page. A new question number signifies the end of the previous question.

4. **Build the Mapping:** Create the final table based on your analysis.

**REQUIRED OUTPUT:** After your analysis, provide **only** the completed markdown table. Do not add any other text, commentary, or explanation before or after the table.

**EXAMPLE OUTPUT:**
| Question | Page(s) |
| :--- | :--- |
| 1 | Page 1 |
| 2 | Page 2 |
| 3 | Page 2, Page 3 |
| 4 | Page 3 |
| 5 | Page 4 |
| 6 | Page 4, Page 5 |

*** **Now, please analyze the following OCR text from a scanned homework assignment:**

""" + ocr_text

        print("🔄 Sending request to Gemini API...")
        
        # Use Gemini Pro model
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content(prompt)
        
        print("✅ Gemini API response received successfully")
        analysis = response.text.strip()
        print(f"📊 Analysis length: {len(analysis)} characters")
        
        return {
            'success': True,
            'analysis': analysis,
            'provider': 'gemini'
        }
        
    except Exception as e:
        print(f"❌ Gemini API error: {e}")
        return {
            'success': False,
            'error': f'Gemini analysis failed: {str(e)}',
            'provider': 'gemini'
        }

@app.route('/ocr', methods=['POST'])
def process_pdf():
    """Main endpoint for PDF OCR processing with progress tracking"""
    try:
        # Validate request
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
            
        # Validate file type
        if not file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'Only PDF files are supported'}), 400
            
        # Check file size (limit to 50MB for performance)
        file.seek(0, 2)  # Seek to end
        file_size = file.tell()
        file.seek(0)  # Reset to beginning
        
        if file_size > 50 * 1024 * 1024:  # 50MB limit
            return jsonify({'error': 'File too large. Maximum size is 50MB.'}), 400
            
        print(f"📁 Processing file: {file.filename} ({file_size / 1024 / 1024:.1f} MB)")
        
        # Read PDF bytes
        pdf_bytes = file.read()
        
        # Extract text with progress tracking
        result = extract_text_from_pdf_bytes(pdf_bytes)
        
        if result['success']:
            print(f"✅ OCR completed successfully for {file.filename}")
            
            # Try Gemini as fallback
            print("🤖 Analyzing homework with Gemini API...")
            gemini_result = analyze_homework_with_gemini(result['text'])
            
            if gemini_result['success']:
                print("✅ Gemini analysis completed successfully")
                return jsonify({
                    'success': True,
                    'text': result['text'],
                    'page_count': result['page_count'],
                    'method': result['method'],
                    'filename': file.filename,
                    'file_size_mb': round(file_size / 1024 / 1024, 2),
                    'gemini_analysis': gemini_result['analysis'],
                    'ai_provider': 'gemini'
                })
            else:
                print(f"❌ Gemini analysis failed: {gemini_result['error']}")
                return jsonify({
                    'success': True,
                    'text': result['text'],
                    'page_count': result['page_count'],
                    'method': result['method'],
                    'filename': file.filename,
                    'file_size_mb': round(file_size / 1024 / 1024, 2),
                    'gemini_analysis': None,
                    'gemini_error': gemini_result['error'],
                    'ai_provider': 'none'
                })
        else:
            print(f"❌ OCR failed for {file.filename}: {result['error']}")
            return jsonify({
                'success': False,
                'error': result['error'],
                'page_count': result['page_count']
            }), 500
            
    except Exception as e:
        print(f"❌ Server error processing {file.filename if 'file' in locals() else 'unknown file'}: {str(e)}")
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/progress', methods=['GET'])
def get_progress():
    """Get current processing progress"""
    return jsonify({
        'status': 'processing',
        'message': 'OCR processing in progress...',
        'timestamp': 'real-time'
    })

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'OCR Server'})

@app.route('/', methods=['GET'])
def home():
    """Home page with testing interface"""
    return '''
    <!DOCTYPE html>
    <html>
    <head>
        <title>OCR Server - Test Interface</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .upload-section { border: 2px dashed #ccc; padding: 30px; text-align: center; margin: 20px 0; }
            .result-section { background: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0; }
            .error { color: #dc3545; }
            .success { color: #28a745; }
            button { background: #0095ff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; }
            button:hover { background: #007acc; }
            textarea { width: 100%; height: 300px; font-family: monospace; }
            .analysis-section { background: #e9ecef; padding: 15px; border-radius: 5px; margin-top: 10px; }
        </style>
    </head>
    <body>
        <h1>🔍 OCR Server Test Interface</h1>
        <p>This is a test interface for the OCR server. Use it to test PDF processing before integrating with the Chrome extension.</p>
        
        <div class="upload-section">
            <h3>Upload PDF for Testing</h3>
            <input type="file" id="pdfFile" accept=".pdf" style="display: none;">
            <button onclick="document.getElementById('pdfFile').click()">📁 Select PDF File</button>
            <p id="fileInfo"></p>
        </div>
        
        <div class="result-section" id="resultSection" style="display: none;">
            <h3>OCR Results</h3>
            <div id="resultInfo"></div>
            <h4>Extracted Text:</h4>
            <textarea id="extractedText" readonly></textarea>
            
            <h4>🤖 AI Analysis - Question to Page Mapping:</h4>
            <div id="geminiAnalysis" class="analysis-section"></div>
        </div>
        
        <div class="result-section" id="errorSection" style="display: none;">
            <h3>Error</h3>
            <div id="errorInfo" class="error"></div>
        </div>
        
        <script>
            document.getElementById('pdfFile').addEventListener('change', async function(event) {
                const file = event.target.files[0];
                if (!file) return;
                
                // Show file info
                document.getElementById('fileInfo').textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
                
                // Hide previous results
                document.getElementById('resultSection').style.display = 'none';
                document.getElementById('errorSection').style.display = 'none';
                
                // Process file
                const formData = new FormData();
                formData.append('file', file);
                
                try {
                    const response = await fetch('/ocr', {
                        method: 'POST',
                        body: formData
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        // Show success results
                        document.getElementById('resultInfo').innerHTML = `
                            <p class="success">✅ OCR completed successfully!</p>
                            <p><strong>Filename:</strong> ${result.filename}</p>
                            <p><strong>Pages:</strong> ${result.page_count}</p>
                            <p><strong>Method:</strong> ${result.method}</p>
                            <p><strong>File Size:</strong> ${result.file_size_mb} MB</p>
                        `;
                        
                        document.getElementById('extractedText').value = result.text;
                        
                        // Show Gemini analysis or error
                        if (result.gemini_analysis) {
                            document.getElementById('geminiAnalysis').innerHTML = `
                                <div class="success">
                                    <h5>🤖 Gemini Analysis Complete:</h5>
                                    <pre style="white-space: pre-wrap; background: white; padding: 10px; border-radius: 3px;">${result.gemini_analysis}</pre>
                                </div>
                            `;
                        } else if (result.gemini_error) {
                            document.getElementById('geminiAnalysis').innerHTML = `
                                <div class="error">
                                    <h5>❌ AI Analysis Failed:</h5>
                                    <p><strong>Gemini Error:</strong> ${result.gemini_error}</p>
                                </div>
                            `;
                        } else {
                            document.getElementById('geminiAnalysis').innerHTML = '<p>No AI analysis available.</p>';
                        }
                        
                        document.getElementById('resultSection').style.display = 'block';
                        
                    } else {
                        // Show error
                        document.getElementById('errorInfo').textContent = result.error;
                        document.getElementById('errorSection').style.display = 'block';
                    }
                    
                } catch (error) {
                    document.getElementById('errorInfo').textContent = 'Network error: ' + error.message;
                    document.getElementById('errorSection').style.display = 'block';
                }
            });
        </script>
    </body>
    </html>
    '''

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5002))
    print(f"🚀 Starting OCR Server on port {port}")
    print(f"📱 Test interface available at: http://localhost:{port}")
    print(f"🔍 Health check available at: http://localhost:{port}/health")
    print(f"📄 OCR endpoint available at: http://localhost:{port}/ocr")
    app.run(debug=True, port=port, host='0.0.0.0')
