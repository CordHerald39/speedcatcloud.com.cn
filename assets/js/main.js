/* ============================================================
   闪电猫 SpeedCat —— 站点脚本（原生 JS，无第三方依赖）
   ------------------------------------------------------------
   弹窗广告的行为约定：
   每次页面加载都弹出一次，不写 cookie、不写 localStorage /
   sessionStorage、不做会话记忆、不做频次上限。刷新即重新加载
   本脚本，于是重新弹出；从往返缓存（bfcache）返回时同样弹出。
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- 弹窗广告 ---------------- */
  var pop = $('#adPopup');
  if (pop) {
    var closeX = $('.popup-close', pop);
    var opener = null;
    var tick = null;

    var open = function () {
      if (pop.classList.contains('on')) { return; }
      opener = document.activeElement;
      pop.classList.add('on');
      pop.removeAttribute('aria-hidden');
      document.body.classList.add('is-locked');
      if (closeX) { try { closeX.focus({ preventScroll: true }); } catch (e) { closeX.focus(); } }
    };

    var shut = function () {
      pop.classList.remove('on');
      pop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
    };

    var later = function (ms) {
      if (tick) { clearTimeout(tick); }
      tick = setTimeout(function () { tick = null; open(); }, ms);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { later(600); });
    } else {
      later(600);
    }

    /* 浏览器后退回到本页时同样重新弹出 */
    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) { open(); }
    });

    if (closeX) {
      closeX.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        shut();
      });
    }

    pop.addEventListener('click', function (ev) {
      if (ev.target === pop) { shut(); }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && pop.classList.contains('on')) { shut(); }
    });
  }

  /* ---------------- 广告图兜底：同尺寸本地素材 ---------------- */
  $$('.popup-image, [data-fallback]').forEach(function (img) {
    var swapped = false;
    var toLocal = function () {
      if (swapped) { return; }
      var fb = img.getAttribute('data-fallback');
      if (!fb || img.getAttribute('src') === fb) { return; }
      swapped = true;
      img.src = fb;
    };
    if (img.complete && img.naturalWidth === 0) { toLocal(); }
    img.addEventListener('error', toLocal);
  });

  /* ---------------- 顶部提示条 ---------------- */
  var ab = $('.alertbar');
  if (ab) {
    var abx = $('.ab-x', ab);
    if (abx) {
      abx.addEventListener('click', function () {
        if (ab.parentNode) { ab.parentNode.removeChild(ab); }
      });
    }
  }

  /* ---------------- 移动端菜单 ---------------- */
  var ham = $('.hamb');
  var menu = $('#siteMenu');
  if (ham && menu) {
    ham.addEventListener('click', function () {
      var on = menu.classList.toggle('open');
      ham.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open');
        ham.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- 回到顶部 ---------------- */
  var top = $('.gotop');
  if (top) {
    var mark = function () { top.classList.toggle('on', window.pageYOffset > 600); };
    window.addEventListener('scroll', mark, { passive: true });
    mark();
    top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- 延迟数字小幅浮动 ----------------
     只在页面已有的基准值附近 ±3ms 摆动，不改变量级，
     也不会凭空生成任何线路。 */
  var nums = $$('.ping .num');
  if (nums.length) {
    setInterval(function () {
      nums.forEach(function (el) {
        var base = parseInt(el.getAttribute('data-ms'), 10);
        if (isNaN(base)) { return; }
        var v = Math.max(6, base + Math.round(Math.random() * 6) - 3);
        el.textContent = v + ' ms';
      });
    }, 3000);
  }
})();
