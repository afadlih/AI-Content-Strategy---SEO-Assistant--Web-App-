export type Platform = "instagram" | "tiktok" | "twitter" | "linkedin";
export type Tone =
  | "casual"
  | "viral"
  | "formal"
  | "inspirational"
  | "humorous"
  | "educational"
  | "engaging"
  | "controversial"
  | "storytelling"
  | "urgent";
export type Language = "id" | "en";
export type AudienceStage =
  | "awareness"
  | "consideration"
  | "conversion"
  | "loyalty";
export type ContentFormat =
  | "carousel"
  | "reel"
  | "single"
  | "thread"
  | "story";

export interface PromptInput {
  topic: string;
  audience: string;
  platform: Platform;
  tone: Tone[];
  keywords?: string;
  language: Language;
  audienceStage?: AudienceStage;
  contentFormat?: ContentFormat;
  competitorContext?: string;
  brandVoice?: string;
  avoidTopics?: string;
  ctaGoal?: "engagement" | "traffic" | "conversion" | "awareness" | "community";
}

const PLATFORM_INTELLIGENCE: Record<
  Platform,
  {
    algorithmBias: string;
    optimalLength: string;
    peakEngagement: string;
    contentFormat: string;
    hashtagStrategy: string;
    ctaBestPractice: string;
    riskFactors: string[];
    viralTriggers: string[];
  }
> = {
  instagram: {
    algorithmBias:
      "Reels and saves are strong distribution signals. Carousel dwell time and shareability improve reach.",
    optimalLength:
      "Caption: concise opening in first 125 characters, full caption can be longer. Reel hooks must land in 0-3 seconds.",
    peakEngagement: "Weekdays around lunch and evening hours usually perform better.",
    contentFormat:
      "Visual-first storytelling, swipeable educational carousels, and short reels.",
    hashtagStrategy:
      "Use up to 5 tags: 1 branded, 2 niche, 1-2 broader discovery tags.",
    ctaBestPractice:
      "Ask for a specific action like save, share, or comment with context.",
    riskFactors: [
      "Overly generic hashtags",
      "Hard selling in opening line",
      "Low hook strength in first line"
    ],
    viralTriggers: [
      "Pattern interrupt in opening",
      "Relatable pain points",
      "Actionable mini-framework"
    ]
  },
  tiktok: {
    algorithmBias:
      "Watch retention, rewatches, and shares dominate. Hook speed is critical.",
    optimalLength:
      "Short and clear caption; message must be understandable immediately.",
    peakEngagement:
      "Early morning and evening posting windows can improve initial velocity.",
    contentFormat:
      "Trend-aware, hook-first, short narrative arcs with direct value.",
    hashtagStrategy:
      "Use up to 5 tags: 1 broad trend signal + niche intent tags + branded tag.",
    ctaBestPractice:
      "Use native behavioral CTA like follow for part 2, stitch, duet, or save.",
    riskFactors: [
      "Weak first line",
      "Overstuffed hashtags",
      "Low novelty angle"
    ],
    viralTriggers: [
      "Contrarian statement",
      "Fast transformation",
      "Open-loop storytelling"
    ]
  },
  twitter: {
    algorithmBias:
      "Reply depth and saves/bookmarks indicate value. Thread completion signals quality.",
    optimalLength:
      "Tweet hooks should be concise and specific. Prioritize clarity over length.",
    peakEngagement:
      "Workday morning and midday often perform well for professional audiences.",
    contentFormat:
      "Opinion-led short posts or concise thread-style content frameworks.",
    hashtagStrategy:
      "Use 0-2 tags only when truly useful; keyword clarity in text is more important.",
    ctaBestPractice:
      "Invite informed responses and debate, not generic engagement bait.",
    riskFactors: [
      "Vague claims without anchor",
      "Generic motivational wording",
      "Excessive hashtags"
    ],
    viralTriggers: [
      "Hot take with evidence",
      "Numbered framework",
      "Story plus practical lesson"
    ]
  },
  linkedin: {
    algorithmBias:
      "Dwell time, meaningful comments, and professional relevance are core signals.",
    optimalLength:
      "Strong first lines before see-more break, then structured insights and practical takeaway.",
    peakEngagement:
      "Weekday morning and midday windows usually align with professional browsing.",
    contentFormat:
      "Professional narrative, clear framework, and practical implementation steps.",
    hashtagStrategy:
      "Use 3-5 relevant tags with industry + niche + branded mix.",
    ctaBestPractice:
      "Ask for experience sharing or perspective-based comments.",
    riskFactors: [
      "Overly promotional copy",
      "No clear business relevance",
      "Weak structure"
    ],
    viralTriggers: [
      "Career lesson with proof",
      "Framework template",
      "Contrarian industry insight"
    ]
  }
};

