/* 첫 화면의 '영단어 구조대' 미니 게임
   단어사전과 '맞힌 비율만큼 구조대가 다가간다'는 규칙은 source/new_rescue_3_project.py 와 같다. */
(function () {
  const 단어사전 = {
    '구조·안전': { help: '도움', safe: '안전한', rescue: '구조', doctor: '의사', nurse: '간호사', hospital: '병원', emergency: '비상', firefighter: '소방관' },
    '마음·우정': { hope: '희망', care: '돌봄', smile: '미소', thanks: '감사', friend: '친구', kindness: '친절', together: '함께', courage: '용기' },
    '정보': { list: '리스트', loop: '반복', input: '입력', python: '파이썬', output: '출력', variable: '변수', function: '함수', algorithm: '알고리즘' },
  };
  const 최대틀림 = 6;
  const box = document.getElementById('game');
  const 사람 = (옷) => `<path d="M-4 0V-13M4 0V-13" stroke="#0C2B33" stroke-width="4.500" stroke-linecap="round"/><path d="M0 -13V-28" stroke="${옷}" stroke-width="12" stroke-linecap="round"/><circle cx="0" cy="-41" r="7" fill="#F3C49C"/>`;
  box.innerHTML = `
    <svg class="scene" viewBox="0 0 560 224" role="img" aria-label="산길을 올라 친구에게 다가가는 구조대">
      <path d="M0 224V130L80 92 150 128 236 70 330 120 420 60 560 128V224Z" fill="var(--m1)"/>
      <path d="M0 224V196L96 184 206 160 300 138 372 104 440 80H520L560 104V224Z" fill="var(--m2)"/>
      <path d="M372 104L440 80H520L560 104V124L536 108 512 122 484 102 452 118 428 102 398 114Z" fill="var(--snow)"/>
      <path class="way" d="M34 210C100 204 160 192 214 178S320 150 366 128S426 98 458 92" fill="none" stroke="#0C2B33" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 10" opacity=".55"/>
      <defs><linearGradient id="beam"><stop offset="0" stop-color="#FFC845" stop-opacity="0"/><stop offset="1" stop-color="#FFC845"/></linearGradient></defs><path class="beam" d="M482 46L290 -14V78Z" fill="url(#beam)"/>
      <g transform="translate(496 84)">${사람('#E9A400')}<path d="M-5 -26L-15 -36M5 -26L10 -16" stroke="#E9A400" stroke-width="5" stroke-linecap="round"/><circle cx="-16" cy="-38" r="4" fill="var(--lamp)" stroke="#0C2B33" stroke-width="1.500"/></g>
      <g class="team"><rect x="-13" y="-31" width="9" height="17" rx="3" fill="#0C2B33"/>${사람('#D5432B')}<path d="M4 -26L13 -19" stroke="#D5432B" stroke-width="5" stroke-linecap="round"/><path d="M14 -28V0" stroke="#0C2B33" stroke-width="2.500" stroke-linecap="round"/><path d="M-8 -42a8 8 0 0 1 16 0Z" fill="#D5432B"/></g>
    </svg>
    <div class="g-body">
      <div class="g-top" role="group" aria-label="주제 고르기">${Object.keys(단어사전).map((t) => `<button type="button" data-t="${t}">${t}</button>`).join('')}</div>
      <div class="g-row"><div class="g-word" role="img"></div><div class="g-bat" role="img"></div></div>
      <output class="g-msg" aria-live="polite"></output>
      <div class="g-keys" role="group" aria-label="알파벳 고르기">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r) => `<div>${[...r].map((c) => `<button type="button" data-c="${c}">${c}</button>`).join('')}</div>`).join('')}</div>
      <div class="g-act"><button class="btn small ghost g-tip" type="button">뜻 힌트 보기</button><button class="btn small ghost g-new" type="button">새 암호</button></div>
    </div>`;
  const $ = (s) => box.querySelector(s);
  const way = $('.way'), 길이 = way.getTotalLength();
  let 주제 = '구조·안전', 단어, 말한, 배터리, 끝, 힌트, 위치 = 0, raf;

  function 걷기(목표) {                       // 0(출발) ~ 1(친구 옆)
    cancelAnimationFrame(raf);
    const 처음 = 위치, t0 = performance.now();
    const 줄임 = matchMedia('(prefers-reduced-motion: reduce)').matches, ms = 350 + 900 * Math.abs(목표 - 처음);
    (function step(t) {
      const k = 줄임 ? 1 : Math.min(1, Math.max(0, (t - t0) / ms)), e = k * k * (3 - 2 * k);
      위치 = 처음 + (목표 - 처음) * e;
      const p = way.getPointAtLength(길이 * 위치), 흔들 = k < 1 ? Math.abs(Math.sin(위치 * 60)) * 3 : 0;
      $('.team').setAttribute('transform', `translate(${p.x} ${p.y - 흔들})`);
      if (k < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  function show(말) {
    const 뜻 = 단어사전[주제][단어], w = $('.g-word'), b = $('.g-bat');
    w.classList.toggle('long', 단어.length > 7);
    w.innerHTML = [...단어].map((c) => 말한.includes(c) ? `<span>${c}</span>` : 끝 ? `<span class="miss">${c}</span>` : '<span></span>').join('');
    w.setAttribute('aria-label', '암호판: ' + [...단어].map((c) => (말한.includes(c) || 끝 ? c : '빈칸')).join(' '));
    b.classList.toggle('low', 배터리 <= 2);
    b.setAttribute('aria-label', `배터리 ${배터리}칸`);
    b.innerHTML = Array.from({ length: 최대틀림 }, (_, i) => `<i class="${i < 배터리 ? '' : 'off'}"></i>`).join('');
    $('.beam').style.opacity = 0.85 * 배터리 / 최대틀림;
    $('.g-msg').textContent = 말 + (힌트 && !끝 ? ` (뜻: ${뜻})` : '');
    box.querySelectorAll('[data-c]').forEach((k) => {
      const c = k.dataset.c, 했음 = 말한.includes(c);
      k.className = 했음 ? (단어.includes(c) ? 'hit' : 'no') : '';
      k.disabled = 끝 || 했음;
    });
    box.querySelectorAll('[data-t]').forEach((k) => k.setAttribute('aria-pressed', k.dataset.t === 주제));
    $('.g-tip').disabled = 힌트 || 끝;
    $('.g-new').classList.toggle('ghost', !끝);
    $('.g-new').textContent = 끝 ? '다시 출동하기' : '새 암호';
  }
  let 안내;
  function start() {
    const 후보 = Object.keys(단어사전[주제]).filter((w) => w !== 단어);
    단어 = 후보[Math.floor(Math.random() * 후보.length)];
    말한 = []; 배터리 = 최대틀림; 끝 = 힌트 = false;
    걷기(0);
    show(안내 = `${단어.length}글자 암호가 도착했어요. 알파벳을 골라 보세요.`);
  }
  function guess(c) {
    if (끝 || 말한.includes(c)) return;
    말한.push(c);
    const 있음 = 단어.includes(c);
    if (!있음) 배터리--;
    const 맞힌수 = [...단어].filter((x) => 말한.includes(x)).length, 성공 = 맞힌수 === 단어.length, 뜻 = 단어사전[주제][단어];
    끝 = 성공 || 배터리 === 0;
    if (있음) 걷기(맞힌수 / 단어.length);
    show(안내 = 성공 ? `구조 성공! 암호 ${단어} = ${뜻}` : 끝 ? `신호가 끊겼어요. 암호는 ${단어}(${뜻})였어요.` : 있음 ? '암호에 있는 글자예요. 구조대가 다가갑니다.' : '암호에 없는 글자예요. 신호가 약해집니다.');
    if (끝) $('.g-new').focus({ preventScroll: true });
  }
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c],[data-t]');
    if (!b) return;
    if (b.dataset.c) guess(b.dataset.c); else { 주제 = b.dataset.t; start(); }
  });
  box.tabIndex = -1;                          // 게임 안을 누른 뒤에는 실제 키보드로도 칠 수 있다
  box.addEventListener('keydown', (e) => { if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) guess(e.key.toLowerCase()); });
  $('.g-tip').addEventListener('click', () => { 힌트 = true; show(안내); });
  $('.g-new').addEventListener('click', start);
  start();
})();
