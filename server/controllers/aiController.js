
const {
  generateArticleIdeas,
} = require("../services/aiWritingService");

const generateArticle = async (req, res, next) => {
  try {
    const { topic, category } = req.body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter an article topic.",
      });
    }

    if (topic.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Topic must be 500 characters or fewer.",
      });
    }

    const result = await generateArticleIdeas({
      topic: topic.trim(),
      category: category || "",
    });

    return res.status(200).json({
      success: true,
      message: "Article ideas generated successfully.",
      data: result,
    });
  } catch (error) {
    console.error("AI ARTICLE GENERATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Unable to generate article ideas.",
    });
  }
};

module.exports = { generateArticle };
