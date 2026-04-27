import { GoogleGenerativeAI } from "@google/generative-ai";

export class GeminiRequestError extends Error {
  status: number;
  providerStatus?: number;
  failureCategory?:
    | "quota"
    | "rate_limit"
    | "transient_provider"
    | "invalid_model"
    | "missing_key"
    | "provider_generic";

  constructor(
    message: string,
    status = 500,
    options?: {
      providerStatus?: number;
      failureCategory?:
        | "quota"
        | "rate_limit"
        | "transient_provider"
        | "invalid_model"
        | "missing_key"
        | "provider_generic";
    }
  ) {
    super(message);
    this.name = "GeminiRequestError";
    this.status = status;
    this.providerStatus = options?.providerStatus;
    this.failureCategory = options?.failureCategory;
  }
}

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

type GenerateContentOptions = {
  temperature?: number;
  topP?: number;
};

function getClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new GeminiRequestError(
      "Missing GEMINI_API_KEY. Please set GEMINI_API_KEY in your environment.",
      500,
      { failureCategory: "missing_key" }
    );
  }

  return new GoogleGenerativeAI(apiKey);
}

function classifyGeminiError(error: unknown): GeminiRequestError {
  const message =
    error instanceof Error ? error.message : "Unexpected Gemini API error";
  const lowered = message.toLowerCase();

  if (lowered.includes("429") || lowered.includes("quota exceeded")) {
    return new GeminiRequestError(
      "Gemini API quota exceeded for this project. Check Google AI Studio or Google Cloud billing, quota limits, and project tier before retrying.",
      429,
      { providerStatus: 429, failureCategory: "quota" }
    );
  }

  if (
    lowered.includes("503") ||
    lowered.includes("temporarily unavailable") ||
    lowered.includes("service unavailable") ||
    lowered.includes("deadline exceeded") ||
    lowered.includes("timed out") ||
    lowered.includes("timeout") ||
    lowered.includes("econnreset") ||
    lowered.includes("socket hang up")
  ) {
    return new GeminiRequestError(
      "Gemini service is temporarily unavailable. Please retry in a few seconds.",
      503,
      { providerStatus: 503, failureCategory: "transient_provider" }
    );
  }

  if (lowered.includes("404") || lowered.includes("not available for generatecontent")) {
    return new GeminiRequestError(
      `The configured Gemini model "${DEFAULT_MODEL}" is not available for generateContent. Set GEMINI_MODEL to a supported model such as gemini-2.5-flash.`,
      400,
      { providerStatus: 404, failureCategory: "invalid_model" }
    );
  }

  return new GeminiRequestError(message, 500, {
    failureCategory: "provider_generic"
  });
}

export async function generateContent(
  prompt: string,
  options?: GenerateContentOptions
): Promise<string> {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({
    model: DEFAULT_MODEL,
    generationConfig: {
      temperature: options?.temperature ?? 0.7,
      topP: options?.topP ?? 0.9
    }
  });

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    throw classifyGeminiError(error);
  }
}
