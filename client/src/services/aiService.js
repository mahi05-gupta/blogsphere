
import api from "./api";

export const generateArticleIdeas = async (data) => {
  let timeoutId;

  try {
    const request = api.post("/ai/article-assistant", data);

    const timeout = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(
          new Error(
            "Gemini is taking too long. Please try again later."
          )
        );
      }, 45000);
    });

    const response = await Promise.race([request, timeout]);

    if (!response.data?.success || !response.data?.data) {
      throw new Error(
        response.data?.message || "Unable to generate article."
      );
    }

    return response.data.data;
  } catch (error) {
    if (error.message?.includes("taking too long")) {
      throw error;
    }

    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "AI generation failed. Please try again."
    );
  } finally {
    clearTimeout(timeoutId);
  }
};
