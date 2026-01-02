
const socket = io("http://10.39.80.140:5003", {
    transports: ['websocket', 'polling']
});

// HTML elements
const joinScreen = document.querySelector('.join-screen');
const chatScreen = document.querySelector('.chat');
const joinBtn = document.getElementById('join-user');
const exitBtn = document.getElementById('exit-chat');
const studentIdInput = document.getElementById('student_id');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-button');
const messagesContainer = document.querySelector('.messages');
const errorDiv = document.getElementById('error');

let username = "";
let studentId = "";

// Connection status monitoring
socket.on('connect', () => {
    console.log(' Connected to server');
   
});

socket.on('disconnect', () => {
    console.log(' Disconnected from server');
   
});

socket.on('connect_error', (error) => {
    console.log(' Connection error:', error);
    
});

// Join chat
joinBtn.addEventListener('click', joinChat);

// Exit chat
exitBtn.addEventListener('click', () => {
    location.reload();
});

// Send message
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

function joinChat() {
    studentId = studentIdInput.value.trim();
    if (!studentId) {
        showStatus("Enter Student ID!", "error");
        return;
    }

    showStatus("Checking student ID...", "info");

    // Check student ID from backend
    fetch('/check-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: studentId })
    })
    .then(res => {
        if (!res.ok) {
            throw new Error('Network response was not ok');
        }
        return res.json();
    })
    .then(data => {
        if (data.valid) {
            username = data.name;
            
            // Switch to chat screen
            joinScreen.classList.remove('active');
            chatScreen.classList.add('active');
            
            // Send student_id + name to server
            socket.emit('new-user', { student_id: studentId, name: username });
            
            showStatus("", "success");
            messageInput.focus(); 
        } else {
            showStatus("Student ID is Wrong", "error");
        }
    })
    .catch(err => {
        console.error('Fetch error:', err);
        showStatus("Server connection failed!", "error");
    });
}
//sending mesg

function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    if (!socket.connected) {
        showStatus("Not connected to server!", "error");
        return;
    }
    
    socket.emit('send-message', message);
    messageInput.value = '';
}
// Receive messages from server
socket.on('chat-message', (data) => {
    console.log('Received message:', data);
    const type = (data.username === username) ? 'my-message' : 'other-message';
    appendMessage(type, data.username, data.message);
});
socket.on('user-joined', (name) => {
    console.log('User joined:', name);
    appendUpdate(`${name} joined the chat`);
});
socket.on('user-left', (name) => {
    console.log('User left:', name);
    appendUpdate(`${name} left the chat`);
});

// Append chat message
function appendMessage(type, senderName, messageText) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', type);
    
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    msgDiv.innerHTML = `
        <div class="name">${senderName}</div>
        <div class="text">${messageText}</div>
        <div class="time">${timestamp}</div>
    `;
    
    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Append notifications
function appendUpdate(text) {
    const updateDiv = document.createElement('div');
    updateDiv.classList.add('update');
    updateDiv.innerText = text;
    messagesContainer.appendChild(updateDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Show status messages
function showStatus(message, type) {
    errorDiv.innerText = message;
    errorDiv.className = 'status';
    
    if (type === 'error') {
        errorDiv.style.color = 'red';
    } else if (type === 'success') {
        errorDiv.style.color = 'green';
    } else if (type === 'info') {
        errorDiv.style.color = 'blue';
    }
}
// Auto-connect when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('Chat application loaded');
    studentIdInput.focus();
});


// emoji js

const emojiBtn = document.getElementById("emoji-btn");
const emojiPicker = document.getElementById("emoji-picker");

const emojis = ["😀", "😂", "😍", "😎", "😭", "😡", "👍", "🙏", "❤️", "🎉","👌","🤷‍♂️","✌️","🙌","🤦‍♂️",
  "👁️","🏃","🚶‍♂️","🧎‍➡️","🫵","🫶","👏","🎆","🎇","🎁"];

emojiBtn.addEventListener("click", () => {
    emojiPicker.style.display = emojiPicker.style.display === "none" ? "block" : "none";
});

emojis.forEach(emoji => {
    let span = document.createElement("span");
    span.textContent = emoji;
    span.style.cursor = "pointer";
    span.style.padding = "5px";
    span.addEventListener("click", () => {
        messageInput.value += emoji;
        emojiPicker.style.display = "none";
    });
    emojiPicker.appendChild(span);
});



// ✅ Update online users count from server
socket.on('update-user-count', (count) => {
  const userCountElement = document.getElementById("user-count");
  userCountElement.textContent = `Online: ${count}`;
});
