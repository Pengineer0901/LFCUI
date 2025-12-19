# LFC AI Engine

AI-powered leadership competency generation platform with role-based access control, user-friendly testing playground, and comprehensive feedback system.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
cd server && npm install && cd ..
```

### 2. Start MongoDB
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 3. Create Your First Admin User
```bash
cd server
npm run create-admin
```

Follow the prompts to create your admin account:
- Enter admin email
- Enter admin name
- Enter password (min 6 characters)
- Confirm password

### 4. Start the Application

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 5. Login & Configure

1. Open http://localhost:5173
2. Login with your admin credentials
3. Go to **Settings** → Enter OpenAI API Key
4. Go to **User Management** → Create users for your team
5. Go to **AI Playground** → Test AI generation!

---

## 👥 User Roles

### Admin
- Full access to all features
- Create/manage users
- Configure API settings
- Manage API keys

### Tech User
- AI Playground
- Upload training documents
- View generation logs
- Access API documentation
- Configure AI settings

### Normal User
- AI Playground only
- Test AI generation
- Provide feedback

---

## 🎯 Key Features

✅ **No Public Registration** - Admin creates all accounts
✅ **Role-Based Access** - Three roles with appropriate permissions
✅ **AI Playground** - User-friendly testing for everyone
✅ **Feedback System** - Rate accuracy and provide expected responses
✅ **Training Documents** - Upload PDFs, DOCX, TXT to fine-tune AI
✅ **Generation Logs** - Track usage, tokens, and performance
✅ **API Documentation** - Complete integration guide
✅ **Secure** - JWT authentication, bcrypt passwords

---

## 📚 Documentation

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Complete setup instructions
- **[QUICK_START_LFC.md](QUICK_START_LFC.md)** - Quick reference guide
- **[LFC_AI_ENGINE_GUIDE.md](LFC_AI_ENGINE_GUIDE.md)** - Full user guide
- **[FINE_TUNING_GUIDE.md](FINE_TUNING_GUIDE.md)** - Training document format with samples
- **[IMPLEMENTATION_COMPLETE.md](IMPLEMENTATION_COMPLETE.md)** - Technical details

---

## 🏗️ Tech Stack

- **Frontend:** React + TypeScript + Tailwind CSS + Vite
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **AI:** OpenAI GPT-4
- **Auth:** JWT + bcrypt

---

## 🔧 Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/leadership-systems
JWT_SECRET=your-secret-key-change-in-production
PORT=3001
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001
```

---

## 📋 Common Commands

### Setup (One Time)
```bash
# Create admin user
cd server && npm run create-admin

# Start MongoDB
brew services start mongodb-community
```

### Daily Use
```bash
# Start backend (Terminal 1)
npm run server

# Start frontend (Terminal 2)
npm run dev
```

### Build for Production
```bash
npm run build
```

---

## 🆘 Troubleshooting

**MongoDB Connection Error:**
```bash
# Verify MongoDB is running
mongosh --eval "db.runCommand({ ping: 1 })"
```

**Can't Create Admin User:**
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify no existing admin with same email

**Login Issues:**
- Verify credentials are correct
- Check if user account is active
- Review browser console for errors

**AI Generation Fails:**
- Configure OpenAI API key in Settings
- Verify API key has available credits
- Check internet connectivity

---

## 📊 Project Structure

```
/
├── src/                    # Frontend source
│   ├── components/         # React components
│   ├── contexts/          # Global state
│   └── lib/               # Utilities
├── server/                # Backend source
│   ├── routes/           # API endpoints
│   ├── models/           # MongoDB schemas
│   ├── middleware/       # Auth & validation
│   └── create-admin.js   # Admin setup script
├── .env                  # Environment config
└── README.md            # This file
```

---

## 🔒 Security

- JWT tokens with 7-day expiration
- Bcrypt password hashing (10 rounds)
- Role-based access control
- Admin-only user management
- Secure API endpoints
- Audit logging for all AI operations

---

## 🚀 Getting Started Checklist

- [ ] MongoDB installed and running
- [ ] Dependencies installed
- [ ] Admin user created (npm run create-admin)
- [ ] Backend server running
- [ ] Frontend running
- [ ] Logged in as admin
- [ ] OpenAI API key configured
- [ ] Test user created
- [ ] AI Playground tested

---

## 📞 Support

For detailed setup instructions, see **[SETUP_GUIDE.md](SETUP_GUIDE.md)**

For complete user documentation, see **[LFC_AI_ENGINE_GUIDE.md](LFC_AI_ENGINE_GUIDE.md)**

---

## ✨ Features Overview

### AI Playground
- Simple, intuitive interface
- Test competency generation
- Real-time results
- No technical knowledge required

### Feedback System
- Three-level accuracy rating
- Expected response collection
- Comments and suggestions
- Used to improve AI model

### User Management (Admin)
- Create/edit/delete users
- Assign roles
- Activate/deactivate accounts
- No public registration

### Monitoring (Tech Users)
- Generation logs
- Token usage tracking
- Response time metrics
- Feedback statistics

---

**Built for Leadership for Change (LFC)** 🎯

Transform leadership development with AI-powered competency generation!
