
const decodeXML = (value = "") => {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, code) =>
      String.fromCharCode(Number(code))
    )
    .trim();
};

const getTagValue = (xml, tag) => {
  const match = xml.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i")
  );

  return match ? decodeXML(match[1]) : "";
};

const fetchArticles = async (interest) => {
  const query = `${interest} articles`;

  const url = new URL("https://news.google.com/rss/search");

  url.searchParams.set("q", query);
  url.searchParams.set("hl", "en-IN");
  url.searchParams.set("gl", "IN");
  url.searchParams.set("ceid", "IN:en");

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`RSS request failed: ${response.status}`);
    }

    const xml = await response.text();

    const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

    return items.map((item) => {
      const title = getTagValue(item, "title");
      const articleUrl = getTagValue(item, "link");
      const source = getTagValue(item, "source");

      if (!title || !articleUrl) return null;

      try {
        const parsedUrl = new URL(articleUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          return null;
        }

        return {
          title,
          url: articleUrl,
          source: source || parsedUrl.hostname.replace(/^www\./, ""),
        };
      } catch {
        return null;
      }
    }).filter(Boolean);
  } catch (error) {
    console.error(
      `Article search failed for ${interest}:`,
      error.message
    );

    return [];
  }
};

const getRecommendationsForInterests = async (interests) => {
  if (!Array.isArray(interests) || interests.length === 0) {
    return [];
  }

  console.log("BLOGSPHERE FREE RECOMMENDATIONS");
  console.log("Interests:", interests);

  const results = await Promise.all(
    interests.map((interest) => fetchArticles(interest))
  );

  const recommendations = [];
  const seenUrls = new Set();

  for (const articles of results) {
    for (const article of articles) {
      if (seenUrls.has(article.url)) continue;

      seenUrls.add(article.url);
      recommendations.push(article);

      if (recommendations.length >= 8) {
        return recommendations;
      }
    }
  }

  return recommendations;
};

module.exports = {
  getRecommendationsForInterests,
};
