# Gemini RAG Web Application

A full-stack Retrieval-Augmented Generation (RAG) web application powered by Google's Gemini Models and LangChain. 

## Features
- **Upload Documents:** Easily ingest PDF and TXT files via drag-and-drop.
- **Vector Search:** Automatically chunks and embeds your documents into a local ChromaDB vector store.
- **Smart Chat:** Query your documents and receive context-aware answers using the `gemini-2.5-flash` model.
- **Premium UI:** Features a sleek dark mode interface with modern typography and animations.

## Tech Stack
- **Backend:** FastAPI (Python)
- **RAG Pipeline:** LangChain, Google Generative AI
- **Vector Store:** ChromaDB
- **Frontend:** Vanilla HTML, CSS, JavaScript

## Prerequisites
- Python 3.9+
- A Google API Key with access to the Gemini API.

## Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   git clone https://github.com/YOUR_USERNAME/rag-web-app.git
   cd rag-web-app
   ```

2. Install the required Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Set your Google API Key as an environment variable (PowerShell example):
   ```powershell
   $env:GOOGLE_API_KEY="your_api_key_here"
   ```

## Usage

1. Start the FastAPI development server:
   ```bash
   python -m uvicorn main:app --reload
   ```

2. Open your web browser and navigate to:
   ```
   http://localhost:8000
   ```

3. **Index a Document**: Drag and drop a PDF or Text file into the upload area on the left. Wait for the status indicator to turn green.
4. **Chat**: Use the chat interface to ask questions about the document you just uploaded!

## License
MIT
