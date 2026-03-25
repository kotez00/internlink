# Admin Setup Guide

To access the Admin Portal, a user must have a corresponding document in the `admins` Firestore collection. Since the Admin Portal itself is restricted, the first admin must be created manually via the Firebase Console.

## 🔑 Creating the Initial Admin

1.  **Get the User UID**:
    - Go to the [Firebase Console](https://console.firebase.google.com/).
    - Select your project.
    - Go to **Authentication** > **Users**.
    - Copy the **User UID** of the user you want to make an admin.

2.  **Create the Admin Document**:
    - Go to **Firestore Database**.
    - Click **Start collection** (if it doesn't exist) or navigate to the `admins` collection.
    - **Collection ID**: `admins`
    - **Document ID**: Paste the **User UID** you copied in step 1.
    - **Fields**:
        - `userId` (string): Paste the User UID again.
        - `email` (string): The user's email address.
        - `assignedAt` (string): Current date/time (e.g., `2024-03-25T12:00:00Z`).

3.  **Login**:
    - Once the document is created, the user can log in via `http://localhost:9002/admin/login`.

## 🔄 Managing Other Admins

Once the first admin is set up and logged in, they can promote or demote other users directly from the **Admin Panel** > **Users** tab:

1.  Find the user in the table.
2.  Click the three dots (**...**) under Actions.
3.  Select **Change Role** > **Admin**.
4.  The system will now automatically sync the `admins` collection.
