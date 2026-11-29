
const { GoogleGenAI } = require("@google/genai");

const generateArticleIdeas = async ({ topic, category }) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const primaryModel = process.env.GEMINI_MODEL;

  if (!primaryModel) {
    throw new Error("GEMINI_MODEL is not configured in your .env file.");
  }

  // Optional fallback model configured in .env
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL;

  console.log("PRIMARY MODEL:", primaryModel);
console.log("FALLBACK MODEL:", fallbackModel);

  const models = [
    ...new Set([primaryModel, fallbackModel].filter(Boolean)),
  ];

  const prompt = `
You are BlogSphere's professional AI writing assistant.

Help a user create a high-quality, original blog article.

USER'S TOPIC:
${topic}

PREFERRED CATEGORY:
${category || "Choose the most suitable category"}

Create:
1. Five engaging and unique article title suggestions.
2. An informative and interesting article description.
3. The most suitable category.
4. Eight relevant tags.
5. A logical article outline with 5-7 points.
6. A complete, original article draft with an introduction,
   meaningful sections and a conclusion.

IMPORTANT:
- Keep writing natural, useful and reader-friendly.
- Avoid repetitive or generic titles.
- Make the article relevant to the user's topic.
- Do not invent statistics, quotations or factual claims.
- Do not pretend to know breaking news without verified information.
- Return valid JSON only.

Use this exact JSON structure:
{
  "titleSuggestions": ["Title 1", "Title 2", "Title 3", "Title 4", "Title 5"],
  "description": "Article description",
  "category": "Technology",
  "tags": ["tag1", "tag2"],
  "outline": ["Point 1", "Point 2"],
  "draft": "Complete article draft"
}
`;

  let lastError;

  for (const model of models) {
    // Retry each model once for temporary server errors.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`AI article generation: ${model}, attempt ${attempt}`);

        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        });

        const responseText = response.text;

        if (!responseText) {
          throw new Error("The AI returned an empty response.");
        }

        const result = JSON.parse(responseText);

        return {
          titleSuggestions: Array.isArray(result.titleSuggestions)
            ? result.titleSuggestions
            : [],
          description: result.description || "",
          category: result.category || category || "",
          tags: Array.isArray(result.tags) ? result.tags : [],
          outline: Array.isArray(result.outline) ? result.outline : [],
          draft: result.draft || "",
        };
      } catch (error) {
        lastError = error;

        const message = String(error.message || "").toLowerCase();

        const temporaryError =
          message.includes("503") ||
          message.includes("unavailable") ||
          message.includes("high demand") ||
          message.includes("429") ||
          message.includes("resource_exhausted") ||
          message.includes("500") ||
          message.includes("internal");

        console.error(
          `Gemini error using ${model}:`,
          error.message
        );

        if (!temporaryError) {
          throw error;
        }

        if (attempt === 1) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
    }
  }

  throw new Error(
    lastError?.message ||
      "AI is temporarily unavailable. Please try again later."
  );
};

module.exports = { generateArticleIdeas };
