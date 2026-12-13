# Amanah — Firebase + Vercel deployment

This package keeps the existing Amanah HTML interface and adds:
- Real Google sign-in with Firebase Authentication.
- Firestore-backed family ledger state and live snapshot updates.
- Server-verified group creation and invitation-code joining through Vercel API functions.
- Firestore rules that prevent client-side membership creation and restrict group data to members.
- Existing PWA files and local JSON backup/import behavior.

## 1. What is in this project

- `index.html` — existing Amanah app, with Firebase sign-in and cloud-sync hooks.
- `firebase-config.js` — public Firebase Web App configuration (safe to expose in browser code).
- `api/create-group.js` — authenticated server endpoint that creates a group and invitation code.
- `api/join-group.js` — authenticated server endpoint that verifies an invitation and adds a member.
- `lib/firebaseAdmin.cjs` — server-only Firebase Admin initialization.
- `firebase/firestore.rules` — production rules for group membership and app state.
- `firebase/firestore.indexes.json` — Firestore index file.
- `manifest.webmanifest`, `service-worker.js`, `icons/` — PWA install shell.
- `vercel.json`, `package.json` — Vercel static site and serverless API setup.

## 2. Firebase Console setup

Use Firebase project `amanah-family-khata`.

1. Open Firebase Console > Authentication > Sign-in method.
2. Enable **Google** and choose a support email.
3. Open Authentication > Settings > Authorized domains.
4. Add `amanah-orpin-five.vercel.app` (domain only, no `https://`).
5. Open Firestore Database and create the `(default)` database if you have not already. Choose a nearby region before creating; the location cannot easily be changed later.
6. Open Firestore > Rules. Replace the rules with the complete contents of `firebase/firestore.rules`, then click **Publish**.
7. Do not enable public read/write rules.

The Firebase web configuration is already populated in `firebase-config.js` using the configuration supplied by the app owner. The browser API key is not a secret. Firestore rules and server credentials protect data.

## 3. Create a Firebase Admin service account key

The Vercel API endpoints need server-only credentials to create membership records. This is separate from the Firebase Web App configuration.

1. Open Firebase Console > Project settings > Service accounts.
2. Choose **Generate new private key** and download the JSON file.
3. Open the JSON locally and locate:
   - `project_id`
   - `client_email`
   - `private_key`
4. Do not upload the JSON file to GitHub, do not paste the private key into `index.html`, and do not send it in chat.
5. In Vercel, open the Amanah project > Settings > Environment Variables. Add these variables for Production (and Preview if you use preview deployments):
   - `FIREBASE_PROJECT_ID` = the JSON `project_id`
   - `FIREBASE_CLIENT_EMAIL` = the JSON `client_email`
   - `FIREBASE_PRIVATE_KEY` = the complete JSON `private_key` value, including the BEGIN/END lines. If entering it as one line, preserve the `\\n` sequences.
6. Save the variables. Redeploy after adding them.

The service account should have the required Firestore access in Google Cloud IAM. Use a service account dedicated to this app and grant only the permissions needed to administer Firestore. Never expose its private key in the browser.

## 4. Update the existing GitHub repository

Repository: https://github.com/shahinawab1814-oss/Amanah

1. Extract this ZIP.
2. Open your existing repository on GitHub. Do not create a new repository.
3. Replace the existing project files with the contents of this ZIP.
4. Make sure the root of the repository contains `index.html`, `firebase-config.js`, `api/`, `lib/`, `firebase/`, `icons/`, `manifest.webmanifest`, `service-worker.js`, `package.json`, and `vercel.json`.
5. Commit the changes to the branch connected to Vercel (usually `main`).

Do not upload a service-account JSON file or a real `.env` file.

## 5. Vercel settings

1. Open the existing Amanah project in Vercel.
2. Confirm it is connected to `shahinawab1814-oss/Amanah`.
3. Framework preset: **Other**.
4. Build command: leave blank.
5. Output directory: `.`.
6. Since `package.json` now includes `firebase-admin`, allow Vercel to install dependencies. No client-side npm build is needed.
7. Add the three server environment variables from section 3.
8. Redeploy the project.
9. Test the live site: https://amanah-orpin-five.vercel.app/

Vercel should deploy `/api/create-group` and `/api/join-group` as serverless functions from the `api` folder.

## 6. First-time use

1. Open the deployed site.
2. Choose **Sign in with Google** and complete the Google popup.
3. To start your own cloud group, choose **Create New Friend / Family Group**, enter a group name, select your household role, and click **Enter Private Family Khata**.
4. Amanah creates a group ID and a long invitation code. Save both and share them privately only with intended family members.
5. On another person's device, they sign in with their own Google account, select **Join Family Group**, enter the group ID and invitation code, choose their role, and enter.
6. After membership is verified, the group's ledger loads from Firestore. Changes are saved to Firestore and listeners update other open sessions.

The invitation code is a bearer secret: anyone who has it can request to join. Share it privately and save it when it is first shown. This starter does not yet include invitation expiry/rotation or an owner dashboard for removing members; if the code is lost, create a new group and migrate the backup rather than sharing a public link.

## 7. Migrating old browser data

The existing version stored data in that browser's `localStorage`. Creating Firebase does not automatically move it.

If you need to preserve your old ledger:
1. Before replacing the old app in your browser, open the old deployed app and use **Export JSON Backup**.
2. Keep that backup file private.
3. Deploy this updated project and sign in.
4. Create the new cloud family group.
5. Use **Import JSON Backup** from the app navigation to import your backup into the newly created group. The current group ID is retained, and the imported ledger is then saved to Firestore.
6. Check totals and records on a second signed-in family device before relying on it.

If you no longer have the old browser's local data or a JSON export, it cannot be reconstructed from the GitHub source ZIP alone.

## 8. Important limitations and security notes

- This version syncs the app's current state as one Firestore document (`groups/{groupId}/appState/current`). It is suitable for initial testing, but simultaneous edits by multiple people can overwrite one another. For production use with concurrent family members, the data model should be upgraded to separate transaction/ledger documents with conflict-safe writes.
- Do not enter important financial data until you have tested Google sign-in, group creation, invitation joining, access denial for an unrelated account, and backup/restore.
- Do not set Firestore rules to `allow read, write: if true`.
- Never commit service-account JSON, private keys, or `.env` files.
- The browser Firebase config is public by design. It is not an authorization mechanism.
- This starter does not yet include invitation expiry/revocation, multi-group switching UI, or member removal controls.
- Existing local data is not automatically uploaded. Export it before replacing the old app, then import it after creating a cloud group.
- PWA install support is preserved; this is an installable web app, not a native Android APK.
