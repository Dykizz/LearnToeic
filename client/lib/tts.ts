export interface SpeakOptions {
  /** BCP-47 language tag, mặc định "en-US" */
  lang?: string;
  /** 0.1 – 10, mặc định 1 */
  rate?: number;
  /** 0 – 2, mặc định 1 */
  pitch?: number;
  /** 0 – 1, mặc định 1 */
  volume?: number;
}

/**
 * Map từ language code ngắn (dùng trong app) → BCP-47 tag
 * Khớp với LANGUAGES trong constants/vocabulary.ts
 */
export const LANG_CODE_MAP: Record<string, string> = {
  // Châu Á
  en: "en-US",
  "en-gb": "en-GB",
  "en-au": "en-AU",
  vi: "vi-VN",
  ja: "ja-JP",
  ko: "ko-KR",
  zh: "zh-CN",
  "zh-tw": "zh-TW",
  "zh-hk": "zh-HK",
  th: "th-TH",
  id: "id-ID",
  ms: "ms-MY",
  // Châu Âu
  fr: "fr-FR",
  "fr-ca": "fr-CA",
  de: "de-DE",
  es: "es-ES",
  "es-mx": "es-MX",
  it: "it-IT",
  pt: "pt-BR",
  "pt-pt": "pt-PT",
  ru: "ru-RU",
  nl: "nl-NL",
  pl: "pl-PL",
  sv: "sv-SE",
  da: "da-DK",
  fi: "fi-FI",
  nb: "nb-NO",
  // Trung Đông
  ar: "ar-SA",
  he: "he-IL",
  tr: "tr-TR",
  // Nam Á
  hi: "hi-IN",
  bn: "bn-BD",
};

export function isSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function cancel(): void {
  if (!isSupported()) return;
  window.speechSynthesis.cancel();
}

export function speak(text: string, options: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!isSupported()) {
      reject(new Error("SpeechSynthesis is not supported in this browser."));
      return;
    }

    // Dừng bất kỳ câu nào đang phát
    window.speechSynthesis.cancel();

    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = options.lang ?? "en-US";
    utt.rate = options.rate ?? 1;
    utt.pitch = options.pitch ?? 1;
    utt.volume = options.volume ?? 1;

    utt.onend = () => resolve();
    utt.onerror = (e) => {
      // "interrupted" xảy ra khi cancel() được gọi — không cần báo lỗi
      // "not-allowed" xảy ra khi trình duyệt chặn autoplay (chưa có user gesture)
      if (e.error === "interrupted" || e.error === "not-allowed") {
        resolve();
      } else {
        reject(new Error(`SpeechSynthesisError: ${e.error}`));
      }
    };

    window.speechSynthesis.speak(utt);
  });
}

export function speakByLang(
  text: string,
  langCode: string,
  options: Omit<SpeakOptions, "lang"> = {},
): Promise<void> {
  const bcp47 = LANG_CODE_MAP[langCode.toLowerCase()] ?? langCode;
  return speak(text, { ...options, lang: bcp47 });
}

/** Phát từ tiếng Anh Mỹ (rate mặc định 0.9 để dễ nghe) */
export const speakEnglish = (text: string, rate = 0.9) =>
  speak(text, { lang: "en-US", rate });

/** Phát tiếng Việt */
export const speakVietnamese = (text: string) => speak(text, { lang: "vi-VN" });
