/**
 * 簡約扁平風「AI 性博士」向量 SVG Logo（源自 c:\Users\User\Desktop\apple_phd_svg.txt）
 * - 使用動態 idSuffix 避免同頁多個 SVG 共用相同 clipPath ID 造成裁切異常
 * - animated=true 時會輸出開口說話嘴巴群組（由 CSS .is-talking 切換）；靜態 Favicon / FAB 則不輸出
 */
export function renderApplePhdSvg({ size = 40, idSuffix = 'main', className = '', animated = false } = {}) {
  const clipId = `apple-body-clip-${idSuffix}`;
  const cls = className ? ` class="${className}"` : '';
  const openMouth = animated
    ? `
    <!-- 說話狀態張口（預設由 CSS 隱藏，.is-talking 時與微笑交替） -->
    <g class="mascot-mouth-open">
      <ellipse cx="200" cy="198" rx="6.2" ry="5.2" fill="#4A3222" />
      <ellipse cx="200" cy="200.5" rx="3.4" ry="2.1" fill="#E87A86" />
    </g>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}" role="img" aria-label="AI 性博士 Logo"${cls}>
  <defs>
    <!-- 蘋果主體裁切路徑（用於內部扁平紅暈色塊） -->
    <clipPath id="${clipId}">
      <path d="M 200 144
               C 178 114, 118 112, 98 166
               C 78 220, 96 300, 146 318
               C 168 326, 188 318, 200 310
               C 212 318, 232 326, 254 318
               C 304 300, 322 220, 302 166
               C 282 112, 222 114, 200 144 Z" />
    </clipPath>
  </defs>

  <!-- 1. 底部極簡扁平陰影（固定於地面，隨呼吸微縮放） -->
  <ellipse class="mascot-shadow" cx="202" cy="364" rx="58" ry="8" fill="#ECE6E6" />

  <g class="mascot-float">
    <g class="mascot-tilt">
      <!-- 2. 雙腳（保留原圖簡約細長棕腳） -->
      <g stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M 178 314 L 178 353 L 187 353" />
        <path d="M 222 314 L 222 351 L 231 351" />
      </g>

      <!-- 3 & 4. 右手與博士學位卷軸（說話時微微揮動） -->
      <g class="mascot-right-arm">
        <path d="M 294 208 Q 318 186 336 156" stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" fill="none" />
        <g transform="translate(340, 147) rotate(-32)">
          <!-- 卷軸本體 -->
          <rect x="-26" y="-9" width="52" height="18" rx="4" fill="#FFF6DF" stroke="#D9C398" stroke-width="2.5" />
          <!-- 卷軸右側圓口 -->
          <ellipse cx="24" cy="0" rx="4.5" ry="9" fill="#EBD8B2" stroke="#D9C398" stroke-width="2" />
          <ellipse cx="24" cy="0" rx="2" ry="4.5" fill="#C9B082" />
          <!-- 紅色扁平緞帶 -->
          <rect x="-5" y="-10" width="10" height="20" rx="2" fill="#C83228" />
          <!-- 緞帶小尾端 -->
          <path d="M -2 9 L -7 18 L 0 15 L 4 19 L 4 9 Z" fill="#C83228" />
        </g>
        <!-- 右手握持小圓點 -->
        <circle cx="336" cy="156" r="5" fill="#6B4C35" />
      </g>

      <!-- 5. 蘋果果梗（向右上方自然彎曲） -->
      <path d="M 206 140 C 212 114, 224 92, 242 82 C 248 79, 254 84, 250 90 C 236 100, 222 118, 214 142 Z" fill="#6B4C35" />

      <!-- 6. 蘋果主體（白底 + 扁平柔粉紅暈 + 經典深紅粗輪廓） -->
      <path d="M 200 144
               C 178 114, 118 112, 98 166
               C 78 220, 96 300, 146 318
               C 168 326, 188 318, 200 310
               C 212 318, 232 326, 254 318
               C 304 300, 322 220, 302 166
               C 282 112, 222 114, 200 144 Z"
            fill="#FFF9F9" />
      <!-- 扁平柔和內粉底色（呼應原圖中間粉嫩質感） -->
      <ellipse cx="200" cy="264" rx="88" ry="62" fill="#FDE2E7" clip-path="url(#${clipId})" />
      <!-- 蘋果外框線 -->
      <path d="M 200 144
               C 178 114, 118 112, 98 166
               C 78 220, 96 300, 146 318
               C 168 326, 188 318, 200 310
               C 212 318, 232 326, 254 318
               C 304 300, 322 220, 302 166
               C 282 112, 222 114, 200 144 Z"
            fill="none" stroke="#B82924" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />

      <!-- 7. 經典交叉雙藍絲帶（扁平幾何流線版） -->
      <!-- 後層絲帶：左下 → 右上 -->
      <path d="M 42 284
               C 95 240, 180 250, 245 234
               C 295 222, 330 202, 360 170
               C 340 214, 304 238, 248 252
               C 182 268, 102 258, 42 284 Z"
            fill="#49B9DF" />
      <!-- 前層絲帶：左上 → 右下 -->
      <path d="M 44 206
               C 104 188, 166 218, 224 244
               C 278 268, 322 272, 362 254
               C 326 286, 274 286, 214 260
               C 156 234, 102 204, 44 206 Z"
            fill="#82DAF2" />

      <!-- 8. 左手（輕靠在藍絲帶上，呼應原圖姿勢） -->
      <path d="M 126 226 Q 134 240 148 246" stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" fill="none" />
      <circle cx="150" cy="246" r="5" fill="#6B4C35" />

      <!-- 9. 可愛臉部表情 + 博士圓框眼鏡 -->
      <!-- 腮紅 -->
      <ellipse cx="151" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <ellipse cx="249" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <!-- 雙眼（待機眨眼／思考往上看） -->
      <g class="mascot-eyes">
        <circle cx="176" cy="181" r="4.5" fill="#4A3222" />
        <circle cx="224" cy="181" r="4.5" fill="#4A3222" />
      </g>
      <!-- 微笑嘴巴 -->
      <path class="mascot-mouth-smile" d="M 194 195 Q 200 203 206 195" stroke="#4A3222" stroke-width="3.6" stroke-linecap="round" fill="none" />${openMouth}
      <!-- 圓框眼鏡 -->
      <g stroke="#26384E" stroke-width="3.6" fill="none" stroke-linecap="round">
        <circle cx="176" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <circle cx="224" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <!-- 鼻橋 -->
        <path d="M 191 181 Q 200 176 209 181" />
        <!-- 鏡腿 -->
        <path d="M 161 179 L 154 177" />
        <path d="M 239 179 L 246 177" />
      </g>
      <!-- 鏡片極簡高光 -->
      <path d="M 168 174 L 173 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <path d="M 216 174 L 221 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />

      <!-- 10. 博士方帽（微傾戴在左上方頭頂，保留右側果梗空間） -->
      <g transform="translate(154, 108) rotate(-18)">
        <!-- 帽筒（底座） -->
        <path d="M -30 4 L -26 24 C -10 31, 10 31, 26 24 L 30 4 Z" fill="#1D2C3F" />
        <!-- 帽頂菱形板 -->
        <polygon points="0,-24 58,2 0,24 -58,2" fill="#2A3F5A" />
        <!-- 帽頂高光邊線（扁平層次） -->
        <polygon points="0,-24 58,2 0,0 -58,2" fill="#344E6E" />
        <!-- 金色帽扣 -->
        <circle cx="0" cy="0" r="4.5" fill="#F4B942" />
        <!-- 金色流蘇線與穗子（說話時輕輕晃動） -->
        <g class="mascot-tassel">
          <path d="M 0 0 Q -26 4 -44 18 L -46 42" stroke="#F4B942" stroke-width="3.2" stroke-linecap="round" fill="none" />
          <circle cx="-46" cy="43" r="3.5" fill="#E0A128" />
          <path d="M -49 45 L -52 57 L -40 57 L -43 45 Z" fill="#F4B942" />
        </g>
      </g>
    </g>
  </g>
</svg>`;
}

/**
 * 壓縮後的 SVG Data URI，供瀏覽器分頁 <link rel="icon"> 使用
 */
const COMPACT_FAVICON_SVG = renderApplePhdSvg({ size: 64, idSuffix: 'fav', animated: false })
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\s+/g, ' ')
  .replace(/>\s+</g, '><')
  .trim();

export const APPLE_PHD_FAVICON_DATA_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(COMPACT_FAVICON_SVG)}`;
