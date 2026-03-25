# Setting up a Firebase Service Account

To run administrative scripts (like creating admin users) from your local machine, you need a Service Account key.

## 🛠️ How to Generate a Key

1.  **Open Firebase Console**: Go to [console.firebase.google.com](https://console.firebase.google.com/).
2.  **Select Your Project**: Choose your project.
3.  **Project Settings**: Click the gear icon (**⚙️**) next to "Project Overview" and select **Project settings**.
4.  **Service Accounts**: Go to the **Service accounts** tab.
5.  **Generate New Private Key**: Click the **Generate new private key** button at the bottom.
6.  **Confirm**: Click **Generate key** in the popup. A JSON file will be downloaded to your computer.

## 📁 Installation

1.  **Rename the File**: Rename the downloaded JSON file to `service-account.json`.
2.  **Move to Project Root**: Place `service-account.json` in the root folder of this project (next to `package.json`).
3.  **Security Note**: This file contains sensitive credentials. It is already added to `.gitignore` to prevent accidental commits, but **never share this file**.

## 🚀 Usage

Once the file is in place, you can run administrative scripts like this:

```bash
npx tsx scripts/create-admin.ts <email> <password> <displayName>
```
