# The Olive Table – Frontend

## Overview

The frontend is the mobile application for The Olive Table. It was developed using React Native, Expo and TypeScript.

It allows customers to register, log in, browse meals, customise food items, manage their cart, place orders and track their orders.

Administrators can access the dashboard to manage menu items and customer orders.

## Requirements

- Node.js
- npm
- Expo Go on a mobile device
- Firebase project

## Installation

Open Git Bash and navigate to the frontend folder:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

## Running the Application

Start the Expo development server:

```bash
npx expo start
```

Scan the QR code using Expo Go to open the application on your phone.

## Firebase Configuration

The Firebase configuration is located in:

```text
frontend/firebase/firebaseConfig.ts
```

The application uses Firebase Authentication and Cloud Firestore.

Email and password authentication is enabled.

## Main Frontend Folders

- `components/` – Reusable application components.
- `context/` – Authentication and cart state management.
- `screens/` – Application screens.
- `services/` – API services.
- `types/` – TypeScript types.
- `assets/` – Images and application assets.
- `firebase/` – Firebase configuration.

## Main Features

- Customer registration and login.
- Profile management.
- Food menu and food details.
- Food customisation.
- Shopping cart.
- Checkout and order placement.
- Order confirmation and history.
- Order status tracking.
- Administrator dashboard and management screens.