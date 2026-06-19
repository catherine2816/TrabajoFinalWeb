/* chat.js — AuraChat Client | 12 features */
'use strict';

// ── Constants ────────────────────────────────────────────────────
const PAGE = 30;
const MAX_MB = 5 * 1024 * 1024;
const ROOMS = {
  ventas: { name: 'Ventas', icon: '💼', desc: 'Cotizar una página web' },
  soporte: { name: 'Soporte Técnico', icon: '🛠️', desc: 'Ayuda con tu sitio web' },
  consultoria: { name: 'Consultoría Web', icon: '💡', desc: 'Asesoría profesional' },
  diseno: { name: 'Diseño', icon: '🎨', desc: 'Diseño personalizado' },
};
const EMOJI_DATA = {
  '😀 Caras': ['😀', '😃', '😄', '😁', '😅', '🤣', '😂', '🙂', '🥹', '😊', '😇', '🥰', '😍', '😘', '😙', '😚', '🤩', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🫡', '🤔', '🤭', '🤫', '😐', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '😴', '😷', '🤒', '🤕', '🥵', '🥶', '😵', '🤯', '🥳', '😎', '🥸', '🧐', '😕', '😟', '🙁', '☹️', '😮', '😲', '😳', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😡', '🤬', '😈', '💀', '🤡', '👻', '👽'],
  '👍 Gestos': ['👋', '🤚', '🖐', '✋', '🖖', '🤌', '🤏', '✌', '🤞', '🫰', '🤟', '🤘', '🤙', '👈', '👉', '👆', '👇', '☝', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '🫶', '🤲', '🙏', '✍', '💅', '🫁', '💪', '🦾', '👀', '👄', '💋'],
  '❤️ Amor': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '😻', '💑', '💏', '👫', '👬', '👭'],
  '🎮 Gaming': ['🎮', '🕹️', '👾', '🎯', '🎲', '🃏', '🎴', '🀄', '🧩', '🪀', '🎳', '🏆', '🥇', '🥈', '🥉', '🎖️', '🏅', '⚔️', '🗡️', '🛡️', '🔮', '🪄', '🎭', '🎪', '🎠', '🎡', '🎢', '🎰'],
  '💻 Tech': ['💻', '🖥️', '⌨️', '🖱️', '💾', '💿', '📱', '☎️', '📡', '🔋', '🔌', '💡', '🔧', '🔨', '⚙️', '🪛', '🔩', '🧲', '🔬', '🔭', '📡', '🛸', '🤖', '👨‍💻', '👩‍💻', '📊', '📈', '📉', '🗂️', '📁'],
  '🌟 Varios': ['⭐', '🌟', '💫', '✨', '🔥', '💯', '🎉', '🎊', '🎈', '🎁', '🏳️', '🌈', '☀️', '🌤️', '🌧️', '❄️', '🌊', '💧', '🌺', '🌸', '🍕', '🍔', '☕', '🧋', '🍩', '🚀', '✈️', '🌍', '👑', '💎'],
};

// ── State ────────────────────────────────────────────────────────
const S = {
  socket: null, username: '', room: '',
  typingTimer: null, isTyping: false,
  typingUsers: new Set(),
  notifEnabled: false, soundEnabled: false,
  emojiOpen: false, emojiCat: 0,
  searchMode: false,
  histPage: 0,       // page loaded (for infinite scroll)
  allHistory: [],    // full history array for current room (from localStorage)
};

// ── DOM ──────────────────────────────────────────────────────────
const g = id => document.getElementById(id);
const EL = {
  loginOverlay: g('login-overlay'), loginError: g('login-error'),
  usernameInput: g('username-input'), roomSelect: g('room-select'),
  notifCheck: g('notif-check'), joinBtn: g('join-btn'),
  chatApp: g('chat-app'),
  roomTabs: g('room-tabs'),
  onlineCount: g('online-count'),
  sidebar: g('sidebar'), usersList: g('users-list'), sidebarCount: g('sidebar-count'),
  roomInfoIcon: g('room-info-icon'), roomInfoName: g('room-info-name'), roomInfoDesc: g('room-info-desc'),
  searchToggle: g('search-toggle-btn'), searchBar: g('search-bar'),
  searchInput: g('search-input'), searchCount: g('search-count'), searchClose: g('search-close-btn'),
  loadMoreArea: g('load-more-area'), loadMoreBtn: g('load-more-btn'),
  messagesBox: g('messages-container'),
  typingEl: g('typing-indicator'),
  emojiPicker: g('emoji-picker'), emojiToggle: g('emoji-toggle-btn'),
  emojiCats: g('emoji-cats'), emojiGrid: g('emoji-grid'), emojiSearchInput: g('emoji-search-input'),
  fileInput: g('file-input'),
  msgInput: g('message-input'),
  sendBtn: g('send-btn'),
  leaveBtn: g('btn-leave'),
  toastContainer: g('toast-container'),
};

