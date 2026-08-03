const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || process.env.ANTHROPIC_API_KEY,
});

const VALID_CATEGORIES = [
  "coding",
  "research",
  "social_media",
  "video",
  "communication",
  "shopping",
  "entertainment",
  "productivity",
  "other",
];

/**
 * Sends a screenshot to Groq's vision model and returns a structured
 * { summary, category } describing what the user appears to be doing.
 */
async function analyzeScreenshot({ screenshotDataUrl, url, title }) {
  const response = await groq.chat.completions.create({
    model: "llama-3.2-11b-vision-preview",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `This is a screenshot of a browser tab.
Page URL: ${url}
Page title: ${title}

Respond with ONLY a JSON object (no markdown, no preamble) in this exact shape:
{"summary": "<one short sentence describing what the user appears to be doing>", "category": "<one of: ${VALID_CATEGORIES.join(", ")}>"}`,
          },
          {
            type: "image_url",
            image_url: {
              url: screenshotDataUrl,
            },
          },
        ],
      },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No text response from vision model");

  const cleaned = content.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);

  return {
    summary: parsed.summary || "",
    category: VALID_CATEGORIES.includes(parsed.category)
      ? parsed.category
      : "other",
  };
}

module.exports = { analyzeScreenshot };
