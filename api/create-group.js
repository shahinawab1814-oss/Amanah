const crypto = require('crypto');
const { getAdmin, verifyRequest, sendError } = require('../lib/firebaseAdmin.cjs');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  try {
    const decoded = await verifyRequest(req);
    const body = req.body || {};
    const groupName = String(body.groupName || '').trim().slice(0, 80);
    const roleId = ['ahad', 'wife', 'kids'].includes(body.roleId) ? body.roleId : 'ahad';
    if (!groupName) return res.status(400).json({ error: 'Enter a family group name.' });

    const admin = getAdmin();
    const db = admin.firestore();
    const slug = groupName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'FAMILY';
    const groupId = `FAM-${slug}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const inviteCode = crypto.randomBytes(18).toString('base64url').toUpperCase();
    const inviteHash = crypto.createHash('sha256').update(inviteCode).digest('hex');

    await db.collection('groups').doc(groupId).create({
      name: groupName,
      ownerUid: decoded.uid,
      inviteHash,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    await db.collection('groups').doc(groupId).collection('members').doc(decoded.uid).set({
      uid: decoded.uid,
      email: decoded.email || null,
      displayName: decoded.name || null,
      roleId,
      role: 'owner',
      joinedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return res.status(201).json({ groupId, groupName, inviteCode });
  } catch (error) {
    return sendError(res, error);
  }
};
