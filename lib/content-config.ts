import { Platform, Tone } from "@/lib/content-types";

export const HISTORY_KEY = "ai-content-history-v6";
export const MAX_HISTORY_ITEMS = 5;

export const TONE_OPTIONS: Tone[] = [
  "engaging",
  "casual",
  "viral",
  "formal",
  "inspirational",
  "humorous",
  "educational",
  "storytelling",
  "urgent",
  "controversial"
];

export const PLATFORM_META: Record<
  Platform,
  {
    label: string;
    helper: string;
    topicPlaceholder: string;
    audiencePlaceholder: string;
  }
> = {
  instagram: {
    label: "Instagram",
    helper:
      "Prioritize short opening hooks, save/share CTA, and carousel or reel-ready copy.",
    topicPlaceholder: "e.g. skincare routine for acne-prone skin",
    audiencePlaceholder: "e.g. women 18-30 who want practical beauty tips"
  },
  tiktok: {
    label: "TikTok",
    helper:
      "Prioritize 1-line hook speed, trend awareness, and direct action CTA.",
    topicPlaceholder: "e.g. hijab style hacks for campus",
    audiencePlaceholder: "e.g. Gen Z students who prefer fast practical content"
  },
  twitter: {
    label: "Twitter / X",
    helper:
      "Prioritize opinion-led hooks, concise wording, and reply-driving CTA.",
    topicPlaceholder: "e.g. creator growth lessons from 0 to 10k followers",
    audiencePlaceholder: "e.g. founders and marketers active in public discussion"
  },
  linkedin: {
    label: "LinkedIn",
    helper:
      "Prioritize insight-led narrative, professional relevance, and credibility cues.",
    topicPlaceholder: "e.g. personal branding strategy for consultants",
    audiencePlaceholder: "e.g. professionals 25-40 building authority online"
  }
};
