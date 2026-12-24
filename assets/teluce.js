/* TELUCE — 2026-12-24 초압축 허브 개편 공통 스크립트 (모든 기능 존재 여부 가드) — 20261224f 매거진·간편예약 폼 추가 */
(function(){
  "use strict";
  var PHONE_TEL = '+821062356914';
  var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);

  /* ---------- compact header drawer ---------- */
  var burger = document.getElementById('chBurger');
  var drawer = document.getElementById('chDrawer');
  var scrim = document.getElementById('chScrim');
  var drawerX = document.getElementById('chDrawerX');
  if (burger && drawer){
    var openDrawer = function(){
      drawer.classList.add('open');
      if (scrim) scrim.classList.add('open');
      burger.setAttribute('aria-expanded','true');
      document.body.style.overflow = 'hidden';
    };
    var closeDrawer = function(){
      drawer.classList.remove('open');
      if (scrim) scrim.classList.remove('open');
      burger.setAttribute('aria-expanded','false');
      document.body.style.overflow = '';
    };
    burger.addEventListener('click', function(){
      if (drawer.classList.contains('open')) closeDrawer(); else openDrawer();
    });
    if (drawerX) drawerX.addEventListener('click', closeDrawer);
    if (scrim) scrim.addEventListener('click', closeDrawer);
    drawer.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('a')) closeDrawer(); });
    window.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeDrawer(); });
  }

  /* ---------- reveal on scroll ---------- */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (revealEls.length){
    if (!reduced && 'IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, {rootMargin:'0px 0px -8% 0px', threshold:0.05});
      revealEls.forEach(function(el, i){
        el.style.transitionDelay = (Math.min(i % 3, 2) * 70) + 'ms';
        io.observe(el);
      });
    } else {
      revealEls.forEach(function(el){ el.classList.add('in'); });
    }
  }

  /* ---------- site tour (현장 영상 플레이어 + 구간) ---------- */
  (function(){
    var vid = document.getElementById('siteFilm');
    var frame = document.getElementById('filmFrame');
    if (!vid || !frame) return;
    var btn = document.getElementById('filmToggle');
    var chBox = document.getElementById('tourChapters');
    var chBtns = chBox ? Array.prototype.slice.call(chBox.querySelectorAll('button')) : [];
    var reducedFilm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reducedFilm;
    var offscreen = true;
    function sync(){
      var p = vid.paused;
      frame.classList.toggle('is-paused', p);
      if (btn){
        btn.setAttribute('aria-label', p ? '영상 재생' : '영상 일시정지');
        btn.setAttribute('aria-pressed', p ? 'true' : 'false');
      }
    }
    function tryPlay(){
      if (userPaused || offscreen) return;
      var pr = vid.play();
      if (pr && pr.catch) pr.catch(function(){});
    }
    function toggle(){
      if (vid.paused){ userPaused = false; tryPlay(); }
      else { userPaused = true; vid.pause(); }
      sync();
    }
    frame.addEventListener('click', function(e){
      if (e.target === btn || (btn && btn.contains(e.target))){ e.stopPropagation(); return; }
      toggle();
    });
    if (btn) btn.addEventListener('click', function(e){ e.stopPropagation(); toggle(); });
    vid.addEventListener('play', sync);
    vid.addEventListener('pause', sync);
    function markChapter(t){
      var active = 0;
      chBtns.forEach(function(b, i){
        if (t + 0.08 >= parseFloat(b.getAttribute('data-t') || '0')) active = i;
      });
      chBtns.forEach(function(b, i){
        b.classList.toggle('is-active', i === active);
        b.setAttribute('aria-pressed', i === active ? 'true' : 'false');
      });
    }
    chBtns.forEach(function(b){
      b.addEventListener('click', function(){
        var t = parseFloat(b.getAttribute('data-t') || '0');
        try { vid.currentTime = t + 0.02; } catch(e){}
        markChapter(t);
        userPaused = false;
        if (!offscreen){ tryPlay(); }
      });
    });
    vid.addEventListener('timeupdate', function(){ markChapter(vid.currentTime); });
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(en){
        offscreen = en[0].intersectionRatio < 0.25;
        if (offscreen){ vid.pause(); }
        else { tryPlay(); }
      }, {threshold:[0, 0.25]}).observe(frame);
    }
    if (!('IntersectionObserver' in window)){ offscreen = false; if (!reducedFilm) tryPlay(); }
    sync();
  })();

  /* ---------- tour vertical clips ---------- */
  (function(){
    var clips = Array.prototype.slice.call(document.querySelectorAll('.tour-clip-video'));
    if (!clips.length) return;
    var reducedClips = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function playClip(c){ var pr = c.play(); if (pr && pr.catch) pr.catch(function(){}); }
    clips.forEach(function(c){
      c.addEventListener('error', function(){ c.style.display = 'none'; }, true);
      c.addEventListener('click', function(){
        if (c.paused){ c.dataset.userPaused = ''; playClip(c); }
        else { c.dataset.userPaused = '1'; c.pause(); }
      });
    });
    if (reducedClips || !('IntersectionObserver' in window)) return;
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        var c = en.target;
        if (en.intersectionRatio >= 0.35){ if (!c.dataset.userPaused) playClip(c); }
        else { c.pause(); }
      });
    }, {threshold:[0, 0.35]});
    clips.forEach(function(c){ io2.observe(c); });
  })();

  /* ---------- youtube inline player ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.vid-play'), function(btn){
    btn.addEventListener('click', function(){
      var frame = btn.closest ? btn.closest('.vid-frame') : btn.parentNode;
      var id = btn.getAttribute('data-video');
      if (!frame || !id || frame.querySelector('iframe')) return;
      var ifr = document.createElement('iframe');
      ifr.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&modestbranding=1';
      ifr.title = btn.getAttribute('aria-label') || '텔루체 현장 영상';
      ifr.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      ifr.setAttribute('allowfullscreen', '');
      frame.appendChild(ifr);
      frame.classList.add('is-playing');
      var cap = btn.parentNode.querySelector('img');
      if (cap) cap.style.opacity = '0';
      btn.style.display = 'none';
    });
  });

  /* ---------- gallery lightbox ---------- */
  (function(){
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var lbImg = document.getElementById('lbImg');
    var lbCap = document.getElementById('lbCap');
    var lbClose = document.getElementById('lbClose');
    var lastFocus = null;
    function openLb(btn){
      lastFocus = btn;
      var img = btn.querySelector('img');
      lbImg.setAttribute('src', btn.getAttribute('data-full'));
      lbImg.setAttribute('alt', img ? img.getAttribute('alt') : '');
      lbCap.textContent = btn.getAttribute('data-cap') || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    }
    function closeLb(){
      lb.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    Array.prototype.forEach.call(document.querySelectorAll('.gal-item'), function(btn){
      btn.addEventListener('click', function(){ openLb(btn); });
    });
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function(e){ if (e.target === lb) closeLb(); });
    window.addEventListener('keydown', function(e){ if (e.key === 'Escape' && lb.classList.contains('open')) closeLb(); });
  })();

  /* ---------- booking calendar ---------- */
  (function(){
    var calGrid = document.getElementById('calGrid');
    if (!calGrid) return;
    var today = new Date();
    today.setHours(0,0,0,0);
    var view = new Date(today.getFullYear(), today.getMonth(), 1);
    var selected = null;
    var selectedTime = '';
    var calTitle = document.getElementById('calTitle');
    var calPrev = document.getElementById('calPrev');
    var calNext = document.getElementById('calNext');
    var bDate = document.getElementById('b-date');
    var bsDate = document.getElementById('bsDate');
    var bsTime = document.getElementById('bsTime');
    var WEEK = ['일','월','화','수','목','금','토'];

    function ymd(d){
      var m = d.getMonth() + 1, dd = d.getDate();
      return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
    }
    function label(d){
      return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEK[d.getDay()] + ')';
    }
    function renderCal(){
      calTitle.textContent = view.getFullYear() + '. ' + (view.getMonth() + 1);
      calGrid.innerHTML = '';
      var first = new Date(view.getFullYear(), view.getMonth(), 1);
      var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (var i = 0; i < first.getDay(); i++){
        var empty = document.createElement('span');
        empty.className = 'cal-day is-empty';
        calGrid.appendChild(empty);
      }
      for (var d = 1; d <= days; d++){
        (function(d){
          var date = new Date(view.getFullYear(), view.getMonth(), d);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cal-day' + (date.getDay() === 0 ? ' is-sun' : '');
          btn.textContent = d;
          btn.setAttribute('data-date', ymd(date));
          if (date.getTime() === today.getTime()) btn.classList.add('today');
          if (date < today) btn.disabled = true;
          if (selected && date.getTime() === selected.getTime()) btn.classList.add('sel');
          btn.setAttribute('aria-pressed', selected && date.getTime() === selected.getTime() ? 'true' : 'false');
          btn.setAttribute('aria-label', label(date) + (date < today ? ' (지난 날짜)' : ' 선택'));
          btn.addEventListener('click', function(){ pickDate(date); });
          calGrid.appendChild(btn);
        })(d);
      }
      var thisMonth = (view.getFullYear() === today.getFullYear() && view.getMonth() === today.getMonth());
      calPrev.disabled = thisMonth;
    }
    function pickDate(date){
      selected = date;
      bDate.value = label(date);
      bsDate.textContent = label(date);
      renderCal();
    }
    calPrev.addEventListener('click', function(){
      view = new Date(view.getFullYear(), view.getMonth() - 1, 1);
      renderCal();
    });
    calNext.addEventListener('click', function(){
      view = new Date(view.getFullYear(), view.getMonth() + 1, 1);
      renderCal();
    });
    renderCal();

    var slots = Array.prototype.slice.call(document.querySelectorAll('.slot'));
    slots.forEach(function(s){
      s.addEventListener('click', function(){
        var on = s.getAttribute('aria-pressed') === 'true';
        slots.forEach(function(x){ x.setAttribute('aria-pressed','false'); });
        if (on){
          selectedTime = '';
          bsTime.textContent = '시간대 미선택 · 미선택 시 “시간 협의”로 전달됩니다';
        } else {
          s.setAttribute('aria-pressed','true');
          selectedTime = s.getAttribute('data-time');
          bsTime.textContent = '희망 시간 ' + selectedTime;
        }
      });
    });

    var bookSubmit = document.getElementById('bookSubmit');
    var bookFields = document.getElementById('bookFields');
    var bookResult = document.getElementById('bookResult');
    var bookText = document.getElementById('bookText');
    var bookSms = document.getElementById('bookSms');
    var bookCopy = document.getElementById('bookCopy');
    var bookCopyOk = document.getElementById('bookCopyOk');
    var bookBack = document.getElementById('bookBack');

    function markInvalid(el, on){ el.style.borderColor = on ? '#E08A63' : ''; }

    bookSubmit.addEventListener('click', function(){
      var nameEl = document.getElementById('b-name');
      var phoneEl = document.getElementById('b-phone');
      var bad = false;
      if (!selected){ bDate.style.borderColor = '#E08A63'; bad = true; }
      else { bDate.style.borderColor = ''; }
      if (!nameEl.value.trim()){ markInvalid(nameEl, true); bad = true; } else markInvalid(nameEl, false);
      if (!/^[0-9+\-\s()]{8,}$/.test(phoneEl.value.trim())){ markInvalid(phoneEl, true); bad = true; } else markInvalid(phoneEl, false);
      if (bad){
        if (!selected){ document.getElementById('booking').scrollIntoView({block:'start'}); }
        else { (nameEl.value.trim() ? phoneEl : nameEl).focus(); }
        return;
      }
      var lines = [
        '[텔루체 방문 예약]',
        '현장: 용인 고림동 텔루체 타운하우스',
        '방문 희망일: ' + label(selected),
        '희망 시간: ' + (selectedTime || '시간 협의'),
        '방문 목적: ' + document.getElementById('b-interest').value,
        '성함: ' + nameEl.value.trim(),
        '연락처: ' + phoneEl.value.trim()
      ];
      var text = lines.join('\n');
      bookText.textContent = text;
      bookSms.setAttribute('href', 'sms:' + PHONE_TEL + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(text));
      bookFields.style.display = 'none';
      bookResult.classList.add('on');
      bookCopyOk.classList.remove('on');
    });

    bookBack.addEventListener('click', function(){
      bookResult.classList.remove('on');
      bookFields.style.display = 'contents';
    });

    bookCopy.addEventListener('click', function(){
      var text = bookText.textContent;
      function done(){
        bookCopyOk.classList.add('on');
        setTimeout(function(){ bookCopyOk.classList.remove('on'); }, 2200);
      }
      function fallback(){
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); }
        catch(err){ alert('복사가 지원되지 않는 환경입니다. 내용을 길게 눌러 복사해 주세요.'); }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
    });
  })();

  /* ---------- 10초 미니 계산기 ---------- */
  (function () {
    var root = document.getElementById('hrx-calc');
    if (!root) return;
    var opts = [];
    try { opts = JSON.parse(root.getAttribute('data-options') || '[]'); } catch (e) { opts = []; }
    if (!opts.length) return;
    function $(id) { return document.getElementById(id); }
    var typeSel = $('hrxType'), cashEl = $('hrxCash'), rateEl = $('hrxRate'), termEl = $('hrxTerm');
    var outPrice = $('hrxPrice'), outLoan = $('hrxLoan'), outTax = $('hrxTax'), outPay = $('hrxPay');
    var outPayNote = $('hrxPayNote'), outTaxNote = $('hrxTaxNote'), outTaxSmall = $('hrxTaxSmall');
    var leaseText = root.getAttribute('data-lease') || '임대차 계약이라 취득세 대상이 아닙니다';
    var fine = root.getAttribute('data-fine') || '';
    var outFine = $('hrxFine');
    if (outFine) outFine.textContent = fine;

    function won(m) {
      m = Math.round(m || 0);
      if (m <= 0) return '0원';
      var e = Math.floor(m / 10000), r = m % 10000, s = '';
      if (e > 0) s += e.toLocaleString('ko-KR') + '억 ';
      if (r > 0) s += r.toLocaleString('ko-KR') + '만 ';
      return (s + '원').replace(/\s+/g, ' ').trim();
    }
    function calc() {
      var o = opts[typeSel ? typeSel.selectedIndex : 0] || opts[0];
      var price = Number(o.p) || 0;
      var taxOn = o.tax !== false;
      var cash = Math.max(0, parseFloat(cashEl && cashEl.value) || 0);
      var rate = Math.max(0, parseFloat(rateEl && rateEl.value) || 0);
      var years = parseInt(termEl && termEl.value, 10) || 30;
      var loan = Math.max(0, price - cash);
      var tax = price * 0.011;
      var n = years * 12, mr = rate / 100 / 12, pay = 0;
      if (loan > 0) {
        pay = mr > 0 ? loan * mr * Math.pow(1 + mr, n) / (Math.pow(1 + mr, n) - 1) : loan / n;
      }
      if (outPrice) outPrice.textContent = won(price);
      if (outLoan) outLoan.textContent = loan > 0 ? '약 ' + won(loan) : '없음 (보유 현금으로 충당)';
      if (taxOn) {
        if (outTax) outTax.textContent = '약 ' + won(tax);
        if (outTaxSmall) outTaxSmall.textContent = '1주택 기준 간이 1.1%';
        if (outTaxNote) outTaxNote.textContent = '취득가액의 1.1%로 계산 · 감면·중과·보유 주택 수에 따라 달라질 수 있습니다.';
      } else {
        if (outTax) outTax.textContent = '해당 없음';
        if (outTaxSmall) outTaxSmall.textContent = '임대차 계약 · 취득세 대상 아님';
        if (outTaxNote) outTaxNote.textContent = leaseText + ' · 매매로 취득 시 간이 1.1% ≈ ' + won(tax);
      }
      if (outPay) outPay.textContent = loan > 0 ? '약 ' + won(pay) : '0원';
      if (outPayNote) outPayNote.textContent = years + '년 · 연 ' + (Math.round(rate * 10) / 10).toFixed(1) + '% 원리금균등 기준' + (loan <= 0 ? ' · 대출 없음' : '');
    }
    [typeSel, cashEl, rateEl, termEl].forEach(function (el) {
      if (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); }
    });
    calc();
    var go = document.getElementById('hrxGo');
    if (go) {
      go.addEventListener('click', function () {
        var t = document.getElementById('reserve');
        if (!t) { window.location.href = '/contact/'; return; }
        try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { location.hash = '#reserve'; }
      });
    }
  })();

  /* ---------- 메인 초간편 관심고객등록·방문예약 폼 (문자 예약 연결) ---------- */
  (function(){
    var btn = document.getElementById('qfSmsBtn');
    if (!btn) return;
    var nameEl = document.getElementById('qf-name');
    var phoneEl = document.getElementById('qf-phone');
    var dateEl = document.getElementById('qf-date');
    var errEl = document.getElementById('qfErr');
    var copyBtn = document.getElementById('qfCopy');
    var copyOk = document.getElementById('qfCopyOk');
    var WEEK = ['일','월','화','수','목','금','토'];

    function pad(n){ return n < 10 ? '0' + n : '' + n; }
    function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    if (dateEl){
      try {
        var t0 = new Date(); t0.setHours(0,0,0,0);
        dateEl.min = ymd(t0);
      } catch(e){}
    }
    function dateLabel(v){
      if (!v) return '미정 (상담 후 조율)';
      var p = v.split('-');
      if (p.length !== 3) return v;
      var d = new Date(parseInt(p[0],10), parseInt(p[1],10) - 1, parseInt(p[2],10));
      if (isNaN(d.getTime())) return v;
      return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEK[d.getDay()] + ')';
    }
    function buildText(){
      var name = (nameEl && nameEl.value.trim()) || '';
      var phone = (phoneEl && phoneEl.value.trim()) || '';
      var lines = [
        '[텔루체 관심고객 등록·방문예약]',
        '현장: 용인 고림동 텔루체 타운하우스',
        '성함: ' + (name || '(미입력)'),
        '연락처: ' + (phone || '(미입력)'),
        '방문 희망일: ' + dateLabel(dateEl ? dateEl.value : ''),
        '방문은 무조건 사전 연락(사전예약) 부탁드립니다. 사전예약 방문 시 소정의 사은품 증정. 주차는 모델하우스 바로 아래 광폭 벙커주차장에 해 주세요.'
      ];
      return lines.join('\n');
    }
    function sync(){
      btn.setAttribute('href', 'sms:' + PHONE_TEL + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(buildText()));
    }
    function mark(el, on){ if (el) el.style.borderColor = on ? '#E08A63' : ''; }
    function validate(){
      var noName = !nameEl.value.trim();
      var badPhone = !/^[0-9+\-\s()]{8,}$/.test(phoneEl.value.trim());
      mark(nameEl, noName);
      mark(phoneEl, badPhone);
      if (errEl){
        if (noName || badPhone){
          errEl.textContent = noName ? '성함을 입력해 주세요.' : '연락처를 010-0000-0000 형식으로 확인해 주세요.';
          errEl.classList.add('on');
        } else {
          errEl.classList.remove('on');
        }
      }
      return !(noName || badPhone);
    }
    [nameEl, phoneEl, dateEl].forEach(function(el){
      if (!el) return;
      el.addEventListener('input', function(){ sync(); if (el.style.borderColor) validate(); });
      el.addEventListener('change', sync);
    });
    btn.addEventListener('click', function(e){
      sync();
      if (!validate()){
        e.preventDefault();
        (nameEl.value.trim() ? phoneEl : nameEl).focus();
      }
    });
    if (copyBtn){
      copyBtn.addEventListener('click', function(){
        var text = buildText();
        function done(){
          if (!copyOk) return;
          copyOk.classList.add('on');
          setTimeout(function(){ copyOk.classList.remove('on'); }, 2200);
        }
        function fallback(){
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); }
          catch(err){ alert('복사가 지원되지 않는 환경입니다. 내용을 길게 눌러 복사해 주세요.'); }
          document.body.removeChild(ta);
        }
        if (navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(text).then(done, fallback);
        } else { fallback(); }
      });
    }
    sync();
  })();

  /* ---------- 다이렉트 모델하우스 안내 팝업 (첫 접속 1회, 같은 세션에서 닫으면 다시 안 뜸) ---------- */
  (function(){
    var pop = document.getElementById('directPop');
    if (!pop) return;
    var card = document.getElementById('directPopCard');
    var xBtn = document.getElementById('directPopX');
    var closeBtn = document.getElementById('directPopClose');
    var todayBtn = document.getElementById('directPopToday');
    var KEY = 'teluce.directPop.hidden';
    var lastFocus = null;

    function hidden(){
      try { return window.sessionStorage.getItem(KEY) === '1'; } catch (err) { return false; }
    }
    function remember(){
      try { window.sessionStorage.setItem(KEY, '1'); } catch (err) {}
    }
    function openPop(){
      if (pop.classList.contains('open')) return;
      lastFocus = document.activeElement;
      pop.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (card && card.focus) card.focus({preventScroll:true});
    }
    function closePop(mark){
      if (!pop.classList.contains('open')) return;
      if (mark) remember();
      pop.classList.remove('open');
      var drawer = document.getElementById('chDrawer');
      document.body.style.overflow = (drawer && drawer.classList.contains('open')) ? 'hidden' : '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
      lastFocus = null;
    }

    if (xBtn) xBtn.addEventListener('click', function(){ closePop(true); });
    if (closeBtn) closeBtn.addEventListener('click', function(){ closePop(true); });
    if (todayBtn) todayBtn.addEventListener('click', function(){ closePop(true); });
    pop.addEventListener('click', function(e){ if (e.target === pop) closePop(true); });
    window.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && pop.classList.contains('open')) closePop(true);
    });
    pop.addEventListener('keydown', function(e){
      if (e.key !== 'Tab' || !card) return;
      var f = card.querySelectorAll('button, a[href]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    });
    // 방문 예약 등 페이지 이동 링크를 누르면 같은 세션에서 다시 뜨지 않게
    Array.prototype.forEach.call(pop.querySelectorAll('a[href^="/"]'), function(a){
      a.addEventListener('click', function(){ remember(); });
    });

    if (!hidden()) openPop();
  })();

  /* ---------- 방문 예약 즉시 모달 (#bookModal — 모든 '방문 예약' 버튼에서 그 자리에서 열림, 2026-12-24g / 방문 주차 안내 2026-12-24h) ---------- */
  (function(){
    if (document.getElementById('bookModal')) return;
    var PHONE = '+821062356914';
    var PHONE_TEXT = '010-6235-6914';
    var OWNER_TEL = '+821048257879';
    var OWNER_TEXT = '010-4825-7879';
    var WEEK = ['일','월','화','수','목','금','토'];

    var pop = document.createElement('div');
    pop.className = 'bm-pop';
    pop.id = 'bookModal';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-labelledby', 'bookModalTitle');
    pop.setAttribute('aria-describedby', 'bookModalDesc');
    pop.innerHTML = [
      '<div class="bm-card" id="bookModalCard" tabindex="-1">',
      '  <button class="bm-x" id="bookModalX" type="button" aria-label="방문 예약 닫기"><svg aria-hidden="true"><use href="#i-close"/></svg></button>',
      '  <span class="bm-badge"><svg aria-hidden="true"><use href="#i-pin"/></svg>직영 모델하우스 · 100% 사전예약제</span>',
      '  <h2 class="bm-title" id="bookModalTitle">방문 예약 — <em>문자 한 통이면 끝</em></h2>',
      '  <p class="bm-desc" id="bookModalDesc">경기도 용인시 처인구 <b>임원로 114-5</b>, 노란 ‘구경하는 집’ 현수막이 걸린 <b>직영 모델하우스</b>입니다. 시행사 직영으로 계약 진행 다수 · 전속 인테리어 디자이너가 2호·4호까지 직접 인테리어를 맡습니다.<b class="bm-gift">사전예약 방문 시 소정의 사은품 증정</b></p>',
      '  <p class="bm-park" id="bookModalPark"><b>주차는 무조건 모델하우스 바로 아래 광폭 벙커주차장에 하세요.</b> 입구 쪽(단지 아래) 일반 주차장에 세우면 직영 모델하우스까지 걸어서 올라와야 해서 춥거나 비 오는 날 불편합니다. 세우지 마세요. 입구 쪽 안내소에서는 계속 말을 거실 수 있으니 그냥 모델하우스로 바로 들어오세요. 단, 방문은 무조건 사전 연락(사전예약)을 해야 합니다. 사전 연락하시면 정확한 상담을 해 드립니다.</p>',
      '  <div class="bm-form">',
      '    <div class="bm-row2">',
      '      <div class="field"><label for="bmName">성함 <span class="req">*</span></label><input id="bmName" type="text" autocomplete="name" placeholder="홍길동"></div>',
      '      <div class="field"><label for="bmPhone">연락처 <span class="req">*</span></label><input id="bmPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="010-0000-0000"></div>',
      '    </div>',
      '    <div class="field"><label for="bmDate">방문 희망일 <span class="opt">선택 · 오늘 이후</span></label><input id="bmDate" type="date"></div>',
      '  </div>',
      '  <p class="bm-err" id="bmErr" role="alert"></p>',
      '  <a class="btn btn-gold bm-sms" id="bmSms" href="sms:' + PHONE + '"><svg aria-hidden="true"><use href="#i-sms"/></svg>문자로 예약하기 · ' + PHONE_TEXT + '</a>',
      '  <p class="bm-toast" id="bmToast" role="status" aria-live="polite">문자 앱을 여는 중… 안 열리면 아래 문구 복사 후 전송해 주세요</p>',
      '  <div class="bm-tels">',
      '    <a class="btn btn-ghost" href="tel:' + PHONE + '"><svg aria-hidden="true"><use href="#i-phone"/></svg>전화 직통 ' + PHONE_TEXT + '</a>',
      '    <a class="btn btn-ghost" href="tel:' + OWNER_TEL + '"><svg aria-hidden="true"><use href="#i-phone"/></svg>대표 ' + OWNER_TEXT + '</a>',
      '  </div>',
      '  <div class="bm-copy-row">',
      '    <button class="bm-copy" id="bmCopy" type="button">예약 문구 복사</button>',
      '    <span class="copy-ok" id="bmCopyOk">복사되었습니다.</span>',
      '  </div>',
      '  <pre class="bm-preview" id="bmPreview" aria-label="문자로 보낼 예약 문구"></pre>',
      '  <p class="bm-note">사이트에는 저장되지 않습니다. 확정은 담당자 확인 후 문자·전화로 안내드립니다.</p>',
      '  <a class="bm-more" id="bmMore" href="/contact/#booking">달력으로 시간까지 자세히 예약하기 →</a>',
      '</div>'
    ].join('');
    document.body.appendChild(pop);

    var card = document.getElementById('bookModalCard');
    var xBtn = document.getElementById('bookModalX');
    var nameEl = document.getElementById('bmName');
    var phoneEl = document.getElementById('bmPhone');
    var dateEl = document.getElementById('bmDate');
    var errEl = document.getElementById('bmErr');
    var smsBtn = document.getElementById('bmSms');
    var toastEl = document.getElementById('bmToast');
    var copyBtn = document.getElementById('bmCopy');
    var copyOk = document.getElementById('bmCopyOk');
    var previewEl = document.getElementById('bmPreview');
    var moreLink = document.getElementById('bmMore');

    var isContactPage = /\/contact\/?$/.test(location.pathname);
    if (isContactPage && moreLink) moreLink.setAttribute('href', '#booking');

    function pad(n){ return n < 10 ? '0' + n : '' + n; }
    function ymd(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dateEl){
      try { dateEl.min = ymd(today); } catch(e){}
    }
    function dateLabel(v){
      if (!v) return '미정 (상담 후 조율)';
      var p = String(v).split('-');
      if (p.length !== 3) return v;
      var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
      if (isNaN(d.getTime())) return v;
      return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEK[d.getDay()] + ')';
    }
    function buildText(){
      var name = (nameEl.value || '').trim();
      var phone = (phoneEl.value || '').trim();
      return [
        '[텔루체 방문 예약]',
        '현장: 용인 고림동 텔루체 타운하우스 · 임원로 114-5 직영 모델하우스(구경하는 집)',
        '성함: ' + (name || '(미입력)'),
        '연락처: ' + (phone || '(미입력)'),
        '방문 희망일: ' + dateLabel(dateEl ? dateEl.value : ''),
        '방문은 무조건 사전 연락(사전예약) 부탁드립니다. 사전예약 방문 시 소정의 사은품 증정. 주차는 모델하우스 바로 아래 광폭 벙커주차장에 해 주세요.'
      ].join('\n');
    }
    function sync(){
      var text = buildText();
      smsBtn.setAttribute('href', 'sms:' + PHONE + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(text));
      if (previewEl) previewEl.textContent = text;
    }
    function mark(el, on){ if (el) el.style.borderColor = on ? '#E08A63' : ''; }
    function validate(){
      var name = (nameEl.value || '').trim();
      var phone = (phoneEl.value || '').trim();
      var noName = !name;
      var badPhone = !/^[0-9+\-\s()]{8,}$/.test(phone);
      var badDate = false;
      if (dateEl && dateEl.value){
        var dv = new Date(dateEl.value + 'T00:00:00');
        if (!isNaN(dv.getTime()) && dv.getTime() < today.getTime()) badDate = true;
      }
      mark(nameEl, noName);
      mark(phoneEl, badPhone);
      mark(dateEl, badDate);
      if (errEl){
        if (noName){ errEl.textContent = '성함을 입력해 주세요.'; errEl.classList.add('on'); }
        else if (badPhone){ errEl.textContent = '연락처를 010-0000-0000 형식으로 확인해 주세요.'; errEl.classList.add('on'); }
        else if (badDate){ errEl.textContent = '방문 희망일은 오늘 이후로 골라 주세요.'; errEl.classList.add('on'); }
        else { errEl.classList.remove('on'); errEl.textContent = ''; }
      }
      return { ok: !(noName || badPhone || badDate), focus: noName ? nameEl : (badPhone ? phoneEl : dateEl) };
    }

    var lastFocus = null;
    function openModal(){
      var dp = document.getElementById('directPop');
      if (dp && dp.classList.contains('open')) dp.classList.remove('open');
      var dr = document.getElementById('chDrawer');
      if (dr && dr.classList.contains('open')) dr.classList.remove('open');
      var sc = document.getElementById('chScrim');
      if (sc) sc.classList.remove('open');
      lastFocus = document.activeElement;
      pop.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (toastEl) toastEl.classList.remove('on');
      sync();
      try { card.focus({preventScroll:true}); } catch(e){ card.focus(); }
    }
    function closeModal(){
      if (!pop.classList.contains('open')) return;
      pop.classList.remove('open');
      var dr = document.getElementById('chDrawer');
      document.body.style.overflow = (dr && dr.classList.contains('open')) ? 'hidden' : '';
      if (toastEl) toastEl.classList.remove('on');
      if (lastFocus && lastFocus.focus){ try { lastFocus.focus({preventScroll:true}); } catch(e){} }
      lastFocus = null;
    }

    xBtn.addEventListener('click', closeModal);
    pop.addEventListener('click', function(e){ if (e.target === pop) closeModal(); });
    window.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && pop.classList.contains('open')) closeModal();
    });
    pop.addEventListener('keydown', function(e){
      if (e.key !== 'Tab' || !card) return;
      var f = card.querySelectorAll('button, a[href], input, select, textarea');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    });

    [nameEl, phoneEl, dateEl].forEach(function(el){
      if (!el) return;
      el.addEventListener('input', function(){ sync(); if (errEl && errEl.classList.contains('on')) validate(); });
      el.addEventListener('change', sync);
    });

    smsBtn.addEventListener('click', function(e){
      var v = validate();
      if (!v.ok){
        e.preventDefault();
        if (v.focus && v.focus.focus) v.focus.focus();
        return;
      }
      sync();
      if (toastEl) toastEl.classList.add('on');
    });

    copyBtn.addEventListener('click', function(){
      var text = buildText();
      function done(){
        if (!copyOk) return;
        copyOk.classList.add('on');
        setTimeout(function(){ copyOk.classList.remove('on'); }, 2200);
      }
      function fallback(){
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); }
        catch(err){ alert('복사가 지원되지 않는 환경입니다. 아래 문구를 길게 눌러 복사해 주세요.'); }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
    });

    moreLink.addEventListener('click', function(e){
      if (!isContactPage) return;
      e.preventDefault();
      closeModal();
      var t = document.getElementById('booking');
      if (t){
        try { t.scrollIntoView({ behavior:'smooth', block:'start' }); } catch(err){ location.hash = '#booking'; }
      }
    });

    /* 모든 '방문 예약' 링크(/contact/) → 페이지 이동 대신 이 자리에서 모달 */
    document.addEventListener('click', function(e){
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!/^\/contact\/?(#.*)?$/.test(href)) return;
      var t = (a.textContent || '').replace(/\s+/g, '');
      if (t.indexOf('방문예약') === -1) return;
      e.preventDefault();
      openModal();
    });

    sync();
  })();
})();
