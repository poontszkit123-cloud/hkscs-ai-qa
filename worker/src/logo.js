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
 * 方案 A：查詢資料庫時的「捧書翻頁」動畫 SVG（viewBox 0 0 400 400）
 * - 使用 apple-body-clip-${idSuffix} 與 appendLoadingBubble() 既有去重邏輯相容
 * - 由 CSS .mascot-svg.is-thinking-book 驅動書頁翻動、眼神閱讀掃視與星光飄浮動畫
 */
export function renderApplePhdReadingSvg({ size = 72, idSuffix = 'think-tpl', className = '' } = {}) {
  const clipId = `apple-body-clip-${idSuffix}`;
  const cls = className ? ` class="${className}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}" role="img" aria-label="AI 性博士正在翻書檢索資料庫"${cls}>
  <defs>
    <clipPath id="${clipId}">
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" />
    </clipPath>
  </defs>

  <!-- 底部極簡扁平陰影 -->
  <ellipse class="mascot-shadow mascot-a-shadow" cx="200" cy="364" rx="64" ry="8.5" fill="#ECE6E6" />

  <g class="mascot-a-float">
    <g class="mascot-tilt">
      <!-- 雙腳 -->
      <g stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M 178 314 L 178 353 L 187 353" />
        <path d="M 222 314 L 222 351 L 231 351" />
      </g>

      <!-- 果梗 -->
      <path d="M 206 140 C 212 114, 224 92, 242 82 C 248 79, 254 84, 250 90 C 236 100, 222 118, 214 142 Z" fill="#6B4C35" />

      <!-- 蘋果主體 -->
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="#FFF9F9" />
      <ellipse cx="200" cy="264" rx="88" ry="62" fill="#FDE2E7" clip-path="url(#${clipId})" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="none" stroke="#B82924" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />

      <!-- 經典交叉雙藍絲帶 -->
      <path d="M 42 284 C 95 240, 180 250, 245 234 C 295 222, 330 202, 360 170 C 340 214, 304 238, 248 252 C 182 268, 102 258, 42 284 Z" fill="#49B9DF" />
      <path d="M 44 206 C 104 188, 166 218, 224 244 C 278 268, 322 272, 362 254 C 326 286, 274 286, 214 260 C 156 234, 102 204, 44 206 Z" fill="#82DAF2" />

      <!-- 可愛臉部表情 + 眼鏡 -->
      <ellipse cx="151" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <ellipse cx="249" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <g class="mascot-eyes">
        <circle cx="176" cy="181" r="4.5" fill="#4A3222" />
        <circle cx="224" cy="181" r="4.5" fill="#4A3222" />
      </g>
      <path d="M 194 195 Q 200 203 206 195" stroke="#4A3222" stroke-width="3.6" stroke-linecap="round" fill="none" />
      <g stroke="#26384E" stroke-width="3.6" fill="none" stroke-linecap="round">
        <circle cx="176" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <circle cx="224" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <path d="M 191 181 Q 200 176 209 181" />
        <path d="M 161 179 L 154 177" />
        <path d="M 239 179 L 246 177" />
      </g>
      <path d="M 168 174 L 173 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <path d="M 216 174 L 221 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />

      <!-- 博士方帽 -->
      <g transform="translate(154, 108) rotate(-18)">
        <path d="M -30 4 L -26 24 C -10 31, 10 31, 26 24 L 30 4 Z" fill="#1D2C3F" />
        <polygon points="0,-24 58,2 0,24 -58,2" fill="#2A3F5A" />
        <polygon points="0,-24 58,2 0,0 -58,2" fill="#344E6E" />
        <circle cx="0" cy="0" r="4.5" fill="#F4B942" />
        <g class="mascot-tassel">
          <path d="M 0 0 Q -26 4 -44 18 L -46 42" stroke="#F4B942" stroke-width="3.2" stroke-linecap="round" fill="none" />
          <circle cx="-46" cy="43" r="3.5" fill="#E0A128" />
          <path d="M -49 45 L -52 57 L -40 57 L -43 45 Z" fill="#F4B942" />
        </g>
      </g>

      <!-- 捧在身前的精裝書（x: 112..288, y: 242..328，中脊 x=200） -->
      <g class="mascot-a-book">
        <path d="M 112 252 Q 156 242 200 256 Q 244 242 288 252 L 288 320 Q 244 310 200 326 Q 156 310 112 320 Z" fill="#0D7496" stroke="#084D65" stroke-width="3.2" stroke-linejoin="round" />
        <path d="M 118 255 Q 158 246 200 259 Q 242 246 282 255" fill="none" stroke="#49B9DF" stroke-width="2.5" stroke-linecap="round" />
        <path d="M 118 310 Q 159 300 200 315 Q 241 300 282 310 L 282 317 Q 241 308 200 322 Q 159 308 118 317 Z" fill="#E6DAC6" />
        <path d="M 118 248 Q 159 238 200 252 L 200 315 Q 159 301 118 310 Z" fill="#FFFDF8" stroke="#D5C8B2" stroke-width="2" stroke-linejoin="round" />
        <path d="M 200 252 Q 241 238 282 248 L 282 310 Q 241 301 200 315 Z" fill="#FFFDF8" stroke="#D5C8B2" stroke-width="2" stroke-linejoin="round" />
        <g stroke="#C2D1DF" stroke-width="3" stroke-linecap="round">
          <line x1="132" y1="262" x2="184" y2="266" />
          <line x1="132" y1="274" x2="186" y2="278" />
          <line x1="132" y1="286" x2="180" y2="289" />
          <line x1="132" y1="298" x2="170" y2="300" />
        </g>
        <g stroke="#C2D1DF" stroke-width="3" stroke-linecap="round">
          <line x1="216" y1="266" x2="268" y2="262" />
          <line x1="214" y1="278" x2="268" y2="274" />
          <line x1="220" y1="289" x2="268" y2="286" />
          <line x1="230" y1="300" x2="268" y2="298" />
        </g>
        <path d="M 200 252 L 200 326" stroke="#084D65" stroke-width="4" stroke-linecap="round" />
        <path d="M 200 252 L 200 315" stroke="#D5C8B2" stroke-width="1.5" />

        <!-- 翻頁 1 -->
        <g class="mascot-a-page-flip-1">
          <path d="M 200 252 Q 241 238 281 248 L 281 309 Q 241 300 200 314 Z" fill="#FFFDF8" stroke="#CBBCA4" stroke-width="2.2" stroke-linejoin="round" />
          <g stroke="#B3C6D6" stroke-width="2.8" stroke-linecap="round">
            <line x1="216" y1="266" x2="266" y2="262" />
            <line x1="214" y1="278" x2="266" y2="274" />
            <line x1="220" y1="290" x2="262" y2="286" />
          </g>
          <path class="mascot-a-page-shade-1" d="M 200 252 Q 241 238 281 248 L 281 309 Q 241 300 200 314 Z" fill="#0D7496" />
        </g>

        <!-- 翻頁 2（錯開半拍） -->
        <g class="mascot-a-page-flip-2">
          <path d="M 200 252 Q 241 238 281 248 L 281 309 Q 241 300 200 314 Z" fill="#FFF9EE" stroke="#CBBCA4" stroke-width="2.2" stroke-linejoin="round" />
          <g stroke="#B3C6D6" stroke-width="2.8" stroke-linecap="round">
            <line x1="216" y1="266" x2="266" y2="262" />
            <line x1="214" y1="278" x2="264" y2="275" />
            <line x1="222" y1="290" x2="258" y2="287" />
          </g>
          <path class="mascot-a-page-shade-2" d="M 200 252 Q 241 238 281 248 L 281 309 Q 241 300 200 314 Z" fill="#0D7496" />
        </g>
      </g>

      <!-- 左手扶住左書邊 -->
      <g>
        <path d="M 104 236 Q 94 264 114 284" stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" fill="none" />
        <circle cx="116" cy="284" r="6.2" fill="#6B4C35" />
      </g>

      <!-- 右手配合翻頁輕輕撥動書角 -->
      <g class="mascot-a-right-arm">
        <path d="M 294 234 Q 306 258 288 278" stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" fill="none" />
        <circle cx="286" cy="278" r="6.2" fill="#6B4C35" />
      </g>

      <!-- 兩顆輕盈飄浮的四角星光 -->
      <path class="mascot-a-sparkle-1" d="M 122 224 L 125 233 L 134 236 L 125 239 L 122 248 L 119 239 L 110 236 L 119 233 Z" fill="#49B9DF" />
      <path class="mascot-a-sparkle-2" d="M 278 212 L 280.5 219.5 L 288 222 L 280.5 224.5 L 278 232 L 275.5 224.5 L 268 222 L 275.5 219.5 Z" fill="#F4B942" />
    </g>
  </g>
</svg>`;
}

