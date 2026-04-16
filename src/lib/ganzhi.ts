import type { Locale } from "@/lib/i18n";
import type { Person, EventType, PersonAnalysis, DateAnalysis } from "@/types";

// ─── 天干 Heavenly Stems ────────────────────────────────────────────

const TIAN_GAN_ZH = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const TIAN_GAN_EN = ["Jiǎ", "Yǐ", "Bǐng", "Dīng", "Wù", "Jǐ", "Gēng", "Xīn", "Rén", "Guǐ"];

// ─── 地支 Earthly Branches ──────────────────────────────────────────

const DI_ZHI_ZH = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const DI_ZHI_EN = ["Zǐ", "Chǒu", "Yín", "Mǎo", "Chén", "Sì", "Wǔ", "Wèi", "Shēn", "Yǒu", "Xū", "Hài"];

// ─── 生肖 Zodiac ────────────────────────────────────────────────────

const SHENG_XIAO_ZH = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"];
const SHENG_XIAO_EN = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];

// ─── 五行 Five Elements ─────────────────────────────────────────────
// 0=木(Wood) 1=火(Fire) 2=土(Earth) 3=金(Metal) 4=水(Water)

const WU_XING_ZH = ["木", "火", "土", "金", "水"];
const WU_XING_EN = ["Wood", "Fire", "Earth", "Metal", "Water"];

// 天干 → 五行: 甲乙→木 丙丁→火 戊己→土 庚辛→金 壬癸→水
const STEM_TO_ELEMENT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];

// 地支 → 五行: 子→水 丑→土 寅→木 卯→木 辰→土 巳→火 午→火 未→土 申→金 酉→金 戌→土 亥→水
const BRANCH_TO_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

// ─── 地支关系 Branch Relations ──────────────────────────────────────

// 六合 (harmonious pairs)
const LIU_HE: [number, number][] = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];

// 相冲 (clashing pairs)
const XIANG_CHONG: [number, number][] = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];

// 三合局 (triple harmony groups)
const SAN_HE: number[][] = [[0, 4, 8], [2, 6, 10], [5, 9, 1], [11, 3, 7]];

// ─── Julian Day Number ──────────────────────────────────────────────

function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

// ─── Pillar Calculation ─────────────────────────────────────────────

function yearStemIndex(year: number): number {
  return ((year - 4) % 10 + 10) % 10;
}

function yearBranchIndex(year: number): number {
  return ((year - 4) % 12 + 12) % 12;
}

function dayStemIndex(date: Date): number {
  const jdn = julianDayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return ((jdn + 9) % 10 + 10) % 10;
}

function dayBranchIndex(date: Date): number {
  const jdn = julianDayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return ((jdn + 1) % 12 + 12) % 12;
}

// 时柱天干 = (日干序号 % 5) * 2 + 时辰地支序号) % 10
function hourStemFromDayStem(dayStem: number, hourBranch: number): number {
  return ((dayStem % 5) * 2 + hourBranch) % 10;
}

// ─── Five Element Relations ─────────────────────────────────────────
// 相生: 木→火→土→金→水→木   (a+1)%5 === b means a generates b
// 相克: 木→土→水→火→金→木   (a+2)%5 === b means a overcomes b

type ElementRelation = "generate" | "generated" | "same" | "overcome" | "overcome_by";

function getElementRelation(personEl: number, dayEl: number): ElementRelation {
  if (personEl === dayEl) return "same";
  if ((personEl + 1) % 5 === dayEl) return "generate";
  if ((dayEl + 1) % 5 === personEl) return "generated";
  if ((personEl + 2) % 5 === dayEl) return "overcome";
  return "overcome_by";
}

// ─── Branch Relation Checks ─────────────────────────────────────────