// ── LOGIN ────────────────────────────────────────────────────────
EL.joinBtn.addEventListener('click', doJoin);
EL.usernameInput.addEventListener('keydown', e => { if (e.key === 'Enter') doJoin(); });

function doJoin() {
  const name = EL.usernameInput.value.trim();
  if (!name || name.length < 2) return showLoginErr('Por favor ingresa tu nombre (mínimo 2 caracteres).');
  if (name.length > 24) return showLoginErr('Máximo 24 caracteres.');
  S.username = name;
  S.room = EL.roomSelect.value;
  S.notifEnabled = EL.notifCheck.checked;
  S.soundEnabled = EL.notifCheck.checked;
  showLoginErr('');
  initSocket();
}
function showLoginErr(msg) {
  EL.loginError.textContent = msg;
  EL.loginError.style.display = msg ? 'block' : 'none';
}

// ── SOCKET.IO ────────────────────────────────────────────────────
function initSocket() {
  S.socket = io({ transports: ['websocket', 'polling'] });
  const sock = S.socket;

  sock.on('connect', () => {
    sock.emit('join_room', { username: S.username, room: S.room });
  });

  sock.on('joined_room', ({ room, username, users }) => {
    EL.loginOverlay.classList.add('hidden');
    EL.chatApp.classList.add('visible');
    showToast(`¡Bienvenid@ ${username}! Un agente te atenderá pronto.`, 'success');
    setActiveRoom(room);
    updateUsers(users);
    if (S.notifEnabled) requestNotifPermission();
    setTimeout(() => EL.msgInput.focus(), 300);
  });

  sock.on('room_history', ({ room, history }) => {
    // server history fills gaps; localStorage is primary
    history.forEach(m => saveToStorage(room, m));
  });

  sock.on('receive_message', msg => handleIncoming(msg));
  sock.on('system_message', ({ text }) => appendSys(text));
  sock.on('user_list_update', ({ users }) => updateUsers(users));
  sock.on('user_typing', ({ username }) => showTyping(username));
  sock.on('user_stop_typing', () => clearTypingUser());

  sock.on('connect_error', () => showLoginErr('No se pudo conectar. Reintentando…'));
  sock.on('disconnect', () => { appendSys('Conexión perdida. Recargando…'); setTimeout(() => location.reload(), 2500); });
}

// ── ROOMS ────────────────────────────────────────────────────────
EL.roomTabs.addEventListener('click', e => {
  const tab = e.target.closest('.room-tab');
  if (!tab || tab.dataset.room === S.room) return;
  switchRoom(tab.dataset.room);
});

function switchRoom(newRoom) {
  S.room = newRoom;
  S.socket.emit('join_room', { username: S.username, room: newRoom });
  setActiveRoom(newRoom);
  clearMessages();
  loadRoomFromStorage(newRoom);
}

function setActiveRoom(room) {
  S.room = room;
  document.querySelectorAll('.room-tab').forEach(t => t.classList.toggle('active', t.dataset.room === room));
  const cfg = ROOMS[room] || ROOMS.general;
  EL.roomInfoIcon.textContent = cfg.icon;
  EL.roomInfoName.textContent = cfg.name;
  EL.roomInfoDesc.textContent = cfg.desc;
  document.title = `FYS-Chat – ${cfg.icon} ${cfg.name}`;
}

// ── MESSAGES ─────────────────────────────────────────────────────
function handleIncoming(msg) {
  const isOwn = msg.username === S.username;
  saveToStorage(S.room, msg);
  appendMsg(msg, isOwn);
  if (!isOwn) {
    notifyUser(msg.username, msg.type === 'text' ? msg.message : `📎 ${msg.fileName}`);
    playBeep();
  }
}

