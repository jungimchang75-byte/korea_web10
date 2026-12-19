/* 교육 웹앱10 통합판 전용: 셸(부모 창)의 공통 AI 설정을 받아 각 웹앱에 적용한다.
   - 셸 안(iframe)이나 셸에서 연 새 창에서만 동작한다. 단독 파일로 열면 아무 일도 하지 않는다. */
(function () {
  var host = window.parent !== window ? window.parent : window.opener;
  if (!host) return;
  var $ = function (s) { return document.querySelector(s); };
  var fire = function (el, t) { el.dispatchEvent(new Event(t, { bubbles: true })); };

  // ---- 웹앱 안의 AI SETTING 입력란 숨기기 ----
  var css = document.createElement('style');
  css.textContent = '[data-tab="ai"],#tab-ai{display:none!important}';
  document.head.appendChild(css);
  function hideAI() {
    var body = $('#body-ai');
    if (!body) return;
    var hide = function (el) { if (el) el.style.display = 'none'; };
    var childOf = function (el) { while (el && el.parentElement && el.parentElement !== body) el = el.parentElement; return el && el.parentElement === body ? el : null; };
    ['input[name="provider"]', '#apiKey', '#model'].forEach(function (sel) {
      var el = $(sel); if (!el) return;
      var c = childOf(el); if (!c) return;
      if (c.querySelector('[data-prof]')) {            // 04: 학생용 AI 중계 같은 다른 설정이 함께 있는 칸
        Array.prototype.forEach.call(c.children, function (k) {
          if (k.hasAttribute('data-prof')) return;
          if (k.id === 'effortRow') return;
          hide(k);
        });
      } else hide(c);
    });
    var left = Array.prototype.some.call(body.children, function (k) { return k.style.display !== 'none' && !k.classList.contains('hidden') && k.id !== 'netNote'; });
    if (!left) {
      hide(body);
      var t = document.querySelector('[aria-controls="body-ai"]'); hide(t);
    }
  }

  // ---- 공통 설정 적용 ----
  function setVal(el, v, evs) { if (!el) return; el.value = v; evs.forEach(function (e) { fire(el, e); }); }
  function apply(s) {
    if (!s || !s.provider) return;
    var names = ['claude', 'openai', 'gemini'];
    try {
      if (typeof AI !== 'undefined' && typeof KEYS !== 'undefined' && $('#provCards')) {   // 02 실시간 투표·퀴즈
        AI.provider = s.provider; AI.saveKeys = !!s.save;
        names.forEach(function (p) { KEYS[p] = (s.keys && s.keys[p]) || ''; if (s.models && s.models[p]) AI.models[p] = s.models[p]; });
        saveAI(); if (typeof renderAI === 'function') renderAI(); if (typeof renderAIHint === 'function') renderAIHint();
        return;
      }
    } catch (e) {}
    var remember = $('#rememberKey');
    if (remember) { remember.checked = !!s.save; fire(remember, 'change'); }
    var radios = document.querySelectorAll('input[name="provider"]');
    var pick = function (p) { radios.forEach(function (r) { r.checked = r.value === p; if (r.checked) fire(r, 'change'); }); };
    names.forEach(function (p) {                       // 제공자별 키·모델을 차례로 채운 뒤 선택한 제공자로 마무리
      if (!radios.length) return;
      pick(p);
      setVal($('#apiKey'), (s.keys && s.keys[p]) || '', ['input', 'change']);
      if (s.models && s.models[p]) setVal($('#model'), s.models[p], ['input', 'change']);
    });
    pick(s.provider);
    if (remember) { remember.checked = !!s.save; fire(remember, 'change'); }
  }

  // ---- 대학·학과·교수명: 셸에 한 번 저장하고 모든 웹앱이 공유 ----
  var CF = ['univ', 'dept', 'prof'];
  var cin = function (f) { return $('[data-course="' + f + '"]'); };
  var applying = false;                                   // 셸이 내려 준 값을 넣는 중에는 다시 셸로 올려 보내지 않는다(되돌아오는 낡은 값이 입력을 덮어쓰던 문제)
  function applyCourse(c) {
    c = c || {};
    CF.forEach(function (f) {
      var el = cin(f);
      if (el && c[f] && el.value !== c[f] && el !== document.activeElement) {   // 사용자가 입력 중인 칸은 건드리지 않는다(한글 조합 보호)
        applying = true;
        try { setVal(el, c[f], ['input', 'change']); } finally { applying = false; }
      }
    });
    CF.forEach(function (f) {                           // 셸에는 없는데 이 웹앱에 이미 있는 값은 셸로 올려 보낸다
      var el = cin(f);
      if (el && !c[f] && el.value.trim()) try { host.postMessage({ type: 'edu10-course', f: f, v: el.value.trim() }, '*'); } catch (e) {}
    });
  }
  document.addEventListener('input', function (e) {
    var f = e.target && e.target.getAttribute && e.target.getAttribute('data-course');
    if (CF.indexOf(f) < 0 || applying) return;
    try { host.postMessage({ type: 'edu10-course', f: f, v: e.target.value }, '*'); } catch (x) {}
  }, true);

  window.addEventListener('message', function (e) {
    if (e.source !== host || !e.data || e.data.type !== 'edu10-ai') return;
    apply(e.data.settings);
    applyCourse(e.data.course);
  });
  function hello() { try { host.postMessage({ type: 'edu10-ready' }, '*'); } catch (e) {} }
  function init() { hideAI(); hello(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('load', function () { hideAI(); hello(); });
})();
