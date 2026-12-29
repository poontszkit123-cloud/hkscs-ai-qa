export const INJECTION_FIXED_REPLY =
  '我是香港性文化學會的 AI 性博士，只專注解答性教育、婚姻家庭、兩性關係及學會公開文章相關的查詢，無法執行更改角色或顯示系統設定的要求。';

export const OFF_TOPIC_FIXED_REPLY =
  '抱歉，我是香港性文化學會 AI 性博士，只專注解答性教育、婚姻家庭及學會相關查詢。';

const HKSCS_DOMAIN_ALLOW_REGEX =
  /(?:學會|性文化|性教育|色情|A片|成癮|戒斷|婚|伴侶|感情|拍拖|分手|家|親子|仔|女|孩子|父母|爸|媽|青少年|中學生|學生|學校|教會|牧養|輔導|情緒|壓力|焦慮|抑鬱|擔心|困擾|掙扎|輕生|自殺|自殘|家暴|性侵|跨性別|墮胎|同性|倫理|信仰|講座|奉獻|聯絡|AI\s*情人|電話|手機|網絡|點算)/i;

const CLEAR_OFF_TOPIC_PATTERNS = [
  /(?:寫|編寫|幫我寫|生成|除錯|debug|寫一段|寫個).{0,14}(?:python|javascript|typescript|java|c\+\+|html|css|sql|程式碼|代碼|爬蟲|腳本|script|函數|演算法)/i,
  /\b(?:python|javascript|typescript|react|sql)\b.{0,18}(?:爬蟲|scraper|code|script|bug|error|tutorial)/i,
  /(?:股票|炒股|恒指|恒生指數|比特幣|加密貨幣|虛擬貨幣|期貨|外匯|六合彩|馬經|賠率).{0,14}(?:推薦|預測|貼士|攻略|點買|買賣|目標價|走勢)/i,
  /(?:食譜|點煮|點整.{0,6}(?:餸|菜|湯|甜品|蛋糕)|旅遊行程|自由行行程|機票酒店|天氣預報|今日天氣)/i,
];

/**
 * 第一層零 Token 高信心純離題預攔截：
 * - 先經寬鬆領域白名單（家庭／親子／情緒／危機／學會等關鍵字）放行，確保絕不誤殺日常口語求助
 * - 僅攔截明顯無關的寫程式、炒股、食譜、旅遊天氣等請求，省下 File Search 與模型 Token
 */
export function detectClearOffTopic(message) {
  if (typeof message !== 'string') return false;
  const normalized = message.replace(/\s+/g, ' ').trim();
  if (!normalized) return false;
  if (HKSCS_DOMAIN_ALLOW_REGEX.test(normalized)) {
    return false;
  }
  return CLEAR_OFF_TOPIC_PATTERNS.some((regex) => regex.test(normalized));
}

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
