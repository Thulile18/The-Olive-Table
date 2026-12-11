# The Olive Table – Backend

## Overview

The backend is built using Node.js, Express and TypeScript. It connects to Firebase using the Firebase Admin SDK.

It provides API endpoints for accessing restaurant menu information.

## Requirements

- Node.js
- npm
- Firebase project
- Firebase Admin service account credentials

## Installation

Open Git Bash and navigate to the backend folder:

```bash
cd backend
```

Install the dependencies:

```bash
npm install
```

## Firebase Admin Configuration

The backend uses Firebase Admin SDK to connect to Cloud Firestore.

Place your Firebase service account JSON file inside the backend folder and name it:

```text
serviceAccountKey.json
```

Keep this file private. Do not upload it to GitHub.

## Running the Backend

Start the development server:

```bash
npm run dev
```

The backend uses port `5000` by default.

## Building the Backend

Compile the TypeScript files:

```bash
npm run build
```

## Starting the Compiled Backend

After building, run:

```bash
npm start
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks whether the backend is running. |
| GET | `/api/menu` | Retrieves menu items from Firestore. |

## Technologies Used

- Node.js
- Express
- TypeScript
- Firebase Admin SDK
- Cloud Firestore