const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cookieParser = require('cookie-parser');
const path       = require('path');
const config     = require('./src/config/config');
const authRoutes    = require('./src/routes/authRoutes');
const contactRoutes = require('./src/routes/contactRoutes');
const chatSocket    = require('./socket/chatSocket');

const app    = express();
const server = http.createServer(app);   // ← servidor HTTP compartido
const io     = new Server(server, {
  cors: { origin: '*' },                 // permite cualquier origen en desarrollo
});

// ── Core Middleware ──────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api', contactRoutes);

// ── Static Files (CSS, JS, Images) ──────────────────────────────────────────
// express.static also handles GET / → public/index.html automatically
app.use(express.static(path.join(__dirname, 'public')));

// ── 404 Handler ──────────────────────────────────────────────────────────────
// Catches any request that did NOT match an API route or static file.
// Must be registered AFTER all routes and express.static.
app.use((req, res) => {
  // API endpoints that don't exist → respond with JSON 404
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }

  // All other unknown paths → serve the custom 404 page with HTTP 404 status
  const notFoundPage = path.join(__dirname, 'public', '404.html');
  res.status(404).sendFile(notFoundPage, (err) => {
    if (err) {
      res.status(404).send('<h1>404 – Página no encontrada</h1><a href="/">Volver al inicio</a>');
    }
  });
});

// ── Socket.IO – Chat ─────────────────────────────────────────────────────────
chatSocket(io);

// ── Start Server ─────────────────────────────────────────────────────────────
server.listen(config.PORT, () => {
  console.log(`✅ Servidor AuraWeb corriendo en http://localhost:${config.PORT}`);
  console.log(`💬 Chat disponible en  http://localhost:${config.PORT}/chat.html`);
});

