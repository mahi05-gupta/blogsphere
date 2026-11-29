
const express = require("express");

const {
  generateArticle,
} = require("../controllers/aiController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/article-assistant",
  protect,
  generateArticle
);

module.exports = router;
