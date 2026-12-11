(() => {
  const $ = (s) => document.querySelector(s);
  const intro = $('#intro');
  const gift = $('#gift');
  const burst = $('#burst');
  const main = $('#main');
  const music = $('#music');
  const bgm = $('#bgm');
  const musicText = music.querySelector('.music-text');
  const petals = $('#petals');
  let opened = false;
  let playing = false;

  /* ---------- Gift open ---------- */
  function spawnBurst() {
    const icons = ['🌸', '💖', '✨', '🌷', '💗', '⭐', '🌺'];
    for (let i = 0; i < 46; i++) {
      const el = document.createElement('span');
      el.textContent = icons[(Math.random() * icons.length) | 0];
      el.style.fontSize = 12 + Math.random() * 18 + 'px';
      burst.appendChild(el);
      const ang = Math.random() * Math.PI * 2;
      const dist = 110 + Math.random() * 230;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 60;
      el.animate([
        { transform: 'translate(0,0) scale(.2) rotate(0)', opacity: 0 },
        { transform: `translate(${dx * .7}px, ${dy * .7}px) scale(1.1) rotate(${Math.random() * 200 - 100}deg)`, opacity: 1, offset: .35 },
        { transform: `translate(${dx}px, ${dy + 90}px) scale(.7) rotate(${Math.random() * 360 - 180}deg)`, opacity: 0 }
      ], { duration: 1700 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    }
  }

  function openGift() {
    if (opened) return;
    opened = true;
    intro.classList.add('opening');
    gift.classList.add('open');
    setTimeout(spawnBurst, 350);
    setTimeout(() => intro.classList.add('gone'), 1900);
    setTimeout(() => {
      document.body.classList.remove('locked');
      main.classList.add('visible');
      music.classList.add('show');
      startPetals();
      growRoses();
      startMusic();
    }, 2300);
  }
  gift.addEventListener('click', openGift);
  intro.addEventListener('click', openGift);

  /* ---------- Music ---------- */
  // Judul diambil otomatis dari teks di index.html (contoh: "Selimut Hati – Dhruv")
  const idleText = musicText.textContent.trim();
  const songTitle = idleText.split(/\s[–-]\s/)[0].trim();
  function setPlaying(state) {
    playing = state;
    music.classList.toggle('playing', playing);
    musicText.textContent = playing ? 'Playing: ' + songTitle : idleText;
  }
  // Daftar nama file yang dicoba berurutan. Tambahkan nama lagumu di sini kalau perlu.
  const SOURCES = [
    'music/selimut-hati.mp3',
    'music/selimut_hati.mp3',
    'music/selimut-hati.mp3.mp3',
    'music/lagu.mp3'
  ];
  let srcIndex = 0;
  let failed = false;

  function showError(msg) {
    failed = true;
    setPlaying(false);
    musicText.textContent = msg;
    music.classList.add('error');
    console.error('[musik]', msg);
  }

  bgm.addEventListener('error', () => {
    srcIndex++;
    if (srcIndex < SOURCES.length) {
      bgm.src = SOURCES[srcIndex];
      bgm.load();
    } else {
      showError('Lagu tidak ditemukan di folder music/');
    }
  });

  function tryPlay() {
    const p = bgm.play();
    if (p && p.then) {
      return p.then(() => { failed = false; music.classList.remove('error'); setPlaying(true); })
        .catch((err) => {
          if (err && err.name === 'NotAllowedError') setPlaying(false); // diblokir browser, klik pil untuk memutar
          else if (!failed) setPlaying(false);
        });
    }
    setPlaying(true);
  }

  function startMusic() {
    bgm.volume = 0.6;
    tryPlay();
  }
  music.addEventListener('click', () => {
    if (playing) { bgm.pause(); setPlaying(false); }
    else { tryPlay(); }
  });

  /* ---------- Falling petals ---------- */
  function startPetals() {
    const set = ['🌸', '🌸', '🌷', '💗'];
    const make = () => {
      const el = document.createElement('span');
      el.textContent = set[(Math.random() * set.length) | 0];
      el.style.left = Math.random() * 100 + 'vw';
      el.style.fontSize = 12 + Math.random() * 12 + 'px';
      el.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      el.style.setProperty('--rot', (Math.random() * 540 - 270) + 'deg');
      const dur = 9 + Math.random() * 9;
      el.style.animationDuration = dur + 's';
      petals.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000);
    };
    for (let i = 0; i < 5; i++) setTimeout(make, i * 500);
    setInterval(() => { if (!document.hidden) make(); }, 1800);
  }

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------- Roses grow when in view ---------- */
  const roses = document.querySelector('.roses');
  let roseVisible = false, mainShown = false;
  function growRoses() { mainShown = true; tryGrow(); }
  function tryGrow() { if (roseVisible && mainShown) roses.classList.add('grown'); }
  new IntersectionObserver((en) => {
    if (en[0].isIntersecting) { roseVisible = true; tryGrow(); }
  }, { threshold: 0.3 }).observe(roses);

  /* ---------- Hearts pop on click ---------- */
  function popHearts(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'pop';
      el.textContent = ['💖', '💗', '🌸', '✨'][(Math.random() * 4) | 0];
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.setProperty('--x', (Math.random() * 120 - 60) + 'px');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1300);
    }
  }
  roses.querySelectorAll('.rose').forEach((r) => r.addEventListener('click', (e) => popHearts(e.clientX, e.clientY, 5)));
  $('#heartPulse').addEventListener('click', (e) => popHearts(e.clientX, e.clientY, 12));

  /* ---------- Smooth anchor scroll ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
})();
