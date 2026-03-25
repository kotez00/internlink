# Promoting the First Admin

To promote your account to admin, follow these steps:

1.  **Get your UID**: Open your browser's developer console (F12) while trying to log in at `http://localhost:9002/admin/login`. You will see a log like:
    `[ADMIN SETUP] Authenticated as: admin@internlink.com (UID: <YOUR_UID>)`

2.  **Manually Add the Admin Document**:
    - Go to your **Firestore Database** in the Firebase Console.
    - Navigate to (or create) the `admins` collection.
    - Click **Add Document**.
    - Set the **Document ID** to your UID (`iXQUqCkiJUall3Ef5ls1rvabI092`).
    - Add the following fields:
        - `userId` (string): `iXQUqCkiJUall3Ef5ls1rvabI092`
        - `email` (string): `admin@internlink.com`
        - `assignedAt` (string): `2026-03-25T14:42:44Z` (current date)

3.  **Log in Again**: Refresh the page and log in. You should now have access to the Admin Portal.
