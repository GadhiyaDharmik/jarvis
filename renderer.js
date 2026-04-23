const { ipcRenderer } = require('electron');

const voiceOutput = document.getElementById('voice-output');
const userInput = document.getElementById('user-input');
const chatHistory = document.getElementById('chat-history');
const processingIndicator = document.getElementById('processing-indicator');
const coreContainer = document.querySelector('.core-container');
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();

recognition.continuous = true;
recognition.lang = 'en-US';
recognition.interimResults = false;

recognition.onstart = () => {
    console.log('Voice recognition activated.');
    updateText("Listening...");
};

recognition.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
    processCommand(transcript);
};

function updateText(text, isUser = false) {
    voiceOutput.innerText = text;
    
    // Create chat message element
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isUser ? 'user-message' : 'jarvis-message'}`;
    
    if (isUser) {
        msgDiv.innerText = text;
    } else {
        // Basic Markdown-to-HTML for Code Blocks
        const formattedText = text.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
        msgDiv.innerHTML = formattedText;
    }
    
    chatHistory.appendChild(msgDiv);
    
    // Auto-scroll to bottom
    chatHistory.scrollTop = chatHistory.scrollHeight;

    // Pulse core container on output
    if (!isUser) {
        coreContainer.style.opacity = '1';
        setTimeout(() => coreContainer.style.opacity = '0.3', 1000);
    }
}

function showLoading(show) {
    if (show) {
        processingIndicator.classList.remove('hidden');
    } else {
        processingIndicator.classList.add('hidden');
    }
}

function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 0.9; // Slightly deeper JARVIS tone
    window.speechSynthesis.speak(utterance);
    updateText(text);
}

function processCommand(cmd) {
    console.log(`Command received: ${cmd}`);
    
    // Log user message to chat
    updateText(cmd, true);

    if (cmd.includes('hello') || cmd.includes('wake up')) {
        speak("I am here, Sir. Systems at 100%.");
    } else {
        // Send to main process for either automation or intelligent response
        showLoading(true);
        ipcRenderer.send('execute-command', cmd);
    }
}

// Text Input Listener
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const cmd = userInput.value.trim().toLowerCase();
        if (cmd) {
            processCommand(cmd);
            userInput.value = '';
        }
    }
});

ipcRenderer.on('command-response', (event, response) => {
    showLoading(false);
    speak(response);
});

// Auto-start listening
recognition.start();

// Initial Greeting
setTimeout(() => {
    speak("Systems initialized. JARVIS is online.");
}, 1000);
