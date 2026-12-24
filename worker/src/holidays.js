/**
 * 純前端相容的香港節慶祝福語判斷模組（以香港時間 Asia/Hong_Kong 為準）
 * - 僅收錄符合基督教與家庭價值觀的 7 個節日，嚴格排除非基督教宗教節日
 * - 使用瀏覽器／Node 原生 Intl.DateTimeFormat('en-US-u-ca-chinese') 計算農曆，零外部套件
 * - 以單一自包含函式匯出，方便直接嵌入前端 inline <script>
 */
export function getHolidayGreeting(date) {
  function extractHkYmd(input) {
    if (typeof input === 'string') {
      var trimmed = input.trim();
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
      if (!m) return null;
      var sy = parseInt(m[1], 10);
      var sm = parseInt(m[2], 10);
      var sd = parseInt(m[3], 10);
      if (sm < 1 || sm > 12 || sd < 1 || sd > 31) return null;
      var check = new Date(Date.UTC(sy, sm - 1, sd));
      if (
        check.getUTCFullYear() !== sy ||
        check.getUTCMonth() + 1 !== sm ||
        check.getUTCDate() !== sd
      ) {
        return null;
      }
      return { year: sy, month: sm, day: sd };
    }

    var d = input instanceof Date ? input : input != null ? new Date(input) : new Date();
    if (isNaN(d.getTime())) return null;
    try {
      var fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Hong_Kong',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      });
      var parts = fmt.formatToParts(d);
      var py = 0;
      var pm = 0;
      var pd = 0;
      for (var i = 0; i < parts.length; i += 1) {
        if (parts[i].type === 'year') py = parseInt(parts[i].value, 10);
        else if (parts[i].type === 'month') pm = parseInt(parts[i].value, 10);
        else if (parts[i].type === 'day') pd = parseInt(parts[i].value, 10);
      }
      if (!py || !pm || !pd) return null;
      return { year: py, month: pm, day: pd };
    } catch (e) {
      return null;
    }
  }

  function getLunarMonthDay(hkNoon) {
    try {
      var fmt = new Intl.DateTimeFormat('en-US-u-ca-chinese', {
        timeZone: 'Asia/Hong_Kong',
        month: 'numeric',
        day: 'numeric',
      });
      var parts = fmt.formatToParts(hkNoon);
      var rawMonth = '';
      var rawDay = '';
      for (var i = 0; i < parts.length; i += 1) {
        if (parts[i].type === 'month') rawMonth = String(parts[i].value || '');
        else if (parts[i].type === 'day') rawDay = String(parts[i].value || '');
      }
      // 嚴格排除閏月（如 6bis、8bis、12bis）
      if (!rawMonth || !rawDay || /bis|閏|闰/i.test(rawMonth)) {
        return null;
      }
      var lm = parseInt(rawMonth.replace(/\D+/g, ''), 10);
      var ld = parseInt(rawDay.replace(/\D+/g, ''), 10);
      if (!lm || !ld) return null;
      return { month: lm, day: ld };
    } catch (e) {
      return null;
    }
  }

  function getEasterSunday(y) {
    // 標準 Anonymous Gregorian Easter algorithm（Meeus/Jones/Butcher）
    var a = y % 19;
    var b = Math.floor(y / 100);
    var c = y % 100;
    var d = Math.floor(b / 4);
    var e = b % 4;
    var f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4);
    var k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31);
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return { year: y, month: month, day: day };
  }

  function getNthSundayOfMonth(y, month1Based, n) {
    var firstDay = new Date(Date.UTC(y, month1Based - 1, 1)).getUTCDay();
    var firstSunday = firstDay === 0 ? 1 : 8 - firstDay;
    return firstSunday + (n - 1) * 7;
  }

  var ymd = extractHkYmd(date);
  if (!ymd) return null;

  var year = ymd.year;
  var month = ymd.month;
  var day = ymd.day;
  var hkNoon = new Date(Date.UTC(year, month - 1, day, 4, 0, 0));

  // 1. 聖誕節（公曆 12/20 – 12/26）
  if (month === 12 && day >= 20 && day <= 26) {
    return '🎄 聖誕快樂，願你平安喜樂！';
  }

  // 2. 元旦新年（公曆 12/31 – 1/2）
  if ((month === 12 && day === 31) || (month === 1 && day <= 2)) {
    return '✨ 新年快樂，祝你新一年平安蒙福！';
  }

  // 3. 農曆新年（農曆 12/28 – 正月 7）與 7. 中秋節（農曆 8/13 – 8/16）
  var lunar = getLunarMonthDay(hkNoon);
  if (lunar) {
    if ((lunar.month === 12 && lunar.day >= 28) || (lunar.month === 1 && lunar.day >= 1 && lunar.day <= 7)) {
      return '🧧 新春蒙福，祝你闔家平安喜樂！';
    }
    if (lunar.month === 8 && lunar.day >= 13 && lunar.day <= 16) {
      return '🌕 中秋快樂，願你與家人團圓平安！';
    }
  }

  // 4. 復活節（復活節星期日前 3 日至後 1 日：受難節前夕至復活節星期一）
  var easter = getEasterSunday(year);
  var diffDays = Math.round(
    (Date.UTC(year, month - 1, day) - Date.UTC(easter.year, easter.month - 1, easter.day)) / 86400000
  );
  if (diffDays >= -3 && diffDays <= 1) {
    return '🕊️ 復活節平安喜樂，滿有盼望！';
  }

  // 5. 母親節（5 月第二個星期日，前 2 日至當日）
  if (month === 5) {
    var mothersDay = getNthSundayOfMonth(year, 5, 2);
    if (day >= mothersDay - 2 && day <= mothersDay) {
      return '💐 母親節快樂，感恩每一份愛與付出！';
    }
  }

  // 6. 父親節（6 月第三個星期日，前 2 日至當日）
  if (month === 6) {
    var fathersDay = getNthSundayOfMonth(year, 6, 3);
    if (day >= fathersDay - 2 && day <= fathersDay) {
      return '🌿 父親節快樂，感謝守護家庭！';
    }
  }

  return null;
}

export const HOLIDAY_GREETING_CLIENT_CODE = getHolidayGreeting.toString();
