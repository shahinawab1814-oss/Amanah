const admin = require('firebase-admin');

function getAdmin() {
  if (admin.apps.length) return admin;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (privateKey) privateKey = privateKey.replace(/\\n/g, '\n');
  if (!projectId || !clientEmail || !privateKey) {
    const err = new Error('Server Firebase Admin credentials are missing. Configure FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in Vercel.');
    err.statusCode = 500;
    throw err;
  }
  admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey })
  });
  return admin;
}

async function verifyRequest(req) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    const err = new Error('Please sign in with Google and try again.');
    err.statusCode = 401;
    throw err;
  }
  const firebaseAdmin = getAdmin();
  return firebaseAdmin.auth().verifyIdToken(match[1]);
}

function sendError(res, error) {
  console.error('Amanah API error:', error);
  const status = error.statusCode || 500;
  res.status(status).json({ error: status === 500 ? 'Server configuration or database error. Check Vercel function logs.' : error.message });
}

module.exports = { getAdmin, verifyRequest, sendError };
