/* 교재용 선생님 ↔ 학생 화면 바꾸기 단추 (2026-12-09)
   - 선생님으로 로그인한 적이 있는 브라우저(localStorage '학습홈_admin_ok' = '1')에서만 왼쪽 아래에 작은 동그란 단추가 보인다.
   - 누르면 '학습홈_admin'(빨간 답지 표시)을 켜고 끈 뒤, 보던 위치 그대로 교재를 다시 연다.
   - 학습홈 2.0(lib/sync.js)의 화면 바꾸기 단추와 같은 표시를 쓰므로, 여기서 바꾸면 학습홈도 같이 바뀐다.
   교재 맨 끝에 <script src="t_toggle.js"></script> 한 줄로 넣는다. (py_teacher.js 를 쓰는 교재는 py_teacher.js 가 알아서 불러온다) */
(function () {
  if (window.__tToggle) return; window.__tToggle = 1;
  var AK = '학습홈_admin', OK = '학습홈_admin_ok', POS = 't_toggle_scroll';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  if (get(AK) === '1') set(OK, '1');
  function restore() {
    var p = null; try { p = JSON.parse(sessionStorage.getItem(POS)); sessionStorage.removeItem(POS); } catch (e) {}
    if (p && p.path === location.pathname) setTimeout(function () { window.scrollTo(0, p.y); }, 60);
  }
  function init() {
    restore();
    if (get(OK) !== '1' || document.getElementById('tToggle')) return;
    var on = get(AK) === '1', b = document.createElement('button');
    b.id = 'tToggle'; b.type = 'button';
    b.textContent = on ? '👩‍🏫' : '🧒';
    b.title = on ? '선생님 화면 (빨간 답 보임) · 누르면 학생 화면' : '학생 화면 · 누르면 선생님 화면 (빨간 답 보임)';
    b.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:9999;width:44px;height:44px;border-radius:50%;' +
      'border:2px solid ' + (on ? '#e03131' : '#c9c6bd') + ';background:#fff;font-size:22px;line-height:1;padding:0;cursor:pointer;' +
      'box-shadow:0 4px 14px rgba(20,20,30,.18);opacity:.85';
    b.onmouseenter = function () { b.style.opacity = '1'; };
    b.onmouseleave = function () { b.style.opacity = '.85'; };
    b.addEventListener('click', function () {
      set(AK, on ? null : '1');
      try { sessionStorage.setItem(POS, JSON.stringify({path: location.pathname, y: window.scrollY})); } catch (e) {}
      location.reload();
    });
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
