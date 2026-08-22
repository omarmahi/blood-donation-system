# 🩸 Online Blood Donation Request System (Node.js + Express + MongoDB)

A simple blood donation request system where donors can register, patients can request blood, and an admin approves requests before they go public.

## ✨ Features
- Donor registration (name, blood group, location, phone, email)
- Search/filter donors by blood group + location
- Anyone can post a blood request (saved as "pending")
- Admin login → approve / reject / delete requests
- Admin can manage donors (toggle available/unavailable, delete)
- Approved requests appear on a public page with filtering

## 🛠️ Tech Stack
- **Node.js** + **Express** (server & routing)
- **MongoDB** + **Mongoose** (database & ODM)
- **EJS** (server-rendered views)
- **express-session** (admin login sessions)
- **bcryptjs** (password hashing)
- **Bootstrap 5** (CDN, for styling)

---

## 🖥️ How to Set Up on Your PC (Step by Step)

### Step 1: Install Node.js
1. Download and install Node.js (LTS version) from https://nodejs.org
2. Verify installation in your terminal:
   ```
   node -v
   npm -v
   ```

### Step 2: Install MongoDB
You have two options:

**Option A — Install MongoDB locally**
1. Download **MongoDB Community Server** from https://www.mongodb.com/try/download/community
2. Install it and make sure the MongoDB service is running (on Windows it usually starts automatically as a service; on Mac/Linux you may need to run `mongod`).
3. By default it runs on `mongodb://127.0.0.1:27017`.

**Option B — Use MongoDB Atlas (free cloud database, no local install)**
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a free cluster, create a database user, and get your connection string (looks like `mongodb+srv://username:password@cluster.mongodb.net/blood_donation_db`).
3. You'll paste this into your `.env` file in Step 4.

### Step 3: Extract & Install Project Dependencies
1. Extract the project zip file anywhere on your PC.
2. Open a terminal inside the project folder (`blood-donation-node`).
3. Run:
   ```
   npm install
   ```
   This installs Express, Mongoose, EJS, and all other required packages.

### Step 4: Configure Environment Variables
1. In the project folder, copy `.env.example` to a new file named `.env`:
   ```
   cp .env.example .env
   ```
   (On Windows, just duplicate the file and rename it to `.env`)
2. Open `.env` and set your MongoDB connection string:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/blood_donation_db
   ```
   (or your Atlas connection string if using Option B above)
3. You can leave the other values as default, or customize `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

### Step 5: Seed the Database (creates default admin account)
Run:
```
npm run seed
```
This creates:
- A default admin account (`admin` / `admin123` unless you changed it in `.env`)
- A few sample donors so the app isn't empty on first run

### Step 6: Start the App
```
npm start
```
You should see:
```
✅ MongoDB connected successfully
🩸 Blood Donation System running at http://localhost:3000
```

Open your browser and go to:
```
http://localhost:3000
```

🎉 Your Blood Donation System is live!

### Step 7: Log in as Admin
```
http://localhost:3000/admin/login
```
- **Username:** `admin`
- **Password:** `admin123`

⚠️ For real-world use, change the admin password by editing `ADMIN_PASSWORD` in `.env` before running `npm run seed` for the first time, or update it directly in the `admins` collection using a new bcrypt hash.

### (Optional) Auto-restart on file changes during development
```
npm run dev
```
This uses `nodemon` to restart the server automatically whenever you edit a file.

---

## 📁 Project Structure
```
blood-donation-node/
├── app.js                  → Main Express app entry point
├── seed.js                 → Creates default admin + sample donors
├── .env.example             → Environment variable template
├── package.json
├── config/
│   └── db.js                → MongoDB connection
├── models/
│   ├── Donor.js              → Donor schema
│   ├── BloodRequest.js       → Blood request schema
│   └── Admin.js               → Admin schema
├── middleware/
│   └── auth.js                → Login guard + flash messages
├── routes/
│   ├── index.js                → Home page route
│   ├── donors.js               → Register + search donors
│   ├── requests.js             → Post request + view approved
│   └── admin.js                → Login, dashboard, manage requests/donors
├── views/                      → EJS templates
│   ├── partials/header.ejs, footer.ejs
│   ├── index.ejs
│   ├── donor_register.ejs
│   ├── search_donors.ejs
│   ├── request_blood.ejs
│   ├── view_requests.ejs
│   └── admin/
│       ├── login.ejs
│       ├── dashboard.ejs
│       ├── manage_requests.ejs
│       └── manage_donors.ejs
└── public/css/style.css
```

## 🔒 Security Notes
- Admin passwords are hashed with bcrypt.
- Mongoose schema validation prevents invalid data (e.g. bad blood group values).
- All user-submitted text is rendered through EJS, which auto-escapes HTML output (prevents XSS).
- This is a learning/small project — before deploying to production, add HTTPS, rate-limiting, and CSRF protection.

## 🚀 Ideas for Future Improvements
- Donor login + profile editing
- SMS/Email notifications when a request is approved
- OTP verification for registration
- Pagination for large donor/request lists
