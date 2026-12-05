// backend/src/routes/chat.routes.js
const express = require("express");
const router = express.Router();

const { chat } = require("../controllers/chat.controller");

// POST /api/chat
router.post("/", chat);

module.exports = router;
