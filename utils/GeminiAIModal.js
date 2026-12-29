import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Ordered list of models to try. If one is overloaded or unavailable, the next is used.
const MODEL_CANDIDATES = [
  ...new Set(
    [
      DEFAULT_MODEL,
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-3.5-flash",
      "gemini-flash-lite-latest",
    ].filter(Boolean)
  ),
];

const generationConfig = {
  temperature: 1,
  topP: 0.95,
  topK: 64,
  maxOutputTokens: 8192,
  responseMimeType: "text/plain",
};

const safetySettings = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
  },
];

const getModel = (modelName = DEFAULT_MODEL) =>
  genAI.getGenerativeModel({ model: modelName });

// Helper: create a fresh chat session for isolated API route calls
export const createChatSession = (modelName = DEFAULT_MODEL) =>
  getModel(modelName).startChat({ generationConfig, safetySettings });

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

const getErrorStatus = (error) => Number(error?.status ?? error?.statusCode);

const isRetryableError = (error) => {
  const status = getErrorStatus(error);
  if (RETRYABLE_STATUSES.has(status)) return true;
  const message = error?.message || "";
  return /fetch failed|ECONNRESET|ETIMEDOUT|Service Unavailable|high demand|overloaded/i.test(
    message
  );
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Run an AI call with retries on transient failures (503/429/etc.) and
 * automatic fallback to another Gemini model if a model stays unavailable.
 */
async function runWithRetry(operation, { maxAttemptsPerModel = 2 } = {}) {
  let lastError;

  for (const modelName of MODEL_CANDIDATES) {
    for (let attempt = 1; attempt <= maxAttemptsPerModel; attempt++) {
      try {
        return await operation(modelName);
      } catch (error) {
        lastError = error;
        const status = getErrorStatus(error);

        // Model does not exist for this API key: move on to the next model.
        if (status === 404) break;

        // Bad request / auth errors will not succeed on retry.
        if (!isRetryableError(error)) throw error;

        if (attempt < maxAttemptsPerModel) {
          await sleep(600 * attempt);
        }
      }
    }
  }

  throw lastError;
}

// Send a chat prompt with retry + model fallback. Returns the SDK response object.
export const sendMessageWithRetry = async (prompt, options) =>
  runWithRetry(async (modelName) => {
    const session = createChatSession(modelName);
    return session.sendMessage(prompt);
  }, options);

// Generate content with retry + model fallback. Accepts a string or content parts array.
export const generateContentWithRetry = async (prompt, options) =>
  runWithRetry(async (modelName) => {
    const model = getModel(modelName);
    return model.generateContent(prompt);
  }, options);
