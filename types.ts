export interface LeetCodeStats {
  status: 'success' | 'error';
  message?: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  acceptanceRate: number;
  ranking: number;
  contributionPoints: number;
  reputation: number;
  username: string;
  // New Data Fields
  submissionCalendar: Record<string, number>; // Timestamp -> Count
  languageStats: Array<{ languageName: string; problemsSolved: number }>;
}

export interface FocusPrediction {
  title: string;
  description: string;
  roadmap: string[]; // List of 3 actionable steps
}

export interface AIInsights {
  personaTitle: string;
  personaDescription: string;
  powerAnimal: string;
  codingStyle: string;
  strength: string;
  weakness: string;
  quote: string;
  focus2026: FocusPrediction; // New field
}

export interface WrappedData {
  stats: LeetCodeStats;
  aiInsights: AIInsights | null;
}

export enum SlideType {
  INTRO = 'INTRO',
  TOTALS = 'TOTALS',
  HEATMAP = 'HEATMAP',
  // LANG_GUESS removed
  BREAKDOWN = 'BREAKDOWN',
  FOCUS_2026 = 'FOCUS_2026', // New Slide
  PERSONA = 'PERSONA',
  OUTRO = 'OUTRO',
}