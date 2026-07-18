/* ==========================================================================
   PRELOADER SCRIPT
   Drop this <script> tag as the VERY FIRST thing inside <body>, e.g.:

     <body>
       <script src="loading.js"></script>
       <div class="app"> ... </div>

   It injects the loader markup immediately (so it paints before the rest
   of the page), fakes a smooth progress bar while assets load, then snaps
   to 100% and fades out once the window "load" event fires.
   ========================================================================== */

(function(){
  // Lock scroll immediately so the page doesn't jump around underneath the loader
  document.documentElement.classList.add('is-loading');

  // Inject the preloader markup right where this script sits — i.e. first in <body>
  document.write(
    '<div id="preloader" role="status" aria-live="polite" aria-label="Loading">' +
      '<div class="pl-ticket">' +
        '<div class="pl-brand"><span class="pl-dot"></span>PABLITO.DEV</div>' +
        '<div class="pl-ring"></div>' +
        '<div class="pl-status" id="pl-status">Loading portfolio</div>' +
        '<div class="pl-divider"></div>' +
        '<div class="pl-progress-row">' +
          '<div class="pl-track"><div class="pl-bar" id="pl-bar"></div></div>' +
          '<div class="pl-pct" id="pl-pct">0%</div>' +
        '</div>' +
      '</div>' +
    '</div>'
  );

  var bar = null, pct = null, statusEl = null, current = 0, fakeTimer = null;
  var messages = ['Loading portfolio', 'Fetching assets', 'Almost there'];
  var MIN_DISPLAY_MS = 3200;   // preloader stays visible at least this long, even if the page loads instantly
  var startTime = Date.now();

  function setProgress(value){
    current = Math.max(current, Math.min(value, 100));
    if (bar) bar.style.width = current + '%';
    if (pct) pct.textContent = Math.round(current) + '%';
  }

  function tickFakeProgress(){
    // Eases toward 90% while real assets are still loading, never completes on its own
    var remaining = 90 - current;
    var step = Math.max(remaining * 0.025, 0.08);
    setProgress(current + step);
    if (current < 90){
      fakeTimer = setTimeout(tickFakeProgress, 260);
    }
  }

  function hidePreloader(){
    var el = document.getElementById('preloader');
    if (!el) return;
    var elapsed = Date.now() - startTime;
    var wait = Math.max(MIN_DISPLAY_MS - elapsed, 0);

    setTimeout(function(){
      setProgress(100);
      clearTimeout(fakeTimer);
      setTimeout(function(){
        el.classList.add('is-hidden');
        document.documentElement.classList.remove('is-loading');
        setTimeout(function(){
          if (el && el.parentNode) el.parentNode.removeChild(el);
        }, 550); // matches the CSS opacity transition duration
      }, 400); // pause at 100% so it doesn't feel abrupt
    }, wait);
  }

  function init(){
    bar = document.getElementById('pl-bar');
    pct = document.getElementById('pl-pct');
    statusEl = document.getElementById('pl-status');

    var msgIndex = 0;
    var msgTimer = setInterval(function(){
      msgIndex = (msgIndex + 1) % messages.length;
      if (statusEl) statusEl.textContent = messages[msgIndex];
    }, 1400);

    tickFakeProgress();

    window.addEventListener('load', function(){
      clearInterval(msgTimer);
      if (statusEl) statusEl.textContent = 'Ready';
      hidePreloader();
    });

    // Safety net: never let the loader get stuck if "load" is delayed or missed
    setTimeout(function(){
      clearInterval(msgTimer);
      hidePreloader();
    }, 9000);
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();