function appendMsg(msg, isOwn, prepend = false) {
  removeEmpty();
  const bubble = document.createElement('div');
  bubble.className = `msg-bubble ${isOwn ? 'own' : 'other'}`;
  bubble.dataset.id = msg.id;
  const init = msg.username.charAt(0).toUpperCase();
  const time = fmtTime(msg.timestamp);

  let content = '';
  if (msg.type === 'file') {
    content = buildFileCard(msg);
  } else {
    content = `<div class="b-text">${escHtml(msg.message)}</div>`;
  }

  bubble.innerHTML = `
    <div class="b-avatar">${init}</div>
    <div class="b-body">
      <div class="b-meta"><span class="b-name">${escHtml(msg.username)}</span><span class="b-time">${time}</span></div>
      ${content}
    </div>`;

  if (prepend) EL.messagesBox.prepend(bubble);
  else { EL.messagesBox.appendChild(bubble); scrollBottom(); }
}

function buildFileCard(msg) {
  const isImg = msg.fileType && msg.fileType.startsWith('image/');
  const size = fmtSize(msg.fileSize);
  if (isImg) {
    return `<div class="file-card">
      <img class="file-img" src="${msg.fileData}" alt="${escHtml(msg.fileName)}" onclick="window.open(this.src)"/>
      <div class="file-size">${escHtml(msg.fileName)} · ${size}</div>
    </div>`;
  }
  return `<div class="file-card">
    <div class="file-meta">
      <div class="file-icon">📄</div>
      <div class="file-info">
        <div class="file-name">${escHtml(msg.fileName)}</div>
        <div class="file-size">${size}</div>
      </div>
    </div>
    <a class="file-dl" href="${msg.fileData}" download="${escHtml(msg.fileName)}">⬇ Descargar</a>
  </div>`;
}

function appendSys(text) {
  removeEmpty();
  const d = document.createElement('div');
  d.className = 'msg-sys';
  d.textContent = text;
  EL.messagesBox.appendChild(d);
  scrollBottom();
}

function clearMessages() {
  EL.messagesBox.innerHTML = '<div class="empty-state"><div class="ei">💬</div><p>Sé el primero en escribir…</p></div>';
}

function removeEmpty() {
  const e = EL.messagesBox.querySelector('.empty-state');
  if (e) e.remove();
}

// ── SEND ─────────────────────────────────────────────────────────
EL.sendBtn.addEventListener('click', sendMsg);
EL.msgInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
});
EL.msgInput.addEventListener('input', () => {
  EL.msgInput.style.height = 'auto';
  EL.msgInput.style.height = Math.min(EL.msgInput.scrollHeight, 110) + 'px';
  handleTyping();
});
EL.leaveBtn.addEventListener('click', () => { S.socket?.disconnect(); location.reload(); });

function sendMsg() {
  const text = EL.msgInput.value.trim();
  if (!text || !S.socket) return;
  S.socket.emit('send_message', { room: S.room, message: text });
  EL.msgInput.value = '';
  EL.msgInput.style.height = 'auto';
  stopTyping();
}

// ── TYPING ───────────────────────────────────────────────────────
function handleTyping() {
  if (!S.socket) return;
  if (!S.isTyping) { S.isTyping = true; S.socket.emit('typing', { room: S.room }); }
  clearTimeout(S.typingTimer);
  S.typingTimer = setTimeout(stopTyping, 2500);
}
function stopTyping() {
  if (S.isTyping && S.socket) { S.isTyping = false; S.socket.emit('stop_typing', { room: S.room }); }
  clearTimeout(S.typingTimer);
}

const typingMap = new Map(); // username → clearTimeout id
function showTyping(username) {
  S.typingUsers.add(username);
  renderTyping();
  clearTimeout(typingMap.get(username));
  typingMap.set(username, setTimeout(() => { S.typingUsers.delete(username); renderTyping(); }, 3000));
}
function clearTypingUser() { S.typingUsers.clear(); renderTyping(); }
function renderTyping() {
  if (!S.typingUsers.size) { EL.typingEl.innerHTML = ''; return; }
  const names = [...S.typingUsers].map(escHtml).join(', ');
  EL.typingEl.innerHTML = `${names} está${S.typingUsers.size > 1 ? 'n' : ''} escribiendo<span class="typing-dots"><span></span><span></span><span></span></span>`;
}