/**
 * 方案 B：查詢資料庫時的「書櫃找書」動畫 SVG（viewBox 0 0 460 360）
 * - 使用 apple-body-clip-${idSuffix} 與 appendLoadingBubble() 既有去重邏輯相容
 * - 由 CSS .mascot-svg.is-thinking 驅動書本抽出、放大鏡掃視、雙眼搜尋與探身動畫
 */
export function renderApplePhdBookshelfSvg({ width = 92, height = 72, idSuffix = 'think-tpl', className = '' } = {}) {
  const clipId = `apple-body-clip-${idSuffix}`;
  const cls = className ? ` class="${className}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 360" width="${width}" height="${height}" role="img" aria-label="AI 性博士正在書櫃檢索資料庫"${cls}>
  <defs>
    <clipPath id="${clipId}">
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" />
    </clipPath>
  </defs>

  <!-- 地面極簡陰影 -->
  <ellipse class="mascot-shadow" cx="114" cy="332" rx="92" ry="9" fill="#ECE6E6" />
  <ellipse class="mascot-shadow mascot-b-shadow" cx="308" cy="322" rx="58" ry="8" fill="#ECE6E6" />

  <!-- 扁平木質書櫃（x: 18..208, y: 34..326） -->
  <g>
    <rect x="28" y="320" width="16" height="12" rx="3" fill="#8C633E" />
    <rect x="182" y="320" width="16" height="12" rx="3" fill="#8C633E" />
    <rect x="18" y="34" width="190" height="290" rx="10" fill="#C89F74" stroke="#A67B52" stroke-width="4" />
    <rect class="mascot-shelf-back" x="30" y="50" width="166" height="78" rx="4" fill="#EADCC8" />
    <rect class="mascot-shelf-back" x="30" y="142" width="166" height="78" rx="4" fill="#EADCC8" />
    <rect class="mascot-shelf-back" x="30" y="234" width="166" height="76" rx="4" fill="#EADCC8" />
    <rect x="28" y="128" width="170" height="10" rx="2" fill="#A67B52" />
    <rect x="28" y="220" width="170" height="10" rx="2" fill="#A67B52" />

    <!-- 第一層書脊（其中一本會微微探頭） -->
    <g>
      <rect x="38" y="64" width="20" height="64" rx="2.5" fill="#2A3F5A" />
      <rect x="38" y="76" width="20" height="5" fill="#82DAF2" opacity="0.7" />
      <rect x="61" y="72" width="18" height="56" rx="2.5" fill="#B82924" />
      <rect x="61" y="88" width="18" height="4" fill="#FDE2E7" opacity="0.75" />
      <rect x="82" y="62" width="22" height="66" rx="2.5" fill="#F4B942" />
      <rect x="82" y="108" width="22" height="5" fill="#FFF6DF" opacity="0.75" />
      <rect x="107" y="76" width="16" height="52" rx="2.5" fill="#5E9E8A" />
      <g class="mascot-b-top-peek">
        <rect x="126" y="66" width="20" height="62" rx="2.5" fill="#49B9DF" />
        <rect x="126" y="79" width="20" height="5" fill="#FFF9F9" opacity="0.85" />
      </g>
      <rect x="151" y="70" width="24" height="58" rx="2.5" fill="#D9B68C" transform="rotate(9 163 128)" />
    </g>

    <!-- 第二層書脊（含動態抽出書本） -->
    <g>
      <rect x="38" y="156" width="22" height="64" rx="2.5" fill="#5E9E8A" />
      <rect x="38" y="170" width="22" height="5" fill="#E8F5F0" opacity="0.75" />
      <rect x="63" y="164" width="18" height="56" rx="2.5" fill="#D9B68C" />
      <rect x="84" y="154" width="20" height="66" rx="2.5" fill="#2A3F5A" />
      <rect x="84" y="198" width="20" height="5" fill="#F4B942" opacity="0.85" />
      <rect x="107" y="162" width="20" height="58" rx="2.5" fill="#B82924" />
      <rect x="107" y="175" width="20" height="5" fill="#FFF9F9" opacity="0.65" />
      <rect x="130" y="168" width="18" height="52" rx="2.5" fill="#F4B942" />
      <g class="mascot-b-pull-book">
        <rect x="151" y="152" width="26" height="68" rx="3" fill="#49B9DF" stroke="#0D7496" stroke-width="2.5" />
        <rect x="152" y="168" width="24" height="6" fill="#F4B942" />
        <rect x="152" y="198" width="24" height="4" fill="#FFFDF8" opacity="0.85" />
        <path d="M 162 152 L 162 140 L 168 145 L 174 140 L 174 152 Z" fill="#C83228" />
      </g>
    </g>

    <!-- 第三層書脊 -->
    <g>
      <rect x="38" y="248" width="24" height="62" rx="2.5" fill="#B82924" />
      <rect x="38" y="264" width="24" height="5" fill="#FDE2E7" opacity="0.7" />
      <rect x="65" y="256" width="18" height="54" rx="2.5" fill="#49B9DF" />
      <rect x="86" y="244" width="22" height="66" rx="2.5" fill="#D9B68C" />
      <rect x="111" y="252" width="20" height="58" rx="2.5" fill="#2A3F5A" />
      <rect x="111" y="268" width="20" height="5" fill="#82DAF2" opacity="0.7" />
      <rect x="134" y="246" width="20" height="64" rx="2.5" fill="#5E9E8A" />
      <rect x="158" y="258" width="22" height="52" rx="2.5" fill="#F4B942" transform="rotate(-7 169 310)" />
    </g>
  </g>

  <!-- 右側 AI 性博士（等比縮小並向右放置，朝書櫃微探身） -->
  <g transform="translate(155, 22) scale(0.76)">
    <g class="mascot-tilt">
      <!-- 雙腳 -->
      <g stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M 178 314 L 178 353 L 187 353" />
        <path d="M 222 314 L 222 351 L 231 351" />
      </g>

      <!-- 右手拿放大鏡上下掃視 -->
      <g class="mascot-b-right-arm">
        <path d="M 294 212 Q 324 202 336 176" stroke="#6B4C35" stroke-width="7.2" stroke-linecap="round" fill="none" />
        <g transform="translate(338, 170) rotate(-32)">
          <rect x="-4" y="0" width="8" height="28" rx="4" fill="#6B4C35" />
          <circle cx="0" cy="-22" r="24" fill="#FFFFFF" fill-opacity="0.48" stroke="#26384E" stroke-width="6" />
          <path d="M -11 -31 A 15 15 0 0 1 8 -34" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.95" />
        </g>
        <circle cx="336" cy="176" r="6.2" fill="#6B4C35" />
      </g>

      <!-- 果梗 -->
      <path d="M 206 140 C 212 114, 224 92, 242 82 C 248 79, 254 84, 250 90 C 236 100, 222 118, 214 142 Z" fill="#6B4C35" />

      <!-- 蘋果主體 -->
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="#FFF9F9" />
      <ellipse cx="200" cy="264" rx="88" ry="62" fill="#FDE2E7" clip-path="url(#${clipId})" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="none" stroke="#B82924" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />

      <!-- 經典交叉雙藍絲帶 -->
      <path d="M 42 284 C 95 240, 180 250, 245 234 C 295 222, 330 202, 360 170 C 340 214, 304 238, 248 252 C 182 268, 102 258, 42 284 Z" fill="#49B9DF" />
      <path d="M 44 206 C 104 188, 166 218, 224 244 C 278 268, 322 272, 362 254 C 326 286, 274 286, 214 260 C 156 234, 102 204, 44 206 Z" fill="#82DAF2" />

      <!-- 左手伸向書櫃配合抽書 -->
      <g class="mascot-b-left-arm">
        <path d="M 126 226 Q 74 218 28 216" stroke="#6B4C35" stroke-width="7.2" stroke-linecap="round" fill="none" />
        <circle cx="24" cy="216" r="6.8" fill="#6B4C35" />
      </g>

      <!-- 可愛臉部表情 + 眼鏡 -->
      <ellipse cx="151" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <ellipse cx="249" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <g class="mascot-eyes">
        <circle cx="176" cy="181" r="4.5" fill="#4A3222" />
        <circle cx="224" cy="181" r="4.5" fill="#4A3222" />
      </g>
      <path d="M 194 195 Q 200 203 206 195" stroke="#4A3222" stroke-width="3.6" stroke-linecap="round" fill="none" />
      <g stroke="#26384E" stroke-width="3.6" fill="none" stroke-linecap="round">
        <circle cx="176" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <circle cx="224" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <path d="M 191 181 Q 200 176 209 181" />
        <path d="M 161 179 L 154 177" />
        <path d="M 239 179 L 246 177" />
      </g>
      <path d="M 168 174 L 173 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <path d="M 216 174 L 221 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />

      <!-- 博士方帽 -->
      <g transform="translate(154, 108) rotate(-18)">
        <path d="M -30 4 L -26 24 C -10 31, 10 31, 26 24 L 30 4 Z" fill="#1D2C3F" />
        <polygon points="0,-24 58,2 0,24 -58,2" fill="#2A3F5A" />
        <polygon points="0,-24 58,2 0,0 -58,2" fill="#344E6E" />
        <circle cx="0" cy="0" r="4.5" fill="#F4B942" />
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
 * 方案 C：查詢資料庫時的「筆電檢索文獻」動畫 SVG（viewBox 0 0 460 360）
 * - 使用 apple-body-clip-${idSuffix} 與 laptop-screen-clip-${idSuffix}，由 appendLoadingBubble() 自動去重
 * - 由 CSS .mascot-svg.is-thinking-laptop 驅動打字、條目無縫捲動、眼鏡反光與探身動畫
 */
export function renderApplePhdLaptopSvg({ width = 92, height = 72, idSuffix = 'think-tpl', className = '' } = {}) {
  const appleClipId = `apple-body-clip-${idSuffix}`;
  const screenClipId = `laptop-screen-clip-${idSuffix}`;
  const cls = className ? ` class="${className}"` : '';

  const feedBlock = (offsetY) => `<g transform="translate(0, ${offsetY})">
      <rect class="mascot-laptop-row-bg" x="284" y="138" width="126" height="28" rx="5" fill="#FFFFFF" />
      <rect x="291" y="144" width="18" height="16" rx="3" fill="#F4B942" />
      <line x1="316" y1="149" x2="394" y2="149" stroke="#49B9DF" stroke-width="4" stroke-linecap="round" />
      <line class="mascot-laptop-row-line" x1="316" y1="158" x2="376" y2="158" stroke="#B8D2E0" stroke-width="3" stroke-linecap="round" />
      <rect class="mascot-laptop-row-bg" x="284" y="174" width="126" height="28" rx="5" fill="#FFFFFF" />
      <rect x="291" y="180" width="18" height="16" rx="3" fill="#49B9DF" />
      <line x1="316" y1="185" x2="386" y2="185" stroke="#0D7496" stroke-width="4" stroke-linecap="round" />
      <line class="mascot-laptop-row-line" x1="316" y1="194" x2="368" y2="194" stroke="#B8D2E0" stroke-width="3" stroke-linecap="round" />
      <rect class="mascot-laptop-row-bg" x="284" y="210" width="126" height="28" rx="5" fill="#FFFFFF" />
      <rect x="291" y="216" width="18" height="16" rx="3" fill="#C83228" />
      <line x1="316" y1="221" x2="398" y2="221" stroke="#49B9DF" stroke-width="4" stroke-linecap="round" />
      <line class="mascot-laptop-row-line" x1="316" y1="230" x2="380" y2="230" stroke="#B8D2E0" stroke-width="3" stroke-linecap="round" />
    </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 360" width="${width}" height="${height}" role="img" aria-label="AI 性博士正在使用筆電檢索文獻"${cls}>
  <defs>
    <clipPath id="${appleClipId}">
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" />
    </clipPath>
    <clipPath id="${screenClipId}">
      <rect x="277" y="133" width="140" height="101" rx="4" />
    </clipPath>
  </defs>

  <ellipse class="mascot-shadow mascot-c-shadow" cx="162" cy="316" rx="64" ry="8.5" fill="#ECE6E6" />
  <ellipse class="mascot-shadow" cx="344" cy="284" rx="92" ry="8.5" fill="#ECE6E6" />

  <g transform="translate(8, 22) scale(0.76)">
    <g class="mascot-tilt">
      <g stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M 178 314 L 178 353 L 187 353" />
        <path d="M 222 314 L 222 351 L 231 351" />
      </g>
      <g class="mascot-c-right-hand">
        <path d="M 294 218 Q 326 242 352 260" stroke="#6B4C35" stroke-width="7.2" stroke-linecap="round" fill="none" />
        <circle cx="354" cy="260" r="6.5" fill="#6B4C35" />
      </g>
      <path d="M 206 140 C 212 114, 224 92, 242 82 C 248 79, 254 84, 250 90 C 236 100, 222 118, 214 142 Z" fill="#6B4C35" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="#FFF9F9" />
      <ellipse cx="200" cy="264" rx="88" ry="62" fill="#FDE2E7" clip-path="url(#${appleClipId})" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="none" stroke="#B82924" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 42 284 C 95 240, 180 250, 245 234 C 295 222, 330 202, 360 170 C 340 214, 304 238, 248 252 C 182 268, 102 258, 42 284 Z" fill="#49B9DF" />
      <path d="M 44 206 C 104 188, 166 218, 224 244 C 278 268, 322 272, 362 254 C 326 286, 274 286, 214 260 C 156 234, 102 204, 44 206 Z" fill="#82DAF2" />
      <g class="mascot-c-left-hand">
        <path d="M 192 252 Q 238 268 308 262" stroke="#6B4C35" stroke-width="7.2" stroke-linecap="round" fill="none" />
        <circle cx="312" cy="262" r="6.5" fill="#6B4C35" />
      </g>
      <ellipse cx="151" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <ellipse cx="249" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <g class="mascot-eyes">
        <circle cx="176" cy="181" r="4.5" fill="#4A3222" />
        <circle cx="224" cy="181" r="4.5" fill="#4A3222" />
      </g>
      <path d="M 194 195 Q 200 203 206 195" stroke="#4A3222" stroke-width="3.6" stroke-linecap="round" fill="none" />
      <g stroke="#26384E" stroke-width="3.6" fill="none" stroke-linecap="round">
        <circle cx="176" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <circle cx="224" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <path d="M 191 181 Q 200 176 209 181" />
        <path d="M 161 179 L 154 177" />
        <path d="M 239 179 L 246 177" />
      </g>
      <g class="mascot-c-lens-glint">
        <path d="M 168 174 L 173 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
        <path d="M 216 174 L 221 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      </g>
      <g transform="translate(154, 108) rotate(-18)">
        <path d="M -30 4 L -26 24 C -10 31, 10 31, 26 24 L 30 4 Z" fill="#1D2C3F" />
        <polygon points="0,-24 58,2 0,24 -58,2" fill="#2A3F5A" />
        <polygon points="0,-24 58,2 0,0 -58,2" fill="#344E6E" />
        <circle cx="0" cy="0" r="4.5" fill="#F4B942" />
        <g class="mascot-tassel">
          <path d="M 0 0 Q -26 4 -44 18 L -46 42" stroke="#F4B942" stroke-width="3.2" stroke-linecap="round" fill="none" />
          <circle cx="-46" cy="43" r="3.5" fill="#E0A128" />
          <path d="M -49 45 L -52 57 L -40 57 L -43 45 Z" fill="#F4B942" />
        </g>
      </g>
    </g>
  </g>

  <g>
    <rect x="268" y="122" width="158" height="122" rx="10" fill="#26384E" stroke="#1D2C3F" stroke-width="3" />
    <circle cx="347" cy="128" r="2.2" fill="#82DAF2" opacity="0.85" />
    <rect class="mascot-laptop-screen" x="277" y="133" width="140" height="101" rx="4" fill="#EBF8FC" />
    <g clip-path="url(#${screenClipId})">
      <g class="mascot-c-feed-track">
        ${feedBlock(0)}
        ${feedBlock(108)}
      </g>
    </g>
    <path class="mascot-laptop-base" d="M 244 246 L 442 246 L 432 268 Q 428 274 418 274 L 268 274 Q 258 274 254 268 Z" fill="#CBD5E1" stroke="#64748B" stroke-width="2.5" stroke-linejoin="round" />
    <rect class="mascot-laptop-edge" x="270" y="252" width="146" height="9" rx="2.5" fill="#94A3B8" opacity="0.7" />
    <rect class="mascot-laptop-edge" x="322" y="264" width="42" height="5" rx="2.5" fill="#94A3B8" opacity="0.55" />
  </g>
</svg>`;
}

/**
 * 方案 E：查詢資料庫時的「翻查索引檔案盒」動畫 SVG（viewBox 0 0 400 400）
 * - 使用 apple-body-clip-${idSuffix} 與 archive-box-clip-${idSuffix}，由 appendLoadingBubble() 自動去重
 * - 由 CSS .mascot-svg.is-thinking-archive 驅動彩色標籤索引卡抽出、右手翻撥與眼神追蹤動畫
 */
export function renderApplePhdArchiveSvg({ size = 72, idSuffix = 'think-tpl', className = '' } = {}) {
  const appleClipId = `apple-body-clip-${idSuffix}`;
  const boxClipId = `archive-box-clip-${idSuffix}`;
  const cls = className ? ` class="${className}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}" role="img" aria-label="AI 性博士正在翻查索引檔案盒"${cls}>
  <defs>
    <clipPath id="${appleClipId}">
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" />
    </clipPath>
    <clipPath id="${boxClipId}">
      <rect x="110" y="160" width="180" height="96" />
    </clipPath>
  </defs>

  <ellipse class="mascot-shadow mascot-e-shadow" cx="200" cy="364" rx="68" ry="8.5" fill="#ECE6E6" />

  <g class="mascot-e-float">
    <g class="mascot-tilt">
      <g stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M 178 314 L 178 353 L 187 353" />
        <path d="M 222 314 L 222 351 L 231 351" />
      </g>
      <path d="M 206 140 C 212 114, 224 92, 242 82 C 248 79, 254 84, 250 90 C 236 100, 222 118, 214 142 Z" fill="#6B4C35" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="#FFF9F9" />
      <ellipse cx="200" cy="264" rx="88" ry="62" fill="#FDE2E7" clip-path="url(#${appleClipId})" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="none" stroke="#B82924" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 42 284 C 95 240, 180 250, 245 234 C 295 222, 330 202, 360 170 C 340 214, 304 238, 248 252 C 182 268, 102 258, 42 284 Z" fill="#49B9DF" />
      <path d="M 44 206 C 104 188, 166 218, 224 244 C 278 268, 322 272, 362 254 C 326 286, 274 286, 214 260 C 156 234, 102 204, 44 206 Z" fill="#82DAF2" />
      <ellipse cx="151" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <ellipse cx="249" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <g class="mascot-eyes">
        <circle cx="176" cy="181" r="4.5" fill="#4A3222" />
        <circle cx="224" cy="181" r="4.5" fill="#4A3222" />
      </g>
      <path d="M 194 195 Q 200 203 206 195" stroke="#4A3222" stroke-width="3.6" stroke-linecap="round" fill="none" />
      <g stroke="#26384E" stroke-width="3.6" fill="none" stroke-linecap="round">
        <circle cx="176" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <circle cx="224" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <path d="M 191 181 Q 200 176 209 181" />
        <path d="M 161 179 L 154 177" />
        <path d="M 239 179 L 246 177" />
      </g>
      <path d="M 168 174 L 173 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <path d="M 216 174 L 221 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <g transform="translate(154, 108) rotate(-18)">
        <path d="M -30 4 L -26 24 C -10 31, 10 31, 26 24 L 30 4 Z" fill="#1D2C3F" />
        <polygon points="0,-24 58,2 0,24 -58,2" fill="#2A3F5A" />
        <polygon points="0,-24 58,2 0,0 -58,2" fill="#344E6E" />
        <circle cx="0" cy="0" r="4.5" fill="#F4B942" />
        <g class="mascot-tassel">
          <path d="M 0 0 Q -26 4 -44 18 L -46 42" stroke="#F4B942" stroke-width="3.2" stroke-linecap="round" fill="none" />
          <circle cx="-46" cy="43" r="3.5" fill="#E0A128" />
          <path d="M -49 45 L -52 57 L -40 57 L -43 45 Z" fill="#F4B942" />
        </g>
      </g>

      <g>
        <rect x="114" y="236" width="172" height="32" rx="6" fill="#1D2C3F" />
        <g clip-path="url(#${boxClipId})">
          <g>
            <path d="M 124 236 L 124 226 Q 124 222 128 222 L 156 222 Q 160 222 162 226 L 166 236 Z" fill="#F4B942" />
            <rect x="124" y="232" width="144" height="58" rx="4" fill="#FFF9EE" stroke="#E2C78E" stroke-width="2" />
          </g>
          <g class="mascot-e-card-1">
            <path d="M 164 238 L 164 226 Q 164 222 168 222 L 200 222 Q 204 222 206 226 L 210 238 Z" fill="#49B9DF" />
            <rect x="134" y="236" width="136" height="62" rx="5" fill="#FFFDF8" stroke="#49B9DF" stroke-width="2.5" />
            <line x1="148" y1="252" x2="254" y2="252" stroke="#0D7496" stroke-width="3.6" stroke-linecap="round" />
            <line x1="148" y1="264" x2="236" y2="264" stroke="#B8D2E0" stroke-width="3" stroke-linecap="round" />
          </g>
          <g class="mascot-e-card-2">
            <path d="M 218 242 L 218 230 Q 218 226 222 226 L 254 226 Q 258 226 260 230 L 264 242 Z" fill="#C83228" />
            <rect x="142" y="240" width="134" height="62" rx="5" fill="#FFF9F9" stroke="#C83228" stroke-width="2.2" />
            <line x1="156" y1="256" x2="258" y2="256" stroke="#B82924" stroke-width="3.5" stroke-linecap="round" />
            <line x1="156" y1="268" x2="234" y2="268" stroke="#E2B8B8" stroke-width="3" stroke-linecap="round" />
          </g>
        </g>
        <rect x="108" y="252" width="184" height="78" rx="9" fill="#2A3F5A" stroke="#1D2C3F" stroke-width="3.5" />
        <path class="mascot-archive-rim" d="M 114 256 L 286 256" stroke="#49B9DF" stroke-width="4" stroke-linecap="round" />
        <rect x="156" y="270" width="88" height="24" rx="4" fill="#FFFDF8" stroke="#D5C8B2" stroke-width="2" />
        <line x1="170" y1="282" x2="230" y2="282" stroke="#0D7496" stroke-width="3.2" stroke-linecap="round" />
        <path d="M 178 308 L 222 308 Q 226 308 226 312 Q 226 316 222 316 L 178 316 Q 174 316 174 312 Q 174 308 178 308 Z" fill="#F4B942" />
      </g>

      <g>
        <path d="M 104 232 Q 94 250 112 260" stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" fill="none" />
        <circle cx="114" cy="260" r="6.2" fill="#6B4C35" />
      </g>
      <g class="mascot-e-right-arm">
        <path d="M 294 228 Q 308 242 282 252" stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" fill="none" />
        <circle cx="280" cy="252" r="6.2" fill="#6B4C35" />
      </g>
    </g>
  </g>
</svg>`;
}

/**
 * 方案 F：查詢資料庫時的「托腮思考＋靈感小燈泡」動畫 SVG（viewBox 0 0 400 400）
 * - 使用 apple-body-clip-${idSuffix}，由 appendLoadingBubble() 自動去重
 * - 由 CSS .mascot-svg.is-thinking-idea 驅動托腮點頭、思考泡泡與靈感燈泡點亮動畫
 */
export function renderApplePhdIdeaSvg({ size = 72, idSuffix = 'think-tpl', className = '' } = {}) {
  const appleClipId = `apple-body-clip-${idSuffix}`;
  const cls = className ? ` class="${className}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}" role="img" aria-label="AI 性博士正在托腮思考"${cls}>
  <defs>
    <clipPath id="${appleClipId}">
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" />
    </clipPath>
  </defs>

  <ellipse class="mascot-shadow mascot-f-shadow" cx="200" cy="364" rx="58" ry="8" fill="#ECE6E6" />

  <g class="mascot-f-float">
    <g class="mascot-tilt">
      <g stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M 178 314 L 178 353 L 187 353" />
        <path d="M 222 314 L 222 351 L 231 351" />
      </g>
      <g>
        <path d="M 294 208 Q 318 186 336 156" stroke="#6B4C35" stroke-width="6.5" stroke-linecap="round" fill="none" />
        <g transform="translate(340, 147) rotate(-32)">
          <rect x="-26" y="-9" width="52" height="18" rx="4" fill="#FFF6DF" stroke="#D9C398" stroke-width="2.5" />
          <ellipse cx="24" cy="0" rx="4.5" ry="9" fill="#EBD8B2" stroke="#D9C398" stroke-width="2" />
          <ellipse cx="24" cy="0" rx="2" ry="4.5" fill="#C9B082" />
          <rect x="-5" y="-10" width="10" height="20" rx="2" fill="#C83228" />
          <path d="M -2 9 L -7 18 L 0 15 L 4 19 L 4 9 Z" fill="#C83228" />
        </g>
        <circle cx="336" cy="156" r="5" fill="#6B4C35" />
      </g>
      <path d="M 206 140 C 212 114, 224 92, 242 82 C 248 79, 254 84, 250 90 C 236 100, 222 118, 214 142 Z" fill="#6B4C35" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="#FFF9F9" />
      <ellipse cx="200" cy="264" rx="88" ry="62" fill="#FDE2E7" clip-path="url(#${appleClipId})" />
      <path d="M 200 144 C 178 114, 118 112, 98 166 C 78 220, 96 300, 146 318 C 168 326, 188 318, 200 310 C 212 318, 232 326, 254 318 C 304 300, 322 220, 302 166 C 282 112, 222 114, 200 144 Z" fill="none" stroke="#B82924" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 42 284 C 95 240, 180 250, 245 234 C 295 222, 330 202, 360 170 C 340 214, 304 238, 248 252 C 182 268, 102 258, 42 284 Z" fill="#49B9DF" />
      <path d="M 44 206 C 104 188, 166 218, 224 244 C 278 268, 322 272, 362 254 C 326 286, 274 286, 214 260 C 156 234, 102 204, 44 206 Z" fill="#82DAF2" />
      <g class="mascot-f-chin-arm">
        <path d="M 108 238 Q 126 226 168 214" stroke="#6B4C35" stroke-width="6.8" stroke-linecap="round" fill="none" />
        <circle cx="170" cy="213" r="6.4" fill="#6B4C35" />
      </g>
      <ellipse cx="151" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <ellipse cx="249" cy="199" rx="10" ry="6" fill="#F9B4C1" />
      <g class="mascot-eyes">
        <circle cx="176" cy="181" r="4.5" fill="#4A3222" />
        <circle cx="224" cy="181" r="4.5" fill="#4A3222" />
      </g>
      <path d="M 194 195 Q 200 203 206 195" stroke="#4A3222" stroke-width="3.6" stroke-linecap="round" fill="none" />
      <g stroke="#26384E" stroke-width="3.6" fill="none" stroke-linecap="round">
        <circle cx="176" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <circle cx="224" cy="181" r="15" fill="#FFFFFF" fill-opacity="0.28" />
        <path d="M 191 181 Q 200 176 209 181" />
        <path d="M 161 179 L 154 177" />
        <path d="M 239 179 L 246 177" />
      </g>
      <path d="M 168 174 L 173 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <path d="M 216 174 L 221 170" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <g transform="translate(154, 108) rotate(-18)">
        <path d="M -30 4 L -26 24 C -10 31, 10 31, 26 24 L 30 4 Z" fill="#1D2C3F" />
        <polygon points="0,-24 58,2 0,24 -58,2" fill="#2A3F5A" />
        <polygon points="0,-24 58,2 0,0 -58,2" fill="#344E6E" />
        <circle cx="0" cy="0" r="4.5" fill="#F4B942" />
        <g class="mascot-tassel">
          <path d="M 0 0 Q -26 4 -44 18 L -46 42" stroke="#F4B942" stroke-width="3.2" stroke-linecap="round" fill="none" />
          <circle cx="-46" cy="43" r="3.5" fill="#E0A128" />
          <path d="M -49 45 L -52 57 L -40 57 L -43 45 Z" fill="#F4B942" />
        </g>
      </g>
    </g>
  </g>

  <g>
    <circle class="mascot-f-dot-1" cx="272" cy="136" r="5" fill="#82DAF2" />
    <circle class="mascot-f-dot-2" cx="290" cy="116" r="7.5" fill="#49B9DF" />
    <circle class="mascot-f-bulb-glow" cx="322" cy="80" r="42" fill="rgba(250, 204, 21, 0.42)" />
    <g class="mascot-f-bulb-rays" stroke="#F4B942" stroke-width="4" stroke-linecap="round">
      <line x1="322" y1="30" x2="322" y2="41" />
      <line x1="286" y1="45" x2="294" y2="53" />
      <line x1="358" y1="45" x2="350" y2="53" />
      <line x1="274" y1="80" x2="285" y2="80" />
      <line x1="370" y1="80" x2="359" y2="80" />
      <line x1="292" y1="108" x2="299" y2="101" />
    </g>
    <path class="mascot-f-bulb-body" d="M 322 52 C 304 52, 294 64, 294 78 C 294 90, 303 97, 308 106 L 336 106 C 341 97, 350 90, 350 78 C 350 64, 340 52, 322 52 Z" fill="#FFF3C4" stroke="#E0A128" stroke-width="3.2" stroke-linejoin="round" />
    <path d="M 314 104 L 314 86 Q 318 80 322 86 Q 326 80 330 86 L 330 104" fill="none" stroke="#D97706" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M 306 72 A 14 14 0 0 1 317 62" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.9" />
    <rect x="309" y="106" width="26" height="10" rx="3" fill="#475569" />
    <rect x="312" y="117" width="20" height="6" rx="3" fill="#64748B" />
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