function pairMatches(pairs: [number, number][], a: number, b: number): boolean {
  return pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

function inSanHe(a: number, b: number): boolean {
  return SAN_HE.some((group) => group.includes(a) && group.includes(b));
}

// ─── Scoring ────────────────────────────────────────────────────────

function elementScoreValue(relation: ElementRelation): number {
  switch (relation) {
    case "generated":   return 10;
    case "generate":    return 6;
    case "same":        return 5;
    case "overcome":    return 2;
    case "overcome_by": return -6;
  }
}

function branchScoreValue(personBranch: number, dayBranch: number): number {
  if (pairMatches(LIU_HE, personBranch, dayBranch)) return 8;
  if (inSanHe(personBranch, dayBranch)) return 5;
  if (pairMatches(XIANG_CHONG, personBranch, dayBranch)) return -10;
  return 0;
}

export function calculateGanzhiScore(date: Date, people: Person[]): number {
  const dsi = dayStemIndex(date);
  const dbi = dayBranchIndex(date);
  const dayEl = STEM_TO_ELEMENT[dsi];
  let score = 0;

  for (const person of people) {
    const birthYear = new Date(person.birthDate).getFullYear();
    const ysi = yearStemIndex(birthYear);
    const ybi = yearBranchIndex(birthYear);
    const personEl = STEM_TO_ELEMENT[ysi];

    score += elementScoreValue(getElementRelation(personEl, dayEl));
    score += branchScoreValue(ybi, dbi);

    if (person.birthHour !== "") {
      const hourBranch = parseInt(person.birthHour, 10);
      const birthDate = new Date(person.birthDate);
      const birthDayStem = dayStemIndex(birthDate);
      const hourStem = hourStemFromDayStem(birthDayStem, hourBranch);
      const hourEl = STEM_TO_ELEMENT[hourStem];

      score += Math.round(elementScoreValue(getElementRelation(hourEl, dayEl)) * 0.5);
      score += Math.round(branchScoreValue(hourBranch, dbi) * 0.5);
    }
  }

  return score;
}

// ─── Text Generation (Chinese) ──────────────────────────────────────

const DAY_ELEMENT_DESC_ZH = ["木气生发，万物萌动", "火气炎上，光明正大", "土气厚重，承载万物", "金气清肃，刚健有力", "水气润泽，智慧流通"];

function relationDescZh(personEl: number, dayEl: number, relation: ElementRelation): string {
  const pe = WU_XING_ZH[personEl];
  const de = WU_XING_ZH[dayEl];
  switch (relation) {
    case "generate":    return `${pe}生${de}，精力外放，气运流转`;
    case "generated":   return `${de}生${pe}，天运垂青，万事顺遂`;
    case "same":        return `同属${pe}，气场相融，心意相通`;
    case "overcome":    return `${pe}克${de}，气势刚健，利于开拓`;
    case "overcome_by": return `${de}克${pe}，宜守不宜攻，谨慎为上`;
  }
}

function branchDescZh(name: string, ybi: number, dbi: number): string | null {
  const pb = DI_ZHI_ZH[ybi];
  const db = DI_ZHI_ZH[dbi];
  if (pairMatches(LIU_HE, ybi, dbi))
    return `日支${db}与${name}年支${pb}六合，天地和谐，事半功倍`;
  if (inSanHe(ybi, dbi))
    return `日支${db}与${name}年支${pb}三合，气运贯通，诸事顺遂`;
  if (pairMatches(XIANG_CHONG, ybi, dbi))
    return `日支${db}与${name}年支${pb}相冲，宜择时化解，慎重行事`;
  return null;
}

function hourAnalysisZh(
  name: string,
  hourStem: number,
  hourBranch: number,
  dayEl: number,
  dbi: number
): string {
  const hgz = `${TIAN_GAN_ZH[hourStem]}${DI_ZHI_ZH[hourBranch]}`;
  const hourEl = STEM_TO_ELEMENT[hourStem];
  const elName = WU_XING_ZH[hourEl];
  const relation = getElementRelation(hourEl, dayEl);
  const relDesc = relationDescZh(hourEl, dayEl, relation);

  let text = `时柱${hgz}（${elName}命）·${relDesc}`;

  if (pairMatches(LIU_HE, hourBranch, dbi))
    text += `；时支${DI_ZHI_ZH[hourBranch]}与日支${DI_ZHI_ZH[dbi]}六合，时运相合`;
  else if (inSanHe(hourBranch, dbi))
    text += `；时支${DI_ZHI_ZH[hourBranch]}与日支${DI_ZHI_ZH[dbi]}三合，时运亨通`;
  else if (pairMatches(XIANG_CHONG, hourBranch, dbi))
    text += `；时支${DI_ZHI_ZH[hourBranch]}与日支${DI_ZHI_ZH[dbi]}相冲，此时宜慎`;

  return text;
}

// ─── Text Generation (English) ──────────────────────────────────────

const DAY_ELEMENT_DESC_EN = [
  "Wood energy flourishes — growth and renewal",
  "Fire energy rises — brightness and vitality",
  "Earth energy grounds — stability and support",
  "Metal energy purifies — strength and clarity",
  "Water energy flows — wisdom and adaptability",
];

function relationDescEn(personEl: number, dayEl: number, relation: ElementRelation): string {
  const pe = WU_XING_EN[personEl];
  const de = WU_XING_EN[dayEl];
  switch (relation) {
    case "generate":    return `${pe} nourishes ${de} — energy radiates outward, fortune flows`;
    case "generated":   return `${de} nourishes ${pe} — heaven lends its favor, all things prosper`;
    case "same":        return `Shared ${pe} element — energies resonate, hearts align`;
    case "overcome":    return `${pe} tempers ${de} — bold energy, initiative favored`;
    case "overcome_by": return `${de} tempers ${pe} — patience and prudence advised`;
  }
}

function branchDescEn(name: string, ybi: number, dbi: number): string | null {
  const pb = DI_ZHI_EN[ybi];
  const db = DI_ZHI_EN[dbi];
  if (pairMatches(LIU_HE, ybi, dbi))
    return `Day branch ${db} harmonizes (六合) with ${name}'s ${pb} — heaven and earth align`;
  if (inSanHe(ybi, dbi))
    return `Day branch ${db} forms a triple harmony (三合) with ${name}'s ${pb} — fortune converges`;
  if (pairMatches(XIANG_CHONG, ybi, dbi))
    return `Day branch ${db} clashes (相冲) with ${name}'s ${pb} — care and timing needed`;
  return null;
}

function hourAnalysisEn(
  name: string,
  hourStem: number,
  hourBranch: number,
  dayEl: number,
  dbi: number
): string {
  const hgz = `${TIAN_GAN_EN[hourStem]}-${DI_ZHI_EN[hourBranch]}`;
  const hourEl = STEM_TO_ELEMENT[hourStem];
  const elName = WU_XING_EN[hourEl];
  const relation = getElementRelation(hourEl, dayEl);
  const relDesc = relationDescEn(hourEl, dayEl, relation);

  let text = `Hour pillar ${hgz} (${elName}) · ${relDesc}`;

  if (pairMatches(LIU_HE, hourBranch, dbi))
    text += `; hour branch ${DI_ZHI_EN[hourBranch]} harmonizes with day branch ${DI_ZHI_EN[dbi]}`;
  else if (inSanHe(hourBranch, dbi))
    text += `; hour branch ${DI_ZHI_EN[hourBranch]} forms triple harmony with day branch ${DI_ZHI_EN[dbi]}`;
  else if (pairMatches(XIANG_CHONG, hourBranch, dbi))
    text += `; hour branch ${DI_ZHI_EN[hourBranch]} clashes with day branch ${DI_ZHI_EN[dbi]} — caution advised`;

  return text;
}

// ─── Event Conclusions ──────────────────────────────────────────────

const CONCLUSIONS_ZH: Record<EventType, string[]> = {
  wedding:      ["天作之合，宜嫁娶，琴瑟和鸣，百年好合。", "良辰美景，宜结良缘，鸾凤和鸣，永结同心。", "龙凤呈祥，宜婚嫁，佳偶天成，福泽绵长。"],
  moving:       ["紫气东来，宜乔迁，安居乐业，根深叶茂。", "瑞气盈门，宜搬迁，福地福人，万事亨通。", "吉星高照，宜迁居，鸿运当头，家宅安宁。"],
  housewarming: ["宅门纳福，宜入宅，紫气盈门，阖家安康。", "福星临门，宜入新居，气场祥和，家运昌隆。", "瑞气凝聚，宜安宅，家宅兴旺，诸邪不侵。"],
  construction: ["坚如磐石，宜动工，基业永固，百年不衰。", "地利人和，宜破土，龙脉汇聚，万象更新。", "气贯长虹，宜开工，天时地利，大吉大利。"],
  renovation:   ["焕然一新，宜装修，妙手天成，雅居可期。", "匠心独运，宜修缮，气象更新，居所生辉。", "鸿运加持，宜动土装饰，旧貌换新颜，福运自来。"],
  business:     ["财星高照，宜开业，财源广进，日进斗金。", "鸿运当头，宜开张，紫气临门，生意兴隆。", "天时地利，宜开市，八方来财，繁荣昌盛。"],
  decision:     ["天机已定，宜决断，当机立断，前路光明。", "紫微星动，宜定夺，明辨是非，大道可期。", "运势正旺，宜做重大抉择，拨云见日，豁然开朗。"],
  confession:   ["桃花星动，宜表白，情意绵绵，两情相悦。", "鸾凤和鸣，宜诉衷情，缘分天定，心心相印。", "月老牵线，宜表心意，情投意合，佳缘可成。"],
  promotion:    ["文昌星耀，宜求晋升，步步高升，前程似锦。", "贵人扶持，宜谋升迁，才华尽显，飞黄腾达。", "紫微高照，宜进取，龙门一跃，功成名就。"],
  travel:       ["驿马星动，宜出行，一路顺风，逢凶化吉。", "天马行空，宜远行，行程顺遂，平安如意。", "贵人同行，宜启程，沿途有福，满载而归。"],
};

const CONCLUSIONS_EN: Record<EventType, string[]> = {
  wedding:      ["Heaven blesses this union — an ideal day for marriage and eternal harmony.", "Stars align for love — a perfect day to exchange vows and begin anew.", "Dragon and Phoenix bring joy — a blessed day for a lifelong bond."],
  moving:       ["Auspicious energy flows — a wonderful day to settle into a new home.", "Fortune enters the threshold — a perfect day for a fresh start.", "Lucky stars guide the way — an ideal day to plant new roots."],
  housewarming: ["Fortune greets the door — a perfect day to settle into your new home.", "Blessings fill the new residence — harmony and prosperity await within.", "Auspicious energy gathers — an ideal day to make a house your home."],
  construction: ["Solid as bedrock — an excellent day to lay foundations that endure.", "Earth and heaven converge — a strong day to break ground with confidence.", "Energy flows through the land — all building endeavors will prosper."],
  renovation:   ["A fresh chapter begins — an excellent day for renovation and renewal.", "Creative energy is strong — craftsmanship will shine on this day.", "Fortune favors transformation — a perfect day to reshape your space."],
  business:     ["Fortune stars shine — a prime day for a grand opening and lasting success.", "Prosperity rides high — golden opportunities await at your doorstep.", "Heaven and earth align — wealth and abundance flow through the door."],
  decision:     ["Clarity prevails — an ideal day to make life-changing decisions with confidence.", "The stars illuminate the path — trust your judgment and decide boldly.", "Cosmic wisdom flows — a powerful day for decisive action and clear vision."],
  confession:   ["Love is in the stars — a beautiful day to speak from the heart.", "Romance blossoms — the heavens smile upon honest declarations of love.", "Hearts align under lucky stars — courage meets destiny on this day."],
  promotion:    ["Career stars shine bright — an auspicious day to seek advancement.", "Noble forces support your rise — ambition and fortune walk hand in hand.", "The dragon gate opens — a powerful day for professional breakthroughs."],
  travel:       ["The travel star ascends — a smooth journey and safe passage await.", "Fortune rides the wind — an ideal day to embark on new adventures.", "Lucky companions on the road — blessings follow every step of the way."],
};

// ─── Public: Generate Analysis ──────────────────────────────────────

export function generateAnalysis(
  date: Date,
  people: Person[],
  eventType: EventType,
  locale: Locale
): DateAnalysis {
  const dsi = dayStemIndex(date);
  const dbi = dayBranchIndex(date);
  const dayEl = STEM_TO_ELEMENT[dsi];
  const isZh = locale === "zh";

  const dayPillar = isZh
    ? `${TIAN_GAN_ZH[dsi]}${DI_ZHI_ZH[dbi]}日`
    : `${TIAN_GAN_EN[dsi]}-${DI_ZHI_EN[dbi]} Day`;

  const dayElement = isZh ? DAY_ELEMENT_DESC_ZH[dayEl] : DAY_ELEMENT_DESC_EN[dayEl];

  const peopleAnalysis: PersonAnalysis[] = [];

  for (const person of people) {
    const birthYear = new Date(person.birthDate).getFullYear();
    const ysi = yearStemIndex(birthYear);
    const ybi = yearBranchIndex(birthYear);
    const personEl = STEM_TO_ELEMENT[ysi];
    const relation = getElementRelation(personEl, dayEl);
    const name = person.name || (isZh ? "此人" : "Person");

    let main: string;
    if (isZh) {
      const yearGZ = `${TIAN_GAN_ZH[ysi]}${DI_ZHI_ZH[ybi]}`;
      const zodiac = SHENG_XIAO_ZH[ybi];
      const elName = WU_XING_ZH[personEl];
      main = `${name}（${yearGZ}年·属${zodiac}·${elName}命）：${relationDescZh(personEl, dayEl, relation)}`;
    } else {
      const yearGZ = `${TIAN_GAN_EN[ysi]}-${DI_ZHI_EN[ybi]}`;
      const zodiac = SHENG_XIAO_EN[ybi];
      const elName = WU_XING_EN[personEl];
      main = `${name} (${yearGZ} · ${zodiac} · ${elName}): ${relationDescEn(personEl, dayEl, relation)}`;
    }

    const branch = isZh
      ? branchDescZh(name, ybi, dbi)
      : branchDescEn(name, ybi, dbi);

    let hour: string | undefined;
    if (person.birthHour !== "") {
      const hourBranch = parseInt(person.birthHour, 10);
      const birthDate = new Date(person.birthDate);
      const birthDayStem = dayStemIndex(birthDate);
      const hourStem = hourStemFromDayStem(birthDayStem, hourBranch);

      hour = isZh
        ? hourAnalysisZh(name, hourStem, hourBranch, dayEl, dbi)
        : hourAnalysisEn(name, hourStem, hourBranch, dayEl, dbi);
    }

    peopleAnalysis.push({ main, branch: branch ?? undefined, hour });
  }

  const conclusions = isZh ? CONCLUSIONS_ZH[eventType] : CONCLUSIONS_EN[eventType];
  const idx = (date.getDate() + date.getMonth()) % conclusions.length;

  return { dayPillar, dayElement, people: peopleAnalysis, conclusion: conclusions[idx] };
}
