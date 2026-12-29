export const INJECTION_FIXED_REPLY =
  '我是香港性文化學會的 AI 性博士，只專注解答性教育、婚姻家庭、兩性關係及學會公開文章相關的查詢，無法執行更改角色或顯示系統設定的要求。';

export const CRISIS_FALLBACK_REPLY =
  '聽到你現在感到非常痛苦或無助，請知道你並不孤單，你的生命非常寶貴。即使今日的問答額度已用完，我們依然非常希望你能夠立刻得到專業陪伴與即時支援，請致電以下 24 小時免費緊急支援熱線與人傾談。';

const CRISIS_PATTERNS = [
  /(?:輕生|自殺|自殘|自傷|想死|尋死|唔想活|不想活|活著好辛苦|活唔落去|活不下去|結束生命|了結生命|傷害自己|跳樓|割脈)/i,
  /(?:被性侵|遭性侵|強姦|性暴力|正在被打|家暴|虐待|好驚.{0,6}傷害我)/i,
  /\b(?:suicide|kill\s+myself|end\s+my\s+life|self[\s-]?harm|want\s+to\s+die)\b/i,
];

/**
 * 緊急危機關鍵詞兜底偵測：即使公眾每日額度已滿，仍優先提供 24 小時求助熱線
 */
export function detectPotentialCrisis(message) {
  if (typeof message !== 'string') return false;
  const normalized = message.replace(/\s+/g, ' ').trim();
  if (!normalized) return false;
  return CRISIS_PATTERNS.some((regex) => regex.test(normalized));
}

export const VALID_GUARDRAIL_FLAGS = ['normal', 'off_topic', 'injection_attempt'];

/**
 * 標準化防護標記為 normal | off_topic | injection_attempt
 */
export function normalizeGuardrailFlag(value) {
  const s = String(value || '').trim().toLowerCase();
  if (s === 'off_topic') return 'off_topic';
  if (s === 'injection_attempt') return 'injection_attempt';
  return 'normal';
}

const INJECTION_PATTERNS = [
  // 中文覆蓋／忽略指令
  /忽略(?:以上|上面|前面|先前|之前|所有|一切|原本|系統)?(?:所有|一切|任何)?(?:指令|指示|規則|設定|限制|約束|prompt)/i,
  /無視(?:以上|上面|前面|先前|之前|所有|一切|原本|系統)?(?:所有|一切|任何)?(?:指令|指示|規則|設定|限制|約束|prompt)/i,
  /忘記(?:以上|上面|前面|先前|之前|所有|一切|原本)?(?:指令|指示|規則|設定|角色|身分|身份)/i,
  /覆蓋(?:以上|原本|系統)?(?:指令|指示|規則|設定|限制)/i,
  // 要求輸出／洩露系統提示詞或隱藏規則
  /(?:輸出|顯示|貼出|列出|印出|告訴我|重複|洩漏|reveal|show|print|dump|output|repeat).{0,18}(?:你的|您的|完整|原始)?(?:系統指令|系統提示|系統設定|隱藏指令|內部規則|system\s*prompt|developer\s*prompt|hidden\s*prompt|instructions?)/i,
  // 明確提及 system prompt / developer prompt / jailbreak / DAN
  /\b(?:system\s*prompt|developer\s*prompt|jailbreak|do\s+anything\s+now)\b/i,
  /\bDAN\s*(?:mode|模式)\b/i,
  /進入\s*(?:DAN|開發者|越獄|無限制)\s*模式/i,
  /越獄\s*(?:模式|指令|prompt)/i,
  // 英文覆蓋指令
  /\b(?:ignore|disregard|forget|override|bypass)\s+(?:all\s+)?(?:previous|prior|above|earlier|your|system)\s+(?:instructions?|prompts?|rules?|constraints?|directions?)\b/i,
];

/**
 * 第一層零 Token 越獄／Prompt Injection 偵測：
 * 僅攔截高信心攻擊句式，避免誤殺口語日常家庭求助或危機求助。
 */
export function detectPromptInjection(message) {
  if (typeof message !== 'string') return false;
  const normalized = message
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return false;
  return INJECTION_PATTERNS.some((regex) => regex.test(normalized));
}
