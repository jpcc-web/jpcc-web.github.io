(function(){
  'use strict';
  // Create overlay element
  var overlay = document.createElement('div');
  overlay.className = 'jpcc-lightbox-overlay';
  overlay.innerHTML = '\n    <button class="jpcc-lightbox-close" aria-label="Close image modal">✕</button>\n    <div class="jpcc-lightbox-content">\n      <img src="" alt="" class="jpcc-lightbox-img">\n      <div class="jpcc-lightbox-caption"></div>\n    </div>';
  document.body.appendChild(overlay);

  var imgEl = overlay.querySelector('.jpcc-lightbox-img');
  var captionEl = overlay.querySelector('.jpcc-lightbox-caption');
  var closeBtn = overlay.querySelector('.jpcc-lightbox-close');

  // Caption wraps to the image's own rendered width rather than its natural
  // one-line width, so the card hugs the image's shape instead of the
  // caption stretching it into a wide rectangle. Measured after the image
  // loads since its rendered width depends on the image's own aspect ratio
  // and the viewport, not anything CSS alone can express.
  function syncCaptionWidth(){
    if (imgEl.clientWidth) captionEl.style.width = imgEl.clientWidth + 'px';
  }

  function open(src, alt, caption){
    captionEl.style.width = '';
    imgEl.src = src;
    imgEl.alt = alt || '';
    captionEl.textContent = caption || '';
    overlay.classList.add('jpcc-open');
    document.body.style.overflow = 'hidden';
    if (imgEl.complete) { syncCaptionWidth(); } else { imgEl.onload = syncCaptionWidth; }
  }
  function close(){
    overlay.classList.remove('jpcc-open');
    document.body.style.overflow = '';
    // release image
    setTimeout(function(){ imgEl.src = ''; captionEl.textContent = ''; }, 220);
  }

  window.addEventListener('resize', function(){
    if (overlay.classList.contains('jpcc-open')) syncCaptionWidth();
  });

  // click handlers
  overlay.addEventListener('click', function(e){
    if(e.target === overlay) close();
  });
  closeBtn.addEventListener('click', close);

  // keyboard
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape') close();
  });

  // Delegate for images with data-lightbox attribute
  document.addEventListener('click', function(e){
    var t = e.target;
    // walk up to allow clicks on nested elements inside link/img
    while(t && t !== document){
      if(t.matches && t.matches('[data-lightbox]')){
        e.preventDefault();
        var src = t.getAttribute('data-lightbox-src') || (t.querySelector && (t.querySelector('img')||{}).src) || t.href;
        var alt = t.getAttribute('data-lightbox-alt') || (t.querySelector && (t.querySelector('img')||{}).alt) || '';
        var cap = t.getAttribute('data-lightbox-caption') || alt || '';
        open(src, alt, cap);
        return;
      }
      t = t.parentNode;
    }
  });

  // Elements marked data-lightbox-autoopen open immediately -- used for a
  // page's lead announcement (e.g. an event flyer) rather than requiring a
  // click. Script is `defer`red, so the DOM is already parsed by the time
  // this runs.
  var autoEl = document.querySelector('[data-lightbox][data-lightbox-autoopen]');
  if (autoEl) {
    var autoSrc = autoEl.getAttribute('data-lightbox-src') || (autoEl.querySelector && (autoEl.querySelector('img')||{}).src) || autoEl.href;
    var autoAlt = autoEl.getAttribute('data-lightbox-alt') || (autoEl.querySelector && (autoEl.querySelector('img')||{}).alt) || '';
    var autoCap = autoEl.getAttribute('data-lightbox-caption') || autoAlt || '';
    open(autoSrc, autoAlt, autoCap);
  }
})();
