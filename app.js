require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const connectDB = require('./config/db');
const { commonLocals } = require('./middleware/auth');

const app = express();

// ---------- Database ----------
connectDB();

// ---------- View engine ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ---------- Middleware ----------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_secret_change_me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 } // 4 hours
}));

app.use(commonLocals);

// ---------- Routes ----------
app.use('/', require('./routes/index'));
app.use('/donors', require('./routes/donors'));
app.use('/requests', require('./routes/requests'));
app.use('/admin', require('./routes/admin'));

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).send('<h2 style="font-family:sans-serif;text-align:center;margin-top:60px;">404 - Page Not Found</h2><p style="text-align:center;"><a href="/">Go back home</a></p>');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🩸 Blood Donation System running at http://localhost:${PORT}`);
});
