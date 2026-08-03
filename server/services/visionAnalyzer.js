const Anthropic = require("@anthropic-ai/sdk");

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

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
 * Splits a data URL like "data:image/jpeg;base64,/9j/4AAQ..." into
 * { mediaType, base64 }.
 */
function parseDataUrl(dataUrl) {
  const match = /^data:(image\/\w+);base64,(.*)$/.exec(dataUrl);
  if (!match) throw new Error("Invalid screenshot data URL");
  return { mediaType: match[1], base64: match[2] };
}

/**
 * Sends a screenshot to Claude's vision model and returns a structured
 * { summary, category } describing what the user appears to be doing.
 */
async function analyzeScreenshot({ screenshotDataUrl, url, title }) {
  const { mediaType, base64 } = parseDataUrl(screenshotDataUrl);

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 200,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: mediaType, data: base64 },
          },
          {
            type: "text",
            text: `This is a screenshot of a browser tab.
Page URL: ${url}
Page title: ${title}

Respond with ONLY a JSON object (no markdown, no preamble) in this exact shape:
{"summary": "<one short sentence describing what the user appears to be doing>", "category": "<one of: ${VALID_CATEGORIES.join(", ")}>"}`,
          },
        ],
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock) throw new Error("No text response from vision model");

  const cleaned = textBlock.text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);

  return {
    summary: parsed.summary || "",
    category: VALID_CATEGORIES.includes(parsed.category) ? parsed.category : "other",
  };
}

module.exports = { analyzeScreenshot };
