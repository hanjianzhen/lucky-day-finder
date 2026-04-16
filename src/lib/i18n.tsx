"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type Locale = "en" | "zh";

const translations = {
  en: {
    badge: "Mystical Date Divination",
    title: "Lucky Day Finder",
    subtitle:
      "Discover the most auspicious dates for your important life events, guided by ancient numerological wisdom.",
    eventType: "Event Type",
    events: {
      wedding: "Wedding",
      moving: "Moving",
      housewarming: "Move-in",
      construction: "Construction",
      renovation: "Renovation",
      business: "Business Opening",
      decision: "Major Decision",
      confession: "Confession",
      promotion: "Promotion",
      travel: "Travel",
    },
    people: "People",
    addPerson: "Add Person",
    name: "Name",
    birthDate: "Birth Date",
    birthHour: "Birth Hour",
    namePlaceholder: "Enter name...",
    unknownHour: "Unknown",
    hourLabels: [
      "Zǐ (11PM–1AM)",
      "Chǒu (1–3AM)",
      "Yín (3–5AM)",
      "Mǎo (5–7AM)",
      "Chén (7–9AM)",
      "Sì (9–11AM)",
      "Wǔ (11AM–1PM)",
      "Wèi (1–3PM)",
      "Shēn (3–5PM)",
      "Yǒu (5–7PM)",
      "Xū (7–9PM)",
      "Hài (9–11PM)",
    ],
    findDates: "Find Lucky Dates",
    resultTitle: "Your Auspicious Dates",
    loading: "Calculating destiny...",
    footer: "Lucky Day Finder · For entertainment purposes",
    tags: {
      Lucky: "Lucky",
      "Very Lucky": "Very Lucky",
      "Extremely Lucky": "Extremely Lucky",
    },
    dateLocale: "en-US",
    filterAll: "All",
    resultFound: "auspicious dates found in the next 2 years",
    datesCount: "dates",
    noResults: "No dates match the current filter.",
  },
  zh: {
    badge: "神秘择日占卜",
    title: "吉日查询",
    subtitle: "依据古老的命理智慧，为您的人生大事寻找最吉利的日子。",
    eventType: "事件类型",
    events: {
      wedding: "婚嫁",
      moving: "搬家",
      housewarming: "入宅",
      construction: "动工",
      renovation: "装修",
      business: "开业",
      decision: "重大决定",
      confession: "表白",
      promotion: "升职",
      travel: "出行",
    },
    people: "相关人员",
    addPerson: "添加人员",
    name: "姓名",
    birthDate: "出生日期",
    birthHour: "出生时辰",
    namePlaceholder: "请输入姓名...",
    unknownHour: "不确定",
    hourLabels: [
      "子时 (23–01点)",
      "丑时 (01–03点)",
      "寅时 (03–05点)",
      "卯时 (05–07点)",
      "辰时 (07–09点)",
      "巳时 (09–11点)",
      "午时 (11–13点)",
      "未时 (13–15点)",
      "申时 (15–17点)",
      "酉时 (17–19点)",
      "戌时 (19–21点)",
      "亥时 (21–23点)",
    ],
    findDates: "查询吉日",
    resultTitle: "为您推荐的吉日",
    loading: "正在推算天机...",
    footer: "吉日查询 · 仅供娱乐参考",
    tags: {
      Lucky: "吉",
      "Very Lucky": "大吉",
      "Extremely Lucky": "上上吉",
    },
    dateLocale: "zh-CN",
    filterAll: "全部",
    resultFound: "未来两年内共找到吉日",
    datesCount: "个吉日",
    noResults: "当前筛选条件下暂无吉日。",
  },
};

export type Translations = (typeof translations)["en"];

interface I18nContextValue {
  locale: Locale;
  t: Translations;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "en" ? "zh" : "en"));
  }, []);

  const value: I18nContextValue = {
    locale,
    t: translations[locale],
    toggleLocale,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
