# Saraha App

## About The Project

Saraha is an anonymous messaging application that allows users to receive honest messages from other users while keeping the sender's identity hidden.

The application provides a platform where users can communicate anonymously, express their thoughts freely, and share feedback without immediately revealing their identities.

In addition to anonymous messaging, Saraha introduces an identity request feature that gives message senders control over whether they want to reveal their identities.

When an identity request is accepted, the application allows both users to start a private conversation and communicate directly.

## Main Features

### 1. User Authentication
- Create a new account.
- Login using email and password.
- Secure password hashing.
- JWT-based authentication.
- Retrieve authenticated user information.

### 2. Login Security
- Track consecutive failed login attempts.
- Temporarily block accounts after 5 incorrect password attempts.
- Automatically allow login again after 5 minutes.

### 3. Two-Factor Authentication (2FA)
- Enable two-factor authentication through email verification.
- Receive OTP codes through email.
- Verify OTP before activating 2FA.
- Require OTP verification during login when 2FA is enabled.
- OTP expiration, attempt limits, and resend cooldown.

### 4. Anonymous Messaging
- Send anonymous messages to registered users.
- Receive messages through a personal inbox.
- Keep sender identities hidden from message recipients.

### 5. Identity Requests
- Request the identity of an anonymous message sender.
- Allow message senders to view incoming identity requests.
- Accept or reject identity requests.
- Reveal the sender's identity only after approval.

### 6. Private Conversations
- Automatically create a conversation after an identity request is accepted.
- Link conversations to their original anonymous messages.
- Allow both participants to access their conversations.

### 7. Chat System
- Send messages within private conversations.
- Retrieve conversation messages.
- Restrict conversation access to authorized participants.

## Technologies Used

- **Node.js** — JavaScript runtime.
- **Express.js** — Backend web framework.
- **MongoDB** — Database.
- **Mongoose** — MongoDB object modeling.
- **JWT** — Authentication and authorization.
- **bcrypt** — Password and OTP hashing.
- **Joi** — Data validation.
- **Nodemailer** — Email verification and OTP delivery.
- **dotenv** — Environment configuration.

## Project Structure

The project follows a modular architecture, separating business logic into independent modules.

```text
src/
├── config/
├── DB/
│   └── models/
├── middlewares/
├── modules/
│   ├── auth/
│   ├── message/
│   ├── identityRequest/
│   ├── conversation/
│   └── chatMessage/
├── routes/
└── utils/
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB
- Git

### Installation

1. Clone the repository:

```bash
git clone <YOUR_REPOSITORY_URL>
```

2. Navigate to the project directory:

```bash
cd saraha-app
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file in the project root and configure the required environment variables using `.env.example` as a reference.

5. Start the development server:

```bash
npm run dev
```

The application will run on:

```text
http://localhost:3000
```

## Environment Variables

The application requires the following environment variables:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `EMAIL_HOST`
- `EMAIL_PORT`
- `EMAIL_USER`
- `EMAIL_PASS`

Make sure to configure your own values before running the application.

**Never commit your `.env` file or expose sensitive credentials.**

## Security Considerations

Security is an important part of the application:

- Passwords are hashed before being stored.
- JWT authentication protects private resources.
- Failed login attempts are monitored.
- OTP codes are hashed, expire, and cannot be reused.
- Anonymous sender identities remain private unless a request is accepted.
- Only conversation participants can access private conversations.

## Project Purpose

This project was developed as a backend development assignment to practice building RESTful APIs, designing database relationships, implementing authentication and authorization, handling email verification, and organizing a Node.js application using a modular architecture.

## License

This project was developed for educational purposes.