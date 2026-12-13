# Amanah — Vercel deployment starter

## What is included
- `index.html`: your uploaded Amanah app, retained as the Vercel entry page.
- `manifest.webmanifest`, `service-worker.js`, `icons/`: installable PWA shell (kept at the static site root).
- `vercel.json`: static hosting headers/settings.
- `firebase/`: starter Firestore security rules and indexes.
- `firebase-config.example.js`: placeholder Firebase web configuration (not active).

## Important current limitation
The supplied HTML app currently stores its app state in browser `localStorage`. The screen called
“Link Google Account” only saves a typed display name and email; it does not perform Google OAuth.
Family group join/create and passcodes are also client-side logic. The app is NOT yet connected
to Firebase Authentication or Cloud Firestore, so different phones/browsers will not share live
data just by deploying this ZIP or creating a Firebase project.

The included Firestore rules are a secure starting point for a future membership-based design,
but they will deny all access until Firebase Auth and membership creation are implemented.
Do not loosen the rules to public read/write for a family financial ledger.

## A. Create Firebase project
1. Open https://console.firebase.google.com/ and choose **Add project**.
2. Name it `amanah-family-khata` (or your preferred project ID). Continue through the wizard.
3. In Project overview, click the Web icon `</>` to register a web app. Give it a name such as `Amanah Web`.
4. Copy the Firebase web configuration shown. It contains `apiKey`, `authDomain`, `projectId`,
   `storageBucket`, `messagingSenderId`, and `appId`.
5. In **Authentication > Get started > Sign-in method**, enable **Google** and save.
6. In **Authentication > Settings > Authorized domains**, add your deployed Vercel domain
   (for example `your-project.vercel.app`) and any custom domain you use.
7. In **Firestore Database > Create database**, create the database. Choose a location close to
   your users and appropriate for your data residency needs.
8. In Firestore **Rules**, review and deploy `firebase/firestore.rules`. These rules require
   Firebase Authentication and a membership document per user; the current HTML app does not
   create those yet.

## B. Upload to GitHub and deploy on Vercel
1. Extract this ZIP on your computer.
2. Create/open your intended GitHub repository.
3. Upload the *contents* of the extracted `amanah-vercel-firebase-starter` folder (not the ZIP itself).
   Keep the folder structure: `index.html`, `public/`, `firebase/`, and the config files.
4. Commit/push the files to the repository's main branch.
5. In Vercel, choose **Add New > Project**, import that same GitHub repository.
6. Framework preset: **Other**. Build command: leave blank. Output directory: `.` (or leave default
   if Vercel detects the static project). No install command is needed.
7. Click **Deploy**. Later GitHub commits will trigger new Vercel deployments automatically.
8. Open the deployed URL and test desktop and mobile layouts. Use HTTPS (Vercel provides it).

## C. Make Firebase actually work in the app (required for multi-device use)
This is a development step, not completed by the static hosting files in this ZIP:
1. Add the Firebase Web SDK to the app and initialize it using the web config from step A.
2. Replace the current manual name/email “link” action with Firebase Google sign-in
   (`signInWithPopup` or `signInWithRedirect`) and use the authenticated `uid` as identity.
3. Create a server-controlled group invitation/membership flow. Do not treat a group ID plus a
   short passcode stored in browser code as authentication.
4. Move each group's app state from `localStorage` to Firestore, for example
   `groups/{groupId}/appState/current`, and scope all reads/writes to verified membership.
5. Add conflict handling / live listeners (Firestore `onSnapshot`) so two devices do not overwrite
   each other's changes silently. Consider storing transactions as individual documents for safer
   concurrent edits rather than rewriting one large state object.
6. Test with two separate Google accounts and two devices: one authorized group member should see
   that group's data; an unrelated account must be denied.
7. Back up existing browser data first using **Export JSON Backup**. The current data is in the
   browser that created it; it is not automatically migrated to Firebase.

## D. Security checklist before entering real financial data
- Never publish service-account JSON or private keys in GitHub or frontend JavaScript.
- Do not enable Firestore public read/write rules.
- Use Firebase Auth UID and server-controlled membership, not email text typed into a form.
- Use long, unique invitation tokens; avoid short numeric group passcodes.
- Test access denial using an unrelated account.
- Keep regular JSON exports and restrict repository access if the source contains private details.

## E. Current app behavior
- Local browser storage and JSON/CSV export/import remain available.
- The PWA shell enables installation and caches the app shell; it does not provide cloud sync.
- The starter Firebase configuration is intentionally a placeholder. Firebase credentials must be
  copied from your own Firebase project, and the app code must be integrated before cloud features work.
