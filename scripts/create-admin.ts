import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

/**
 * # Create Admin User Script
 * 
 * Instructions:
 * 1. Download your service account key from the Firebase Console:
 *    Project Settings > Service Accounts > Generate new private key.
 * 2. Save it as 'service-account.json' in the project root.
 * 3. Run: npx tsx scripts/create-admin.ts <email> <password> <displayName>
 */

const serviceAccountPath = path.join(__dirname, '../service-account.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error('\x1b[31mError: service-account.json not found in root directory.\x1b[0m');
  console.log('Please follow the instructions in /docs/SERVICE_ACCOUNT.md');
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.length < 3) {
  console.log('\x1b[33mUsage: npx tsx scripts/create-admin.ts <email> <password> <displayName>\x1b[0m');
  process.exit(1);
}

const [email, password, displayName] = args;

admin.initializeApp({
  credential: admin.credential.cert(serviceAccountPath),
  databaseURL: `https://${JSON.parse(fs.readFileSync(serviceAccountPath, 'utf-8')).project_id}.firebaseio.com`
});

async function createAdmin() {
  try {
    console.log(`\nCreating user: ${email}...`);
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName,
    });

    console.log(`\x1b[32m✔ User created with UID: ${userRecord.uid}\x1b[0m`);

    console.log(`Adding to 'admins' collection...`);
    await admin.firestore().collection('admins').doc(userRecord.uid).set({
      userId: userRecord.uid,
      email,
      assignedAt: new Date().toISOString()
    });
    console.log(`\x1b[32m✔ Admin privileges granted.\x1b[0m`);

    console.log(`Creating user profile...`);
    await admin.firestore().collection('users').doc(userRecord.uid).set({
        id: userRecord.uid,
        name: displayName,
        email,
        role: 'admin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    });
    console.log(`\x1b[32m✔ User profile initialized.\x1b[0m`);

    console.log('\n\x1b[42m SUCCESS \x1b[0m Admin user created successfully!');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`\nLogin here: http://localhost:9002/admin/login`);

  } catch (error: any) {
    console.error('\x1b[31mFailed to create admin user:\x1b[0m', error.message);
  } finally {
    process.exit();
  }
}

createAdmin();
