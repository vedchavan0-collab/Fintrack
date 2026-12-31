
# FinTrack – Personal Finance Tracker

FinTrack is a full-stack personal finance management application designed to help users manage their money, track income and expenses, and understand their spending habits through a simple and interactive dashboard.

## Features

- Secure user registration and login using JWT authentication.
- Dashboard with financial summaries.
- Add, edit, delete and manage transactions.
- Categorize income and expenses.
- Search and filter transaction history.
- Visual financial analytics and charts.
- Budget management.
- Manage cards and accounts.
- User profile management.
- Change password.
- Light and dark mode.
- Responsive user interface.

## Tech Stack

### Frontend
- React.js
- Tailwind CSS
- Vite
- JavaScript

### Backend
- Java 21
- Spring Boot
- Spring Security
- JWT Authentication
- Maven

### Database
- MongoDB Atlas

## Project Structure

```text
FinTrack/
├── backend/
│   └── src/
├── frontend/
│   ├── public/
│   └── src/
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Java JDK 21
- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/vedchavan0-collab/Fintrack.git
cd Fintrack
```

### 2. Start the backend

Configure the required environment variables:

- MONGODB_URI
- JWT_SECRET
- FINTRACK_MAIL_USERNAME
- FINTRACK_MAIL_PASSWORD

Then run:

```bash
cd backend
.\mvnw.cmd spring-boot:run
```

Backend runs on:

`http://localhost:8081`

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

`http://localhost:5173`

## Security

- Sensitive credentials are stored using environment variables.
- Secret configuration files are excluded through `.gitignore`.
- Authentication is handled using JWT.

## Future Improvements

- CSV and PDF report export.
- Recurring transactions.
- Monthly financial reports.
- Additional financial insights.

## Author

**Vedant Chavan**

Computer Engineering Student | Aspiring Software Developer

## Screenshots

### Dashboard
![Dashboard Light](screenshots/dashboard-light.png.png)

![Dashboard Dark](screenshots/dashboard-dark.png.png)

### Transactions
![Transactions Light](screenshots/transactions-light.png.png)

![Transactions Dark](screenshots/transactions-dark.png.png)

### Analytics
![Analytics Light](screenshots/analytics-light.png.png)

![Analytics Dark](screenshots/analytics-dark.png.png)

### Login
![Login](screenshots/login.png.png)

## Repository

[GitHub – FinTrack](https://github.com/vedchavan0-collab/Fintrack)
