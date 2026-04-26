from flask import Flask, request, jsonify
from flask_cors import CORS
from bs4 import BeautifulSoup
import requests
import google.generativeai as genai

# Configure the Google API Key
GOOGLE_API_KEY = ""  
genai.configure(api_key=GOOGLE_API_KEY)

app = Flask(__name__)
CORS(app)

# Function to extract content from <p> tags on a webpage
def extract_paragraph_content(url):
    response = requests.get(url)
    extracted_text = ""
    if response.status_code == 200:
        soup = BeautifulSoup(response.text, 'html.parser')
        content_tags = soup.find_all('p')
        extracted_text = " ".join([tag.get_text(strip=True) for tag in content_tags])
    return extracted_text

# Function to generate a summary using the Gemini model
def generate_summary(content):
    prompt = f"Summarize the following content:\n\n{content}"
    model = genai.GenerativeModel(model_name="gemini-1.5-pro-latest")
    try:
        response = model.generate_content([prompt], request_options={"timeout": 600})
        if response and hasattr(response, 'candidates'):
            return response.candidates[0].content.parts[0].text
        else:
            return "Error generating summary."
    except Exception as e:
        print(f"Error during API call: {e}")
        return "Error generating summary."

# Function to generate a comparison of two pieces of content using the Gemini model
def generate_comparison(content1, content2):
    prompt = f"Compare the following two pieces of content:\n\nContent 1: {content1}\n\nContent 2: {content2}"
    model = genai.GenerativeModel(model_name="gemini-1.5-pro-latest")
    try:
        response = model.generate_content([prompt], request_options={"timeout": 600})
        if response and hasattr(response, 'candidates'):
            return response.candidates[0].content.parts[0].text
        else:
            return "Error generating comparison."
    except Exception as e:
        print(f"Error during API call: {e}")
        return "Error generating comparison."

# Function to query content using the Gemini model
def generate_query_response(content, query):
    prompt = f"Answer the following question based on the content provided:\n\nContent: {content}\n\nQuestion: {query}"
    model = genai.GenerativeModel(model_name="gemini-1.5-pro-latest")
    try:
        response = model.generate_content([prompt], request_options={"timeout": 600})
        if response and hasattr(response, 'candidates'):
            return response.candidates[0].content.parts[0].text
        else:
            return "Error answering the question."
    except Exception as e:
        print(f"Error during API call: {e}")
        return "Error answering the question."

# Route to handle summarization requests
@app.route('/summarize', methods=['POST'])
def summarize():
    data = request.json
    url = data.get("url")
    if not url:
        return jsonify({"error": "URL is required."}), 400

    content = extract_paragraph_content(url)
    if not content:
        return jsonify({"error": "Failed to fetch content from the URL."}), 500

    summary = generate_summary(content)
    return jsonify({"summary": summary})

# Route to compare two contents
@app.route('/compare', methods=['POST'])
def compare():
    data = request.json
    url1 = data.get("url1")
    url2 = data.get("url2")
    if not url1 or not url2:
        return jsonify({"error": "Two URLs are required."}), 400

    content1 = extract_paragraph_content(url1)
    content2 = extract_paragraph_content(url2)

    if not content1 or not content2:
        return jsonify({"error": "Failed to fetch content from one or both URLs."}), 500

    comparison_result = generate_comparison(content1, content2)
    return jsonify({"comparison": comparison_result})

# Route to answer a query based on webpage content
@app.route('/query', methods=['POST'])
def query():
    data = request.json
    url = data.get("url")
    query = data.get("query")
    if not url or not query:
        return jsonify({"error": "URL and query are required."}), 400

    content = extract_paragraph_content(url)
    if not content:
        return jsonify({"error": "Failed to fetch content from the URL."}), 500

    answer = generate_query_response(content, query)
    return jsonify({"answer": answer})

if __name__ == '__main__':
    app.run(port=5000, debug=True)
