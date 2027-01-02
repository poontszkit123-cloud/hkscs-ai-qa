export const USD_TO_HKD = 7.8;

export const MODEL_PRICING_USD_PER_1M = {
  'gemini-3.5-flash-lite': { input: 0.30, output: 2.50 },
  'gemini-3.1-flash-lite': { input: 0.25, output: 1.50 },
  'gemini-2.5-flash-lite': { input: 0.10, output: 0.40 },
  'gemini-3.8-flash': { input: 0.50, output: 3.00 },
  'gemini-3.5-flash': { input: 0.50, output: 3.00 },
  'gemini-helium': { input: 0.50, output: 3.00 },
};

const DEFAULT_MODEL_PRICING = MODEL_PRICING_USD_PER_1M['gemini-3.5-flash-lite'];

/**
 * 依據模型名稱取得每 1M Tokens 的估算單價（USD，按付費標準估算）。
 * 零 Token 防護攔截或未知空值回傳免費。
 */
export function getModelPricing(modelName) {
  const raw = String(modelName || '').trim().toLowerCase();
  if (!raw || raw.startsWith('guardrail:')) {
    return { input: 0, output: 0, isFree: true };
  }
  const normalized = raw.replace(/^models\//, '');
  if (Object.prototype.hasOwnProperty.call(MODEL_PRICING_USD_PER_1M, normalized)) {
    return { ...MODEL_PRICING_USD_PER_1M[normalized], isFree: false };
  }
  for (const [key, pricing] of Object.entries(MODEL_PRICING_USD_PER_1M)) {
    if (normalized.startsWith(key)) {
      return { ...pricing, isFree: false };
    }
  }
  return { ...DEFAULT_MODEL_PRICING, isFree: false };
}

/**
 * 估算單筆或累計問答的 Token 費用（USD 與 HKD）
 */
export function estimateTokenCost({ inputTokens = 0, outputTokens = 0, model = '' } = {}) {
  const inp = Math.max(0, Number(inputTokens) || 0);
  const out = Math.max(0, Number(outputTokens) || 0);
  const pricing = getModelPricing(model);
  const usd = (inp / 1_000_000) * pricing.input + (out / 1_000_000) * pricing.output;
  const hkd = usd * USD_TO_HKD;
  return { usd, hkd, pricing };
}

/**
 * 格式化港幣估算費用顯示文字
 */
export function formatHkdCost(hkd) {
  const val = Number(hkd) || 0;
  if (val <= 0) return 'HK$0';
  if (val < 0.0001) return '< HK$0.0001';
  if (val < 0.01) return `≈ HK$${val.toFixed(4)}`;
  if (val < 1) return `≈ HK$${val.toFixed(3)}`;
  return `≈ HK$${val.toFixed(2)}`;
}
