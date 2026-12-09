/* 학습홈 2.0 — 회원·진도 저장
   STUDY_API: 회원용 구글 Apps Script 웹 앱 주소(…/exec). 비어 있으면 가입 정보·진도는 그 컴퓨터에만 저장된다.
   로그인한 학생의 진도(S)가 바뀌면 화면을 떠날 때·1분마다 구글 시트로 보낸다. */
window.STUDY_API = 'https://script.google.com/macros/s/AKfycbxUN1NQaLn6mi2jgkFWTXlfvwH4KMeEj0lhIfIBpyHBU6qn7do1kgeHLYc3xUq2vzD6/exec';
(function () {
  var KEY = 'studyhome_new_3d_demo', AKEY = '학습홈_auth', last = null;
  var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var auth = function () { try { return JSON.parse(sessionStorage.getItem(AKEY)); } catch (e) { return null; } };
  last = read();
  function push(force) {
    var api = window.STUDY_API, a = auth(), raw = read();
    if (!api || !a || !a.id || !raw || (!force && raw === last)) return;
    try { if (JSON.parse(raw).uid !== a.id) return; } catch (e) { return; }
    last = raw;
    var body = JSON.stringify({action: 'saveState', id: a.id, h: a.h, state: raw});
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(api, new Blob([body], {type: 'text/plain;charset=utf-8'}))) return;
      fetch(api, {method: 'POST', mode: 'no-cors', keepalive: true, headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: body});
    } catch (e) {}
  }
  window.addEventListener('pagehide', function () { push(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) push(); });
  setInterval(function () { push(); }, 60000);
  window.studySync = push;
})();

/* 선생님 ↔ 학생 화면 바꾸기 (2026-12-09)
   - 학습홈_admin = '1'  : 지금 선생님 화면(정답·빨간 답지가 보임)
   - 학습홈_admin_ok = '1': 이 브라우저에서 선생님 비밀번호로 로그인한 적이 있음 → 화면 바꾸기 단추가 보임
   이름 칩(#who) 자리에 단추가 생기고, 누르면 선생님 화면 ↔ 학생 화면이 바뀐다.
   학생 컴퓨터에서 선생님 표시를 완전히 지우려면 세계 지도 왼쪽 아래 🔑 이나 등대의 로그아웃을 누른다. */
(function () {
  var AK = '학습홈_admin', OK = '학습홈_admin_ok';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  if (get(AK) === '1') set(OK, '1');
  function init() {
    var who = document.getElementById('who');
    if (!who || get(OK) !== '1' || document.getElementById('tView')) return;
    var b = document.createElement('button');
    b.id = 'tView'; b.type = 'button'; b.className = who.className;
    b.style.cssText = 'cursor:pointer;white-space:nowrap' + (who.tagName === 'BUTTON' ? ';margin-left:6px' : '');
    var paint = function () {
      var on = get(AK) === '1';
      b.textContent = on ? '👩‍🏫 선생님 화면' : '🧒 학생 화면';
      b.title = on ? '누르면 학생 화면으로 바꿔요 (정답 숨김)' : '누르면 선생님 화면으로 바꿔요 (정답 보임)';
      b.style.outline = on ? '2px solid #ff6b57' : '';
    };
    var flip = function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      set(AK, get(AK) === '1' ? null : '1');
      /* 시작 화면(세계 지도)은 새로고침하면 로그인 화면으로 돌아가므로 새로고침 없이 바꾼다 */
      if (who.tagName === 'BUTTON') { paint(); window.dispatchEvent(new Event('teacherview')); }
      else location.reload();
    };
    paint();
    b.addEventListener('click', flip);
    who.insertAdjacentElement('afterend', b);
    /* 이름 칩이 따로 하는 일이 없는 화면에서는 이름 칩을 숨기고 이 단추 하나만 보인다.
       시작 화면처럼 이름 칩이 '탐험가 바꾸기' 단추인 곳은 둘 다 둔다. */
    if (who.tagName !== 'BUTTON') who.style.display = 'none';
  }
  window.studyTeacherView = init;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
