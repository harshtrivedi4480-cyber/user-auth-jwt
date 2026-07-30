const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./routes/auth');
const { requireAuth } = require('./middleware/requireAuth');

const app = express();

app.use(cors({
  origin: true,       // reflect request origin (needed so cookies work across dev ports)
  credentials: true    // allow cookies to be sent/received cross-origin
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Auth routes (public) ----------
app.use('/api/auth', authRoutes);

// ---------- Example protected route ----------
// Any route that needs a logged-in user just adds `requireAuth` as middleware.
app.get('/api/protected/dashboard-data', requireAuth, (req, res) => {
  res.json({
    message: `Welcome back, ${req.user.name}! This data is only visible to authenticated users.`,
    secretStats: {
      accountId: req.user.id,
      accessedAt: new Date().toISOString()
    }
  });
});

// health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

module.exports = app;
