# Quick Start Guide

## Get Running in 5 Minutes

### 1. Install MongoDB

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Windows:**
Download from: https://www.mongodb.com/try/download/community

**Linux (Ubuntu/Debian):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Environment Variables

The `.env` file is already configured for local development:
```env
MONGODB_URI=mongodb://localhost:27017/leadership-systems
JWT_SECRET=your-secret-key-change-in-production-12345678
PORT=3001
VITE_API_URL=http://localhost:3001
```

**IMPORTANT:** Change `JWT_SECRET` to a secure random string in production!

### 4. Start Backend Server

```bash
npm run server
```

You should see:
```
AI Backend API server running on port 3001
Health check: http://localhost:3001/health
MongoDB connection configured
MongoDB connected successfully
```

### 5. Start Frontend (New Terminal)

```bash
npm run dev
```

Frontend will be available at: http://localhost:5173

### 6. Create Your First User

**Option A: Using curl**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123","name":"Admin"}'
```

**Option B: Using Postman/Insomnia**
- POST to `http://localhost:3001/api/auth/register`
- Body (JSON):
```json
{
  "email": "admin@test.com",
  "password": "password123",
  "name": "Admin User"
}
```

**Option C: Create a simple HTML login page**
Save this as `login.html` and open in browser:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Register</title>
    <style>
        body { font-family: Arial; max-width: 400px; margin: 50px auto; padding: 20px; }
        input { width: 100%; padding: 10px; margin: 10px 0; }
        button { width: 100%; padding: 10px; background: #007bff; color: white; border: none; cursor: pointer; }
    </style>
</head>
<body>
    <h2>Register New User</h2>
    <input type="email" id="email" placeholder="Email">
    <input type="password" id="password" placeholder="Password">
    <input type="text" id="name" placeholder="Name">
    <button onclick="register()">Register</button>
    <div id="result"></div>

    <script>
        async function register() {
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const name = document.getElementById('name').value;

            const response = await fetch('http://localhost:3001/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name })
            });

            const data = await response.json();
            document.getElementById('result').innerHTML =
                '<pre>' + JSON.stringify(data, null, 2) + '</pre>';

            if (data.success) {
                localStorage.setItem('auth_token', data.data.token);
                alert('Success! Token saved. You can now use the app.');
            }
        }
    </script>
</body>
</html>
```

### 7. Configure OpenAI (Optional)

1. Go to http://localhost:5173
2. Navigate to Admin Settings
3. Add your OpenAI API key
4. Select model (e.g., gpt-4)
5. Click Save

### 8. Test the API

```bash
# Health check
curl http://localhost:3001/health

# Get current user (replace TOKEN with your token from register response)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/api/auth/me
```

## MongoDB Atlas (Cloud Option)

If you prefer cloud MongoDB:

1. Sign up at https://www.mongodb.com/cloud/atlas (free tier available)
2. Create a cluster
3. Get connection string
4. Update `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/leadership-systems
```

## Project Structure

```
Backend:  localhost:3001
Frontend: localhost:5173
Database: MongoDB (localhost:27017)
```

## Common Issues

**MongoDB not starting:**
```bash
# Check status
brew services list  # macOS
sudo systemctl status mongod  # Linux

# View logs
tail -f /usr/local/var/log/mongodb/mongo.log  # macOS
```

**Port 3001 in use:**
```bash
# Kill process
lsof -ti:3001 | xargs kill -9

# Or change port in .env
PORT=3002
```

**Frontend can't connect to backend:**
- Check if backend is running on port 3001
- Verify VITE_API_URL in .env
- Check browser console for CORS errors

## You're Ready!

✅ Backend running on port 3001
✅ Frontend running on port 5173
✅ MongoDB connected
✅ User account created

Next: Configure your OpenAI API key in the Admin Settings tab!
