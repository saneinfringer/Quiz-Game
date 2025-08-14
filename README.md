# MERN Quiz App

A full-stack quiz application built with the **MERN** stack:
- **MongoDB** – NoSQL database for storing quiz questions and user data.
- **Express.js** – Backend API for managing quizzes and results.
- **React (Vite)** – Fast and modern frontend framework for the quiz interface.
- **Node.js** – Server runtime environment for backend operations.

## 🚀 Features
- Create, read, update, and delete quiz questions.
- Take quizzes with a clean and responsive UI.
- Track scores and store results in MongoDB.
- Fast build and hot reload using **Vite**.
- REST API built with Express.js and Node.js.

## 🛠 Tech Stack
**Frontend:**
- React (Vite)
- JavaScript
- Tailwind CSS

**Backend:**
- Node.js
- Express.js
- MongoDB (Mongoose ODM)

## 📂 Project Structure
client/ # Frontend (React + Vite)
├── server/ # Backend (Node.js + Express.js)
└── README.md


## ⚙️ Installation

1. **Clone the repository**
```bash
git clone https://github.com/saneinfringer/Quiz-Game.git
cd Quiz-Game.git

cd client
npm install

cd ../server
npm install
```
2. **.env inside server/**
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

3. **Run Backend**
```bash
cd server
npm run dev
```

4. **Run Frontend**
```bash
cd ../client
npm run dev
```

## API Endpoints
| Method | Endpoint            | Description              |
|:------:|---------------------|--------------------------|
| POST   | /add-question       | add questions to DB      |
| PUT    | /edit-question/:id  | Edit existing Questions  |
| GET    | /questions          | Get all questions        |
| DELETE | /delete-question/:id| Delete Questions by ID   |
| POST   | /register           | Register to app          |
| POST   | /login              | login to app             |
| GET    | /profile/:id        | User Status              |
