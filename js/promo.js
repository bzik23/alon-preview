/* פופאפ כניסה - סדנת "7 המפתחות לאהבה ולזוגיות בריאה" (עד 30/11/2026)
 *
 * קובץ עצמאי בכוונה: site.js יושב במטמון שנה (?v=6), ולכן הפופאפ לא נכנס
 * לתוכו - כך העלאה והסרה נוגעות רק בקובץ הזה, בתמונה, ובשורת <script> אחת
 * בכל עמוד. כל העיצוב מוזרק מכאן, בלי שינוי ב-style.css.
 *
 * התנהגות:
 *  - נפתח ~2.5 שניות אחרי הכניסה, פעם אחת לכל גולש (localStorage).
 *  - כבה מעצמו ב-PROMO_UNTIL.
 *  - לא נפתח בעמוד הסדנאות עצמו (לשם הוא מקשר).
 *  - מחליף את פופאפ היציאה הישן של הסמינר: מסמן אותו כ"כבר נראה", כדי
 *    שגולש לא יקבל שני פופאפים. ה-CTA של הסמינר בעמוד הסדנאות לא נפגע.
 *    🔴 לכן הסקריפט הזה חייב להיטען *לפני* site.js.
 *  - ?promo=demo פותח מיד בלי לסמן; ?promo=reset מנקה את הסימון.
 */
(function () {
  'use strict';

  // נסגר בסוף 30/11, יום לפני הסדנה (1.12)
  var PROMO_UNTIL = '2026-11-30T23:59:59';
  // המפתח קבוע ולא נגזר מהתאריך: מי שכבר ראה את הפופאפ לא יקבל אותו שוב בגלל שינוי מועד
  var PROMO_KEY = 'alon-promo-2026-12-31';
  var TARGET = 'workshops';
  var IMG = 'assets/popup-seminar-dec.jpg';
  // מפתח "פעם אחת" של פופאפ היציאה הישן (site.js: 'alon-seminar-exit-' + data-until)
  var OLD_EXIT_KEY = 'alon-seminar-exit-2026-12-01T18:00';

  var qs = location.search;
  var demo = /[?&]promo=demo(&|$)/.test(qs);
  var live = new Date() < new Date(PROMO_UNTIL);

  function store(fn) { try { return fn(window.localStorage); } catch (e) { return null; } }

  if (/[?&]promo=reset(&|$)/.test(qs)) store(function (s) { s.removeItem(PROMO_KEY); });

  // הפופאפ החדש מחליף את הישן - גם אחרי שהחדש נסגר, הישן לא חוזר ב-1.12
  store(function (s) { s.setItem(OLD_EXIT_KEY, '1'); });

  var onTarget = /\/workshops(\.html)?\/?$/.test(location.pathname);
  // דפדפן שחוסם אחסון נספר כ"כבר ראה", אחרת היה קופץ בכל טעינה
  var seen = store(function (s) { return s.getItem(PROMO_KEY) === '1'; });
  if (seen === null) seen = true;

  if (!demo && (!live || onTarget || seen)) return;

  var CSS =
    '.promo-pop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;' +
    'padding:16px;background:rgba(43,22,38,.55);opacity:0;transition:opacity .25s ease}' +
    '.promo-pop.open{opacity:1}' +
    '.promo-card{position:relative;width:min(520px,92vw,86vh);aspect-ratio:1080/1079;border-radius:3%;' +
    'overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35);transform:translateY(12px) scale(.97);' +
    'transition:transform .3s cubic-bezier(.2,.8,.2,1)}' +
    '.promo-pop.open .promo-card{transform:none}' +
    '.promo-link{display:block;width:100%;height:100%}' +
    '.promo-link img{display:block;width:100%;height:100%;object-fit:cover}' +
    '.promo-card:focus{outline:none}' +
    '.promo-link:focus-visible{outline:3px solid #fff;outline-offset:-6px}' +
    /* כפתור סגירה אמיתי, שקוף, מונח בדיוק מעל ה-✕ שמצויר בתמונה */
    '.promo-x{position:absolute;left:0;top:0;width:9.5%;aspect-ratio:1;margin:0;padding:0;border:0;' +
    'background:transparent;cursor:pointer;border-radius:50%}' +
    '.promo-x:hover{background:rgba(0,0,0,.06)}' +
    '.promo-x:focus-visible{outline:3px solid #8a3b63;outline-offset:-4px}' +
    'body.promo-lock{overflow:hidden}' +
    '@media (prefers-reduced-motion:reduce){.promo-pop,.promo-card{transition:none}}';

  function build() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    var wrap = document.createElement('div');
    wrap.className = 'promo-pop';
    wrap.innerHTML =
      '<div class="promo-card" role="dialog" aria-modal="true" tabindex="-1" aria-label="סדנת 7 המפתחות לאהבה ולזוגיות בריאה">' +
        '<a class="promo-link" href="' + TARGET + '">' +
          '<img src="' + IMG + '" width="1080" height="1079" alt="סדנה חווייתית ברחובות: אהבה זה לא רק מזל, יש דברים שאפשר ללמוד. ' +
          '7 המפתחות לאהבה ולזוגיות בריאה, יום שלישי 1.12 ברחובות, לזוגות וליחידים, בהנחיית אלון שמש ומירי דרורי. ' +
          'לפרטים נוספים והרשמה">' +
        '</a>' +
        '<button type="button" class="promo-x" aria-label="סגירת החלון"></button>' +
      '</div>';
    return wrap;
  }

  function open() {
    if (document.querySelector('.sem-modal.open, .promo-pop')) return; // חלון אחר כבר על המסך
    var wrap = build();
    var opener = document.activeElement;
    var link = wrap.querySelector('.promo-link');
    var x = wrap.querySelector('.promo-x');

    function close() {
      wrap.classList.remove('open');
      document.body.classList.remove('promo-lock');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { wrap.remove(); }, 260);
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') { // מלכודת פוקוס: שני יעדים בלבד
        e.preventDefault();
        (document.activeElement === x ? link : x).focus();
      }
    }

    x.addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    link.addEventListener('click', function () {
      if (!demo && typeof gtag === 'function') gtag('event', 'promo_popup_click', { promo: PROMO_KEY });
    });
    document.addEventListener('keydown', onKey);

    document.body.appendChild(wrap);
    document.body.classList.add('promo-lock');
    requestAnimationFrame(function () { wrap.classList.add('open'); });
    // הפוקוס נכנס לחלון עצמו ולא ל-✕ - אחרת טבעת הפוקוס מופיעה מיד בפתיחה.
    // Tab הראשון מוביל ל-✕, ומשם מחזורי בין ✕ לקישור
    var card = wrap.querySelector('.promo-card');
    setTimeout(function () { card.focus({ preventScroll: true }); }, 60);

    if (!demo) {
      store(function (s) { s.setItem(PROMO_KEY, '1'); });
      if (typeof gtag === 'function') gtag('event', 'promo_popup_open', { promo: PROMO_KEY });
    }
  }

  // נפתח רק כשגם הזמן עבר וגם התמונה כבר נטענה - שלא יופיע חלון ריק
  function arm() {
    var waiting = 2;
    function step() { if (--waiting === 0) open(); }
    var pre = new Image();
    pre.onload = step;
    pre.src = IMG;
    setTimeout(step, demo ? 400 : 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
})();
