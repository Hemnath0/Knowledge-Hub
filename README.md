# Knowledge Hub - MERN Stack App

This is a simple knowledge management app I built using the MERN stack. It's basically a place where teams can store, organize, and search through their documents. I added some AI features using Google's Gemini API to make it a bit smarter.

## What you need

- Node.js (I used v14+)
- MongoDB Atlas connection string URI
- Gemini API key

## Getting started

### 1. Clone this repo

bash
git clone <your-repo-url>
cd full-stack


### 2. Set up the backend

bash
cd server
npm install


You'll need to create a .env file in the server folder:
env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mern-app
JWT_SECRET=your_jwt_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here


Then start the server:
bash
npm start


### 3. Set up the frontend

Open a new terminal:
bash
cd client
npm install
npm start


### 4. Open the app

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Getting API keys

### Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Put it in your .env file

### JWT Secret
Generate a random string:
bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"


## User roles

### Regular users
- Can create, edit, and delete their own documents
- Can only see their own documents

### Admins
- Can see ALL documents from all users
- Can edit/delete any document
- Admin Email : admin@knowledgehub.com
- Admin Password : admin123