document.addEventListener('DOMContentLoaded', () => {
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const statusIndicator = document.getElementById('status-indicator');
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.getElementById('status-text');
    
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-button');

    // --- File Upload Logic ---

    // Trigger file input on click
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    // Drag and Drop events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, () => {
            uploadArea.classList.remove('dragover');
        }, false);
    });

    uploadArea.addEventListener('drop', (e) => {
        let dt = e.dataTransfer;
        let files = dt.files;
        if (files.length) {
            handleFile(files[0]);
        }
    });

    fileInput.addEventListener('change', function() {
        if (this.files.length) {
            handleFile(this.files[0]);
        }
    });

    async function handleFile(file) {
        const validTypes = ['application/pdf', 'text/plain'];
        if (!validTypes.includes(file.type)) {
            setStatus('error', 'Unsupported file type. Please use PDF or TXT.');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setStatus('indexing', `Indexing ${file.name}...`);

        try {
            const response = await fetch('/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                setStatus('ready', `Indexed ${file.name} successfully!`);
            } else {
                setStatus('error', data.detail || 'Failed to index file.');
            }
        } catch (error) {
            setStatus('error', 'Network error during upload.');
            console.error(error);
        }
    }

    function setStatus(state, message) {
        statusText.textContent = message;
        statusDot.className = 'status-dot'; // reset
        if (state === 'indexing') {
            statusDot.classList.add('indexing');
        } else if (state === 'error') {
            statusDot.classList.add('error');
        }
    }

    // --- Chat Logic ---

    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    sendButton.addEventListener('click', sendMessage);

    async function sendMessage() {
        const query = chatInput.value.trim();
        if (!query) return;

        // Clear input and adjust height
        chatInput.value = '';
        
        // Add user message
        appendMessage('user', query);
        
        // Add loading indicator
        const loadingId = appendLoading();

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ query: query })
            });

            const data = await response.json();
            
            // Remove loading indicator
            document.getElementById(loadingId).remove();

            if (response.ok) {
                appendMessage('system', data.answer);
            } else {
                appendMessage('system', `Error: ${data.detail || 'Failed to get a response.'}`);
            }
        } catch (error) {
            document.getElementById(loadingId).remove();
            appendMessage('system', 'Sorry, I encountered a network error while trying to reach the server.');
            console.error(error);
        }
    }

    function appendMessage(sender, text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        
        if (sender === 'system') {
            avatar.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10H12V2z"></path><path d="M12 2a10 10 0 0 1 10 10h-10V2z"></path></svg>`;
        } else {
            avatar.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
        }
        
        const content = document.createElement('div');
        content.className = 'message-content';
        
        // Simple formatter to handle line breaks
        content.innerHTML = text.replace(/\n/g, '<br>');
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    function appendLoading() {
        const id = 'loading-' + Date.now();
        const messageDiv = document.createElement('div');
        messageDiv.id = id;
        messageDiv.className = 'message system-message';
        
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10H12V2z"></path><path d="M12 2a10 10 0 0 1 10 10h-10V2z"></path></svg>`;
        
        const content = document.createElement('div');
        content.className = 'message-content';
        content.innerHTML = `<div class="typing-indicator"><span></span><span></span><span></span></div>`;
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
        
        return id;
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Auto-resize textarea
    chatInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });
});
