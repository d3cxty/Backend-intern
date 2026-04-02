const express = require('express');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const staffRoutes = require('./routes/staff');
const metaRoutes = require('./routes/meta');
const departmentRoutes = require('./routes/departments');
const postRoutes = require('./routes/posts');
const recruitmentRoutes = require('./routes/recruitment');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5174',
    credentials: true,
  })
);

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'super_secret_session_key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 8,
    },
  })
);

app.get('/api/health', (_req, res) => {
  res.json({ message: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/meta', metaRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/recruitment', recruitmentRoutes);

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
