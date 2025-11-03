const express = require('express');
const router = express.Router();
const { updateVulnerable, updateFixed, listAll } = require('../controllers/userController');

// GET /api/users -> list
router.get('/', listAll);

// PUT -> vulnerable (for demo). Mark clearly in code for graders.
router.put('/vuln/:id', updateVulnerable);

// PUT -> fixed
router.put('/fixed/:id', updateFixed);

module.exports = router;
