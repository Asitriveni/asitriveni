const socket = io();

// DOM Elements
const joinBtn = document.getElementById('joinBtn');
const usernameInp = document.getElementById('username');
const roomInp = document.getElementById('room');
const roomName = document.getElementById('roomName');
const usersList = document.getElementById('usersList');
const messagesDiv = document.getElementById('messages');
const msgInp = document.getElementById('msg');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');
const messageForm = document.getElementById('messageForm');

let joined = false;
let currentRoom = null;
let currentUser = null;
let typingTimeout = null;

function appendMessage({ sender, text, time }) {
  const d = new Date(time);
  const timeStr = d.toLocaleTimeString();
  const div = document.createElement('div');
  div.classList.add('message');
  if (sender === currentUser) div.classList.add('me');
  div.innerHTML = `
    <div class="meta"><strong>${escapeHtml(sender)}</strong> <span>${timeStr}</span></div>
    <div class="text">${escapeHtml(text)}</div>
  `;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

joinBtn.addEventListener('click', () => {
  const username = usernameInp.value.trim();
  const room = roomInp.value.trim() || 'general';
  if (!username) { alert('Enter username'); return; }
  socket.emit('joinRoom', { username, room });
  joined = true;
  currentRoom = room;
  currentUser = username;
  roomName.textContent = room;
  messagesDiv.innerHTML = '';
});

sendBtn.addEventListener('click', () => {
  sendMessage();
});

messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage();
});

msgInp.addEventListener('input', () => {
  if (!joined) return;
  socket.emit('typing', true);
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => socket.emit('typing', false), 1000);
});

function sendMessage() {
  const text = msgInp.value.trim();
  if (!text || !joined) return;
  socket.emit('chatMessage', text);
  msgInp.value = '';
  socket.emit('typing', false);
}

socket.on('message', (payload) => {
  appendMessage(payload);
});

socket.on('roomUsers', (usernames) => {
  usersList.innerHTML = '';
  usernames.forEach(u => {
    const li = document.createElement('li');
    li.textContent = u;
    usersList.appendChild(li);
  });
});

socket.on('typing', ({ username, isTyping }) => {
  if (isTyping) {
    typingIndicator.textContent = `${username} is typing...`;
  } else {
    typingIndicator.textContent = '';
  }
socket.on('connect', () => {
    console.log("✅ Connected to server with ID:", socket.id);
});

});