// ── USERS ────────────────────────────────────────────────────────
function updateUsers(users) {
  EL.onlineCount.textContent = users.length;
  EL.sidebarCount.textContent = users.length;
  EL.usersList.innerHTML = users.map(u => {
    const isYou = u === S.username;
    return `<li class="user-item">
      <div class="u-avatar">${u.charAt(0).toUpperCase()}</div>
      <span class="u-name${isYou ? ' is-you' : ''}">${escHtml(u)}</span>
      ${isYou ? '<span class="u-you">tú</span>' : ''}
    </li>`;
  }).join('');
}

// ── FILE SHARE ───────────────────────────────────────────────────
EL.fileInput.addEventListener('change', () => {
  const file = EL.fileInput.files[0];
  if (!file) return;
  if (file.size > MAX_MB) { showToast('Archivo demasiado grande (máx. 5 MB)', 'error'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    S.socket.emit('file_share', {
      room: S.room, fileData: e.target.result,
      fileName: file.name, fileType: file.type, fileSize: file.size,
    });
    showToast(`📎 ${file.name} enviado`, 'success');
  };
  reader.readAsDataURL(file);
  EL.fileInput.value = '';
});

// ── EMOJI PICKER ─────────────────────────────────────────────────
const EMOJI_KEYS = Object.keys(EMOJI_DATA);

function buildEmojiPicker() {
  // Category buttons
  EL.emojiCats.innerHTML = EMOJI_KEYS.map((k, i) =>
    `<button class="emoji-cat-btn${i === 0 ? ' active' : ''}" data-cat="${i}">${k.split(' ')[0]}</button>`
  ).join('');
  EL.emojiCats.addEventListener('click', e => {
    const btn = e.target.closest('.emoji-cat-btn');
    if (!btn) return;
    S.emojiCat = +btn.dataset.cat;
    document.querySelectorAll('.emoji-cat-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderEmojiGrid(EMOJI_DATA[EMOJI_KEYS[S.emojiCat]]);
  });
  renderEmojiGrid(EMOJI_DATA[EMOJI_KEYS[0]]);

  // Emoji search
  EL.emojiSearchInput.addEventListener('input', () => {
    const q = EL.emojiSearchInput.value.trim().toLowerCase();
    if (!q) { renderEmojiGrid(EMOJI_DATA[EMOJI_KEYS[S.emojiCat]]); return; }
    const all = Object.values(EMOJI_DATA).flat();
    renderEmojiGrid(all); // simple: show all, user filters visually
  });

  // Click on emoji
  EL.emojiGrid.addEventListener('click', e => {
    const btn = e.target.closest('.emoji-btn');
    if (!btn) return;
    const pos = EL.msgInput.selectionStart;
    const val = EL.msgInput.value;
    EL.msgInput.value = val.slice(0, pos) + btn.dataset.emoji + val.slice(pos);
    EL.msgInput.focus();
    EL.msgInput.setSelectionRange(pos + btn.dataset.emoji.length, pos + btn.dataset.emoji.length);
  });
}

function renderEmojiGrid(emojis) {
  EL.emojiGrid.innerHTML = emojis.map(e =>
    `<button class="emoji-btn" data-emoji="${e}" title="${e}">${e}</button>`
  ).join('');
}

EL.emojiToggle.addEventListener('click', e => {
  e.stopPropagation();
  S.emojiOpen = !S.emojiOpen;
  EL.emojiPicker.classList.toggle('hidden', !S.emojiOpen);
});
document.addEventListener('click', e => {
  if (!EL.emojiPicker.contains(e.target) && e.target !== EL.emojiToggle) {
    S.emojiOpen = false; EL.emojiPicker.classList.add('hidden');
  }
});

// ── NOTIFICATIONS (API Notification) ────────────────────────────
function requestNotifPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}
function notifyUser(username, body) {
  if (document.hasFocus()) return;
  if (S.notifEnabled && 'Notification' in window && Notification.permission === 'granted') {
    new Notification(`💬 ${username}`, { body, icon: '/favicon.ico' });
  }
}

// ── SOUND (AudioContext beep) ────────────────────────────────────
function playBeep() {
  if (!S.soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sine'; osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.28);
  } catch (_) { }
}

// ── HISTORY (localStorage) ───────────────────────────────────────
function storageKey(room) { return `aura_chat_${room}`; }

function saveToStorage(room, msg) {
  try {
    const key = storageKey(room);
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    if (!data.find(m => m.id === msg.id)) {
      data.push(msg);
      if (data.length > 500) data.splice(0, data.length - 500);
      localStorage.setItem(key, JSON.stringify(data));
    }
    // refresh allHistory if current room
    if (room === S.room) S.allHistory = data;
  } catch (_) { }
}

function loadRoomFromStorage(room) {
  try {
    S.allHistory = JSON.parse(localStorage.getItem(storageKey(room)) || '[]');
    S.histPage = 0;
    renderHistoryPage(false);
  } catch (_) { }
}

function renderHistoryPage(prepend) {
  const all = S.searchMode ? S.filteredHistory : S.allHistory;
  const total = all.length;
  const start = Math.max(0, total - PAGE * (S.histPage + 1));
  const end = total - PAGE * S.histPage;
  const slice = all.slice(start, end);

  if (!prepend) clearMessages();
  slice.forEach(m => appendMsg(m, m.username === S.username, prepend));

  // Show "load more" if older messages exist
  EL.loadMoreArea.classList.toggle('hidden', start === 0);
}

// ── SEARCH ───────────────────────────────────────────────────────
EL.searchToggle.addEventListener('click', () => {
  S.searchMode = false;
  EL.searchBar.classList.toggle('hidden');
  if (!EL.searchBar.classList.contains('hidden')) EL.searchInput.focus();
  else { EL.searchCount.textContent = ''; loadRoomFromStorage(S.room); }
});
EL.searchClose.addEventListener('click', () => {
  EL.searchBar.classList.add('hidden');
  EL.searchInput.value = '';
  EL.searchCount.textContent = '';
  S.searchMode = false;
  loadRoomFromStorage(S.room);
});
EL.searchInput.addEventListener('input', () => {
  const q = EL.searchInput.value.trim().toLowerCase();
  if (!q) { S.searchMode = false; EL.searchCount.textContent = ''; loadRoomFromStorage(S.room); return; }
  S.filteredHistory = S.allHistory.filter(m =>
    m.type === 'text' && m.message.toLowerCase().includes(q)
  );
  S.searchMode = true;
  S.histPage = 0;
  EL.searchCount.textContent = `${S.filteredHistory.length} resultado${S.filteredHistory.length !== 1 ? 's' : ''}`;
  renderHistoryPage(false);
  // Highlight matches
  EL.messagesBox.querySelectorAll('.b-text').forEach(el => {
    el.innerHTML = el.innerHTML.replace(
      new RegExp(`(${escRegex(q)})`, 'gi'),
      '<mark>$1</mark>'
    );
  });
});

// ── INFINITE SCROLL (load more on button) ───────────────────────
EL.loadMoreBtn.addEventListener('click', () => {
  S.histPage++;
  const prevH = EL.messagesBox.scrollHeight;
  renderHistoryPage(true);
  // maintain scroll position
  requestAnimationFrame(() => {
    EL.messagesBox.scrollTop = EL.messagesBox.scrollHeight - prevH;
  });
});

// Also trigger on scroll to top
EL.messagesBox.addEventListener('scroll', () => {
  if (EL.messagesBox.scrollTop < 40 && !EL.loadMoreArea.classList.contains('hidden')) {
    EL.loadMoreBtn.click();
  }
});

// ── TOAST NOTIFICATIONS ──────────────────────────────────────────
function showToast(msg, type = 'info') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  EL.toastContainer.appendChild(t);
  setTimeout(() => { t.classList.add('leaving'); setTimeout(() => t.remove(), 300); }, 3500);
}

// ── UTILS ────────────────────────────────────────────────────────
function scrollBottom() { EL.messagesBox.scrollTop = EL.messagesBox.scrollHeight; }
function fmtTime(iso) {
  try { return new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); }
  catch { return ''; }
}
function fmtSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}
function escHtml(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// ── INIT ─────────────────────────────────────────────────────────
buildEmojiPicker();
