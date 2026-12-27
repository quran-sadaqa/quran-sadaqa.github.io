/* الرقية الشرعية — قسم مستقل، بيشتغل مع نفس صوت المشغل الرئيسي */
(() => {
  const RUQYA = [
    { name: 'محمد أحمد حسن', yt: 'Bduv0tycT1o', hint: 'رقية الشيخ محمد أحمد حسن بتشتغل من قناته الرسمية على يوتيوب.' },
    { name: 'ماهر المعيقلي', src: 'https://quran.tv/mp3/roqya/files/010.mp3' },
    { name: 'مشاري العفاسي', src: 'https://quran.tv/mp3/roqya/files/005.mp3' },
    { name: 'ياسر الدوسري', src: 'https://quran.tv/mp3/roqya/files/001.mp3' },
    { name: 'أحمد بن علي العجمي', src: 'https://quran.tv/mp3/roqya/files/002.mp3' },
    { name: 'سعد الغامدي', src: 'https://quran.tv/mp3/roqya/files/004.mp3' },
    { name: 'فارس عباد', src: 'https://quran.tv/mp3/roqya/files/009.mp3' },
    { name: 'ناصر القطامي', src: 'https://quran.tv/mp3/roqya/files/008.mp3' },
    { name: 'إدريس أبكر', src: 'https://quran.tv/mp3/roqya/files/011.mp3' },
    { name: 'خالد القحطاني', src: 'https://quran.tv/mp3/roqya/files/003.mp3' },
    { name: 'ياسر سلامة', src: 'https://quran.tv/mp3/roqya/files/007.mp3' },
    { name: 'الهنجر الذهبية', title: 'الهنجر الذهبية', src: 'hanajir-dhahabiyya.mp3', hint: 'الرقية الشرعية — ملف MP3 محفوظ على الموقع.' }
  ];
  const $ = s => document.querySelector(s);
  const grid = $('#rqGrid');
  if (!grid) return;
  const audio = $('#rqa');
  const btn = $('#rqPlay');
  const nowEl = $('#rqNow'), stateEl = $('#rqState');
  const seek = $('#rqSeek'), timeEl = $('#rqTime');
  const embed = $('#rqEmbed'), hint = $('#rqHint');
  const repBtn = $('#rqRepeat');
  const qa = $('#qa');
  let idx = 0, embedOn = false, repeat = false;

  const fmt = t => {
    t = Math.max(0, Math.floor(t || 0));
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  };
  const state = s => { if (stateEl) stateEl.textContent = s; };

  RUQYA.forEach((r, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rqchip';
    b.textContent = r.name;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => pick(i, true));
    grid.appendChild(b);
  });

  function paint() {
    [...grid.children].forEach((b, i) => {
      b.classList.toggle('on', i === idx);
      b.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
    });
    if (nowEl) nowEl.textContent = RUQYA[idx].title || 'الشيخ ' + RUQYA[idx].name;
    if (hint) hint.textContent = RUQYA[idx].hint || 'الرقية الشرعية كاملة بصوت الشيخ ' + RUQYA[idx].name + '.';
  }

  function stopEmbed() {
    if (!embedOn) return;
    embedOn = false;
    if (ytPlayer && ytReady) { try { ytPlayer.stopVideo(); } catch (e) {} }
    if (embed) embed.hidden = true;
  }

  function stopAll() {
    audio.pause();
    stopEmbed();
    btn.classList.remove('on');
    state('جاهز');
  }

  function pick(i, play) {
    idx = i; paint();
    const r = RUQYA[i];
    audio.pause();
    audio.removeAttribute('src');
    try { audio.load(); } catch (e) {}
    stopEmbed();
    seek.disabled = true; seek.value = 0;
    timeEl.textContent = '0:00 / 0:00';
    btn.classList.remove('on');
    if (r.yt) {
      state('جاهز');
      if (play) playNow();
      return;
    }
    audio.src = r.src;
    audio.loop = repeat;
    state('جاهز');
    if (play) playNow();
  }

  function rqMedia() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'الرقية الشرعية',
        artist: 'الشيخ ' + RUQYA[idx].name,
        album: 'على روح المرحوم أحمد محمد أبو شحاته'
      });
      navigator.mediaSession.setActionHandler('play', () => playNow());
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
      navigator.mediaSession.setActionHandler('previoustrack', null);
      navigator.mediaSession.setActionHandler('nexttrack', null);
    } catch (e) {}
  }

  /* مشغل يوتيوب الرسمي — بيتحمّل أول مرة بس لما حد يشغّل رقية الشيخ */
  let ytPlayer = null, ytReady = false;

  function loadYtApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    if (!window.__rqYtApi) {
      window.__rqYtApi = new Promise(res => {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { try { if (typeof prev === 'function') prev(); } catch (e) {} res(); };
        const sc = document.createElement('script');
        sc.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(sc);
      });
    }
    window.__rqYtApi.then(cb);
  }

  function ensureYt(id) {
    loadYtApi(() => {
      if (!ytPlayer) {
        ytPlayer = new YT.Player('rqYt', {
          videoId: id,
          playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, origin: location.origin },
          events: {
            onReady: e => { ytReady = true; try { e.target.playVideo(); } catch (err) {} },
            onStateChange: e => {
              const YTS = window.YT.PlayerState;
              if (e.data === YTS.PLAYING) { btn.classList.add('on'); state('بيشتغل من يوتيوب'); }
              else if (e.data === YTS.PAUSED) { btn.classList.remove('on'); state('متوقف'); }
              else if (e.data === YTS.ENDED) {
                if (repeat) {
                  try { e.target.seekTo(0); e.target.playVideo(); } catch (err) {}
                  state('بيشتغل من يوتيوب');
                } else { btn.classList.remove('on'); state('خلصت'); }
              }
            }
          }
        });
      } else if (ytReady) {
        try { ytPlayer.loadVideoById(id); ytPlayer.playVideo(); } catch (e) {}
      } else {
        try { ytPlayer.cueVideoById(id); } catch (e) {}
      }
    });
  }

  function playNow() {
    const r = RUQYA[idx];
    if (qa && !qa.paused) qa.pause();
    if (r.yt) {
      if (embed) embed.hidden = false;
      embedOn = true;
      btn.classList.add('on');
      state('بيحمّل من يوتيوب…');
      ensureYt(r.yt);
      return;
    }
    rqMedia();
    audio.play().then(() => { btn.classList.add('on'); state('بيشتغل'); })
      .catch(() => { btn.classList.remove('on'); state('اضغط تشغيل'); });
  }

  /* تكرار الرقية — مقفول افتراضيًا، والزرار بيفضل ظاهر على/أوف */
  if (repBtn) {
    repBtn.addEventListener('click', () => {
      repeat = !repeat;
      repBtn.classList.toggle('on', repeat);
      repBtn.setAttribute('aria-pressed', repeat ? 'true' : 'false');
      audio.loop = repeat;
    });
  }

  btn.addEventListener('click', () => {
    const r = RUQYA[idx];
    if (r.yt) {
      if (!embedOn) { playNow(); return; }
      if (ytPlayer && ytReady) {
        const st = ytPlayer.getPlayerState();
        const YTS = window.YT.PlayerState;
        if (st === YTS.PLAYING) { try { ytPlayer.pauseVideo(); } catch (e) {} }
        else if (st === YTS.PAUSED || st === YTS.CUED) { try { ytPlayer.playVideo(); } catch (e) {} }
        else { stopEmbed(); btn.classList.remove('on'); state('جاهز'); }
      } else { stopEmbed(); btn.classList.remove('on'); state('جاهز'); }
      return;
    }
    if (audio.paused) playNow();
    else audio.pause();
  });

  audio.addEventListener('play', () => btn.classList.add('on'));
  audio.addEventListener('playing', () => state('بيشتغل'));
  audio.addEventListener('waiting', () => state('بيحمّل…'));
  audio.addEventListener('pause', () => { btn.classList.remove('on'); state('متوقف'); });
  audio.addEventListener('ended', () => { btn.classList.remove('on'); state('خلصت'); });
  audio.addEventListener('error', () => {
    if (audio.getAttribute('src')) { btn.classList.remove('on'); state('مش قادر يجيب الرقية'); }
  });
  ['timeupdate', 'durationchange', 'loadedmetadata', 'emptied', 'seeked'].forEach(ev => {
    audio.addEventListener(ev, () => {
      const hasDur = isFinite(audio.duration) && audio.duration > 0;
      seek.disabled = !hasDur;
      if (hasDur) seek.value = Math.round(audio.currentTime / audio.duration * 1000);
      timeEl.textContent = fmt(audio.currentTime) + ' / ' + (hasDur ? fmt(audio.duration) : '0:00');
    });
  });
  seek.addEventListener('input', () => {
    if (isFinite(audio.duration) && audio.duration > 0) {
      try { audio.currentTime = seek.value / 1000 * audio.duration; } catch (e) {}
    }
  });

  /* نفس مفتاح الصوت بتاع المشغل الرئيسي */
  const vol = $('#qVol');
  const syncVol = () => { audio.volume = (Number(vol && vol.value) || 70) / 100; };
  syncVol();
  if (vol) vol.addEventListener('input', syncVol);

  /* مفيش صوتين مع بعض */
  if (qa) {
    qa.addEventListener('play', () => { audio.pause(); stopEmbed(); btn.classList.remove('on'); });
  }

  /* مؤقت النوم بيوقف الرقية كمان */
  const toastEl = $('#toast');
  if (toastEl) {
    new MutationObserver(() => {
      if ((toastEl.textContent || '').indexOf('خلص الوقت') >= 0) stopAll();
    }).observe(toastEl, { childList: true, characterData: true, subtree: true });
  }

  pick(0, false);
})();