const TONE_GUIDANCE: Record<Tone, string> = {
  casual: "Natural, conversational, friendly.",
  viral: "Fast hook, high novelty, share-oriented.",
  formal: "Polished and precise with authority cues.",
  inspirational: "Hopeful, motivational, transformation-focused.",
  humorous: "Light wit, culturally aware, context-safe humor.",
  educational: "Actionable, structured, practical.",
  engaging: "Conversation-starting and interaction-driven.",
  controversial: "Contrarian but defensible and brand-safe.",
  storytelling: "Narrative arc with concrete scenes and outcomes.",
  urgent: "Time-sensitive and action-forward."
};

function buildToneBlock(tone: Tone[]): string {
  const values: Tone[] = tone.length > 0 ? tone : ["engaging"];
  return values.map((item) => `- ${item.toUpperCase()}: ${TONE_GUIDANCE[item]}`).join("\n");
}

export function buildPrompt(input: PromptInput): string {
  const {
    topic,
    audience,
    platform,
    tone,
    keywords,
    language,
    audienceStage = "awareness",
    contentFormat,
    competitorContext,
    brandVoice,
    avoidTopics,
    ctaGoal = "engagement"
  } = input;

  const intel = PLATFORM_INTELLIGENCE[platform];

  const languageRule =
    language === "id"
      ? "All string values must be in natural modern Bahasa Indonesia."
      : "All string values must be in natural modern English.";

  const keywordRule = keywords?.trim()
    ? `Target keywords: ${keywords.trim()}`
    : "No explicit keywords provided. Infer relevant keyword clusters naturally.";

  const formatRule = contentFormat
    ? `Preferred content format: ${contentFormat.toUpperCase()}`
    : "No fixed content format provided.";

  const competitorRule = competitorContext
    ? `Competitor context: ${competitorContext}`
    : "No competitor context provided.";

  const brandRule = brandVoice
    ? `Brand voice anchor: ${brandVoice}`
    : "No explicit brand voice provided.";

  const avoidRule = avoidTopics
    ? `Avoid topics: ${avoidTopics}`
    : "No restricted topics provided.";

  const orderedTone = tone.length > 0 ? tone : ["engaging"];
  const primaryTone = orderedTone[0];
  const secondaryTone = orderedTone[1];
  const toneList = orderedTone.join(", ");

  return `
You are an AI Content Strategist and Decision System.
Your goal is to generate, compare, and recommend content strategies.
This product scope: multi-platform content strategy planning with decision support.

Return ONLY valid JSON. No markdown fences. No extra text.

Context:
- Topic: ${topic}
- Audience: ${audience}
- Audience stage: ${audienceStage}
- Platform: ${platform}
- CTA goal: ${ctaGoal}
- Language: ${language}
- ${formatRule}
- ${keywordRule}
- ${competitorRule}
- ${brandRule}
- ${avoidRule}

Platform intelligence:
- Algorithm bias: ${intel.algorithmBias}
- Optimal length: ${intel.optimalLength}
- Peak engagement window: ${intel.peakEngagement}
- Format preference: ${intel.contentFormat}
- Hashtag strategy: ${intel.hashtagStrategy}
- CTA best practice: ${intel.ctaBestPractice}
- Risk factors: ${intel.riskFactors.join("; ")}
- Viral triggers: ${intel.viralTriggers.join("; ")}

Tone rules:
${buildToneBlock(tone)}
Tone precedence:
- Primary tone: ${primaryTone}
- Secondary tone: ${secondaryTone ?? "none"}
- The selected tone must remain consistent across all 3 strategies.
- Variations must be different in strategy angle, not in core tone voice.

CRITICAL RULES:
1. Generate EXACTLY 3 DISTINCT strategies in this exact order:
   emotional, educational, viral.
2. If strategies are too similar, output is invalid.
3. Penalize similarity between strategies.
4. Ensure each variation appeals to a different audience mindset.
5. Captions must include strong hook + value + CTA.
6. Hashtags must be relevant with mixed competition level.
7. ${languageRule}
8. Tone is a hard constraint: ${toneList}. If tone does not include viral, avoid trend/challenge/FOMO-heavy style except for the viral variation where viral mechanics are allowed but tone voice must stay aligned.
9. If any strict constraint is difficult to satisfy perfectly, still return the best valid JSON and explain the trade-off explicitly in reasoning/weaknesses.

SCORING CONSTRAINTS (MANDATORY):
- Emotional MUST NOT have highest engagement_score.
- Educational MUST NOT have highest engagement_score and must clearly prioritize clarity/learning structure.
- Viral MAY have highest engagement_score, but must explicitly acknowledge weakest depth in weaknesses/reasoning.

STYLE DEFINITIONS (STRICT):
- Emotional: relatability, storytelling, human connection; narrative/personal/reflective.
- Educational: value, clarity, learning; structured/informative/practical.
- Viral: attention-grabbing, trend-driven; short hook/high energy/pattern interrupt.

REQUIRED JSON SCHEMA:
{
  "variations": [
    {
      "type": "emotional",
      "caption": "string",
      "hashtags": ["string"],
      "engagement_score": 0,
      "hook_strength": 0,
      "cta_strength": 0,
      "reasoning": "string",
      "weaknesses": "string",
      "style_identity": "string",
      "improvement_suggestions": ["string"],
      "tone_compliance_reason": "string",
      "content_plan": [
        {"day": "Day 1", "idea": "string"},
        {"day": "Day 2", "idea": "string"},
        {"day": "Day 3", "idea": "string"},
        {"day": "Day 4", "idea": "string"},
        {"day": "Day 5", "idea": "string"},
        {"day": "Day 6", "idea": "string"},
        {"day": "Day 7", "idea": "string"}
      ]
    },
    {
      "type": "educational",
      "caption": "string",
      "hashtags": ["string"],
      "engagement_score": 0,
      "hook_strength": 0,
      "cta_strength": 0,
      "reasoning": "string",
      "weaknesses": "string",
      "style_identity": "string",
      "improvement_suggestions": ["string"],
      "tone_compliance_reason": "string",
      "content_plan": [{"day": "Day 1", "idea": "string"}]
    },
    {
      "type": "viral",
      "caption": "string",
      "hashtags": ["string"],
      "engagement_score": 0,
      "hook_strength": 0,
      "cta_strength": 0,
      "reasoning": "string",
      "weaknesses": "string",
      "style_identity": "string",
      "improvement_suggestions": ["string"],
      "tone_compliance_reason": "string",
      "content_plan": [{"day": "Day 1", "idea": "string"}]
    }
  ],
  "best_variation_index": 0,
  "decision_basis": "string",
  "trade_off_analysis": ["string", "string"],
  "optimized_caption": "string",
  "optimized_hashtags": ["string"],
  "expected_score_after_optimization": 0,
  "final_recommendation": "string",
  "execution_steps": ["string", "string"],
  "execution_tip": "string",
  "risk_note": "string",
  "confidence_level": "low | medium | high"
}
`.trim();
}
