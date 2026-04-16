import { Person, EventType, ScoredDate } from "@/types";
import type { Locale } from "@/lib/i18n";
import { calculateGanzhiScore, generateAnalysis } from "@/lib/ganzhi";

const LUCKY_NUMBERS = new Set([6, 8, 9, 16, 18, 19, 26, 28, 29]);
const TWO_YEARS = 730;
const MIN_SCORE = 55;

function luckyNumberBonus(date: Date): number {
  const day = date.getDate();
  let bonus = 0;
  if (LUCKY_NUMBERS.has(day)) bonus += 12;
  const digits = day.toString().split("").map(Number);
  if (digits.includes(8)) bonus += 5;
  if (digits.includes(6)) bonus += 3;
  if (digits.includes(9)) bonus += 4;
  return bonus;
}

function weekendBonus(date: Date, eventType: EventType): number {
  const dayOfWeek = date.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  switch (eventType) {
    case "wedding":
    case "housewarming":
    case "confession":
      return isWeekend ? 10 : 0;
    case "travel":
    case "moving":
      return isWeekend ? 6 : 0;
    case "business":
    case "promotion":
      return !isWeekend ? 5 : 0;
    case "renovation":
      return !isWeekend ? 3 : 0;
    default:
      return 0;
  }
}

function monthHarmony(date: Date): number {
  const month = date.getMonth() + 1;
  if ([3, 6, 8, 9].includes(month)) return 4;
  if ([1, 4].includes(month)) return 2;
  return 0;
}

export function calculateLuckyDates(
  people: Person[],
  eventType: EventType,
  locale: Locale
): ScoredDate[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const results: ScoredDate[] = [];

  for (let i = 1; i <= TWO_YEARS; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const baseScore = 45;
    const ganzhi = calculateGanzhiScore(date, people);
    const lucky = luckyNumberBonus(date);
    const weekend = weekendBonus(date, eventType);
    const harmony = monthHarmony(date);

    const raw = baseScore + ganzhi + lucky + weekend + harmony;
    const score = Math.max(0, Math.min(100, raw));

    if (score < MIN_SCORE) continue;

    let stars: number;
    let tag: ScoredDate["tag"];
    if (score >= 75) {
      stars = 5;
      tag = "Extremely Lucky";
    } else if (score >= 60) {
      stars = 4;
      tag = "Very Lucky";
    } else {
      stars = 3;
      tag = "Lucky";
    }

    const analysis = generateAnalysis(date, people, eventType, locale);
    results.push({ date, score, stars, tag, analysis });
  }

  return results;
}
