export interface Person {
  id: string;
  name: string;
  birthDate: string;
  birthHour: string; // "" = unknown, "0"-"11" = 十二时辰 branch index
}

export type EventType =
  | "wedding"
  | "moving"
  | "construction"
  | "business"
  | "housewarming"
  | "renovation"
  | "decision"
  | "confession"
  | "promotion"
  | "travel";

export const EVENT_TYPES: EventType[] = [
  "wedding",
  "moving",
  "housewarming",
  "construction",
  "renovation",
  "business",
  "decision",
  "confession",
  "promotion",
  "travel",
];

export type TagKey = "Lucky" | "Very Lucky" | "Extremely Lucky";

export interface PersonAnalysis {
  main: string;
  branch?: string;
  hour?: string;
}

export interface DateAnalysis {
  dayPillar: string;
  dayElement: string;
  people: PersonAnalysis[];
  conclusion: string;
}

export interface ScoredDate {
  date: Date;
  score: number;
  stars: number;
  tag: TagKey;
  analysis: DateAnalysis;
}
