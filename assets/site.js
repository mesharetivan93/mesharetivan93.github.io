// Quiet Technical portfolio interactions: nav state, mobile menu, scrollspy, copy email.
(function () {
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link[href^="#"]'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onScroll() {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = anchor.getAttribute('href');
      var target = id && id.length > 1 ? document.querySelector(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
      closeMenu();
    });
  });

  if (links.length) {
    var sections = links.map(function (link) {
      return {
        link: link,
        el: document.getElementById(link.getAttribute('href').slice(1))
      };
    }).filter(function (item) { return item.el; });

    function updateActiveNav() {
      var scrollPos = window.scrollY;
      var activeLink = null;
      if (scrollPos >= 140) {
        var nearBottom = window.innerHeight + scrollPos >= document.documentElement.scrollHeight - 40;
        if (nearBottom) {
          activeLink = sections[sections.length - 1].link;
        } else {
          var marker = scrollPos + Math.min(260, window.innerHeight * 0.34);
          sections.forEach(function (item) {
            if (item.el.offsetTop <= marker) activeLink = item.link;
          });
        }
      }
      links.forEach(function (link) {
        var isCurrent = link === activeLink;
        link.classList.toggle('is-active', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    window.addEventListener('resize', updateActiveNav, { passive: true });
    updateActiveNav();
  }

  var live = document.getElementById('copy-status');
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    var label = btn.querySelector('.copy-label') || btn;
    var defaultText = label.textContent;
    var timer;
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-copy-email');
      if (!email) return;
      copyText(email).then(function () {
        clearTimeout(timer);
        label.textContent = 'Copied';
        if (live) live.textContent = 'Email address copied to clipboard.';
        timer = setTimeout(function () {
          label.textContent = defaultText;
          if (live) live.textContent = '';
        }, 2000);
      }).catch(function () {
        if (live) live.textContent = 'Could not copy email address.';
      });
    });
  });
})();
