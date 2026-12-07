# PocketMap – Personal Finance Tracker

PocketMap is a mobile application designed to help users manage their personal finances by tracking income, expenses, budgets, and monthly spending.

## Features

### 1. User Authentication
- User registration
- User login
- Firebase Authentication

### 2. Dashboard
- View current balance
- View total income
- View total expenses
- View recent transactions

### 3. Transaction Management
- Add income transactions
- Add expense transactions
- Select transaction categories
- Record transaction dates
- Store transaction data using Firebase Firestore

### 4. Budget Management
- Create monthly budgets
- Set spending limits for categories
- Monitor spending against budgets

### 5. Reports
- View monthly expenses
- View spending by category
- Understand spending patterns

### 6. Smart Receipt Scanner
- Capture a receipt using the camera
- Select a receipt image from the gallery
- Extract text using OCR technology
- Detect the possible total amount
- Suggest an expense category
- Review and edit extracted information before saving

### 7. Profile and Settings
- Manage profile information
- Switch between light and dark themes
- Select a preferred currency display
- Manage notification preferences

## Technologies Used

- React Native
- Expo
- TypeScript
- Expo Router
- Firebase Authentication
- Firebase Cloud Firestore
- React Context API
- AsyncStorage
- Expo Image Picker
- Expo Image Manipulator
- OCR.space API

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Expo Go or Android Emulator
- Firebase account
- OCR.space API key

### 1. Clone the Repository

```bash
git clone https://github.com/Rivith-panthila/PocketMap.git
```

### 2. Navigate to the Project

```bash
cd PocketMap
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

1. Create a Firebase project.
2. Enable Email/Password authentication.
3. Create a Cloud Firestore database.
4. Configure your Firebase credentials in `src/constants/firebase.ts`.
5. Configure Firestore security rules to protect user data.

### 5. Configure OCR.space

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_OCR_SPACE_API_KEY=YOUR_OCR_SPACE_API_KEY
```

Replace the placeholder with your OCR.space API key.

**Security note:** The `EXPO_PUBLIC_` environment variable is included in the client application bundle. Do not use this direct-client approach for a public production release. Move OCR requests to a secured backend before production deployment.

### 6. Run the Application

```bash
npx expo start
```

Open the application using Expo Go or an Android emulator.

To clear the Expo cache:

```bash
npx expo start -c
```

## Project Structure

```text
PocketMap/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (tabs)/
│   │   └── receipt-scanner.tsx
│   ├── components/
│   ├── constants/
│   └── context/
├── assets/
├── package.json
└── README.md
```

## TypeScript Check

Run the following command to check for TypeScript errors:

```bash
npx tsc --noEmit --pretty false
```

## Important Notes

- Receipt scanning uses OCR and may not always recognize amounts correctly.
- Users should verify the extracted amount and category before saving.
- The currency setting changes the displayed currency symbol; it does not perform live currency conversion.
- Notification preferences are stored locally unless a notification service is configured.

## Author

**PocketMap Development Project**

GitHub Repository:  
https://github.com/Rivith-panthila/PocketMap
