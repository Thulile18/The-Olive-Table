The Olive Table – Restaurant Ordering App
1. Project Image
The Olive Table is a mobile restaurant ordering application. Add a screenshot of the app's Home screen below so that the README shows what the finished application looks like.
<!-- Add your screenshot to the project, for example: assets/project-image.png -->
<!-- Then replace this comment with: ![The Olive Table](assets/project-image.png) -->2. Project Description
The Olive Table is a React Native restaurant application developed with TypeScript and Expo. It allows customers to create an account, browse the restaurant menu, view meal details, customise meals, add items to a cart, and place orders.

The application also includes an administrator area where authorised staff can manage menu items and view and update customer orders.
3. Installation and Setup
Requirements
- Node.js
- npm
- Expo Go on a mobile device, or an Android emulator
- A Firebase project
Clone the project
git clone YOUR_GITHUB_REPOSITORY_LINK
cd restaurant-app
Replace YOUR_GITHUB_REPOSITORY_LINK with the URL of your GitHub repository.
Install the dependencies
npm install
Set up Firebase
1. Open the Firebase Console and create or select the Firebase project for The Olive Table.
2. Enable Email/Password under Authentication.
3. Create a Cloud Firestore database.
4. Register the application in Firebase.
5. Add the Firebase web configuration values to firebase/firebaseConfig.ts.
6. Create the Firestore collections used by the application: users, menu, and orders.
7. Configure Firestore Security Rules before using the application with real customer information.
Do not upload passwords, service-account keys, or other private credentials to a public repository.
Initialise and run the project
From the project folder, start Expo:
npx expo start
Scan the QR code using Expo Go, or run the application in an available emulator.
4. Tech Stack
- React Native – mobile application framework.
- TypeScript – programming language.
- Expo – development and testing environment.
- React Navigation – navigation between application screens.
- Firebase Authentication – customer registration and login.
- Cloud Firestore – storage for customer profiles, menu items, and orders.
- AsyncStorage – persistent authentication state in the React Native environment.
5. Folder Structure
restaurant-app/
├── assets/
│   ├── components/
│   │   └── FoodCard.tsx
│   └── food/
│       ├── creamy-pasta.jpg
│       └── grilled-chicken.jpg
├── context/
│   ├── AuthContext.tsx
│   └── CartContext.tsx
├── firebase/
│   └── firebaseConfig.ts
├── screens/
│   ├── HomeScreen.tsx
│   ├── FoodDetailsScreen.tsx
│   ├── CartScreen.tsx
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── CheckoutScreen.tsx
│   ├── OrderConfirmationScreen.tsx
│   ├── OrderHistoryScreen.tsx
│   ├── AdminDashboardScreen.tsx
│   ├── AdminFoodScreen.tsx
│   └── AdminOrdersScreen.tsx
├── types/
│   ├── FoodItem.ts
│   └── Navigation.ts
├── App.tsx
├── package.json
└── README.md
6. Add-ons and Useful Links
- Expo documentation
- React Native documentation
- TypeScript documentation
- React Navigation documentation
- Firebase documentation
GitHub repository: Add your repository link here: YOUR_GITHUB_REPOSITORY_LINK
Administrator Access
Administrator access is determined by the role field in the signed-in user's document in the Firestore users collection. The administrator's document must contain:
{
  "role": "admin"
}
New customer registrations are assigned the customer role. Administrator access must also be protected by Firestore Security Rules; hiding administrator screens in the app alone does not secure the database.
Main Application Features
Customer
- Register, log in, and log out.
- View and update profile information.
- Browse the menu by category.
- View meal descriptions, prices, and images.
- Customise meals and manage cart items.
- Checkout and place orders.
- View order history and order status.
Administrator
- Access the Admin Dashboard.
- Add, view, edit, and delete menu items.
- View customer orders.
- Update order statuses.