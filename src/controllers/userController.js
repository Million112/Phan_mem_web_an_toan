const User = require('../models/User');
const { pick } = require('../utils/whitelist');

// Vulnerable update (for demo) — DO NOT use in production
async function updateVulnerable(req, res) {
  try {
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ ok: true, updated });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// Fixed update using whitelist
async function updateFixed(req, res) {
  try {
    const allowed = ['name', 'email']; // only allow these fields
    const data = pick(req.body, allowed);
    const updated = await User.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json({ ok: true, updated });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// small helper: list users for quick check
async function listAll(req, res) {
  try {
    const users = await User.find({});
    res.json({ ok: true, users });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

module.exports = { updateVulnerable, updateFixed, listAll };
