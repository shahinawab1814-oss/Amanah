const crypto = require('crypto');
const { getAdmin, verifyRequest, sendError } = require('../lib/firebaseAdmin.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  try {
    const decoded = await verifyRequest(req);
    const body = req.body || {};
    const groupId = String(body.groupId || '').trim().toUpperCase();
    const inviteCode = String(body.inviteCode || '').trim().toUpperCase();
    const roleId = ['ahad', 'wife', 'kids'].includes(body.roleId) ? body.roleId : 'ahad';
    if (!groupId || !inviteCode) return res.status(400).json({ error: 'Group ID and invitation code are required.' });

    const admin = getAdmin();
    const db = admin.firestore();
    const groupRef = db.collection('groups').doc(groupId);
    const groupSnap = await groupRef.get();
    if (!groupSnap.exists) return res.status(404).json({ error: 'Group not found.' });

    const suppliedHash = crypto.createHash('sha256').update(inviteCode).digest('hex');
    const storedHash = String(groupSnap.get('inviteHash') || '');
    const a = Buffer.from(suppliedHash, 'hex');
    const b = Buffer.from(storedHash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(403).json({ error: 'Invitation code is incorrect.' });
    }

    await groupRef.collection('members').doc(decoded.uid).set({
      uid: decoded.uid,
      email: decoded.email || null,
      displayName: decoded.name || null,
      roleId,
      role: 'member',
      joinedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return res.status(200).json({ groupId, groupName: groupSnap.get('name') || groupId });
  } catch (error) {
    return sendError(res, error);
  }
};
