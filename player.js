(function () {
  const musicTracks = [
    {
      src: 'assets/audio/napotom.mp3',
      title: 'НА ПОТОМ',
      description: 'WillyWonkka',
      cover: 'assets/img/covers/napotom.jpg',
    },

    {
      src: 'assets/audio/voice.mp3',
      title: 'VOICE',
      description: 'WillyWonkka',
      cover: 'assets/img/covers/voice.jpg',
    },

    {
      src: 'assets/audio/huliganka.mp3',
      title: 'ХУЛИГАНКА',
      description: 'Заноза',
      cover: 'assets/img/covers/huliganka.jpg',
    },

    {
      src: 'assets/audio/dotla.mp3',
      title: 'ДОТЛА',
      description: 'WillyWonkka',
      cover: 'assets/img/covers/dotla.jpg',
    },

    {
      src: 'assets/audio/ostanovis.mp3',
      title: 'ОСТАНОВИСЬ',
      description: 'Ксюша Рокс',
      cover: 'assets/img/covers/ostanovis.jpg',
    },

    {
      src: 'assets/audio/bezzvuchnyrezhim.mp3',
      title: 'БЕЗЗВУЧНЫЙ РЕЖИМ',
      description: 'бит для одного из треков альбома "Последний" Саши Ресторатора',
      cover: 'assets/img/covers/bezzvuchnyrezhim.jpg',
    },

    {
      src: 'assets/audio/kabardinka.mp3',
      title: 'КАБАРДИНКА',
      description:
        'аранжировка в стиле современного поп-шансона с живыми и синтезированными инструментами под демку из SUNO под текст и жанр дуэта KABAR & DINA',
      cover: 'assets/img/covers/kabardinka.jpg',
    },

    {
      src: 'assets/audio/ktotebyaobidel.mp3',
      title: 'КТО ТЕБЯ ОБИДЕЛ',
      description:
        'аранжировка для Ксюши Рокс по демке из SUNO в стиле поп-рок с живыми и виртуальными инструментами',
      cover: 'assets/img/covers/ktotebyaobidel.jpg',
    },

    {
      src: 'assets/audio/yapomny.mp3',
      title: 'Я ПОМНЮ',
      description:
        'аранжировка для Ксюши Рокс по демке из SUNO в стиле поп-рок с живыми и виртуальными инструментами',
      cover: 'assets/img/covers/yapomny.jpg',
    },

    {
      src: 'assets/audio/grustnyepesni.mp3',
      title: 'ГРУСТНЫЕ ПЕСНИ',
      description: 'аранжирова под текст и гармонию Ульяны rebelle в стиле песен Mary Gu',
      cover: 'assets/img/covers/grustnyepesni.jpg',
    },

    {
      src: 'assets/audio/nomera.mp3',
      title: 'НОМЕРА',
      description: 'аранжирова под текст и гармонию sorry, we are closed в стиле поп-панк',
      cover: 'assets/img/covers/nomera.jpg',
    },

    {
      src: 'assets/audio/slovnomenyatutnet.mp3',
      title: 'СЛОВНО МЕНЯ ТУТ НЕТ',
      description: 'дебютный релиз The You-Jin Experience, полностью подготовленный в нашей студии',
      cover: 'assets/img/covers/slovnomenyatutnet.jpg',
    },

    {
      src: 'assets/audio/kadry.mp3',
      title: 'КАДРЫ',
      description:
        'сделали лёгкую гитарную аранжировку для нового совместного синглаа Саши Носика и WillyWonkka',
      cover: 'assets/img/covers/kadry.jpg',
    },
  ];

  const audioPlayer = document.querySelector('[data-audio-player]');
  if (audioPlayer) {
    const audio = audioPlayer.querySelector('[data-audio]');
    const playButton = audioPlayer.querySelector('[data-action="play"]');
    const prevButton = audioPlayer.querySelector('[data-action="prev"]');
    const nextButton = audioPlayer.querySelector('[data-action="next"]');
    const copy = audioPlayer.querySelector('.artel-case-copy');
    const title = audioPlayer.querySelector('[data-track-title]');
    const description = audioPlayer.querySelector('[data-track-description]');
    const cover = audioPlayer.querySelector('[data-track-cover]');
    const background = audioPlayer.querySelector('.artel-case-player-bg');
    const progress = audioPlayer.querySelector('[data-progress]');
    const currentTimeLabel = audioPlayer.querySelector('[data-current-time]');
    const durationLabel = audioPlayer.querySelector('[data-duration]');
    const coverWrap = audioPlayer.querySelector('.artel-case-cover-wrap');
    const visualizer = audioPlayer.querySelector('[data-visualizer]');

    let currentIndex = 0;
    let audioContext = null;
    let analyser = null;
    let sourceNode = null;
    let visualizerFrame = null;
    let visualizerReady = false;
    let changeTimer = null;

    const formatTime = (seconds) => {
      if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
      const minutes = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60)
        .toString()
        .padStart(2, '0');
      return `${minutes}:${secs}`;
    };

    const resetProgress = () => {
      progress.value = 0;
      progress.style.setProperty('--progress', '0%');
      currentTimeLabel.textContent = '0:00';
      durationLabel.textContent = '0:00';
    };

    const renderEmpty = () => {
      title.textContent = 'Нет доступных треков';
      description.textContent = '';
      cover.hidden = true;
      cover.removeAttribute('src');
      background.style.removeProperty('--player-cover');
      playButton.disabled = true;
      prevButton.disabled = true;
      nextButton.disabled = true;
    };

    const applyTrack = (index, autoplay = false) => {
      if (!musicTracks.length) {
        renderEmpty();
        return;
      }

      currentIndex = (index + musicTracks.length) % musicTracks.length;
      const track = musicTracks[currentIndex];

      audio.pending = track.src;
      if (autoplay) {
        audio.src = track.src;
      } else {
        audio.removeAttribute('src');
      }
      title.textContent = track.title || 'Без названия';
      description.textContent = track.description || '';
      resetProgress();

      if (track.cover) {
        cover.src = track.cover;
        cover.alt = track.title ? `Обложка: ${track.title}` : 'Обложка трека';
        cover.hidden = false;
        background.style.setProperty('--player-cover', `url("${track.cover}")`);
      } else {
        cover.hidden = true;
        cover.removeAttribute('src');
        background.style.removeProperty('--player-cover');
      }

      if (audio.src) audio.load();
      if (autoplay) audio.play().catch(() => {});
    };

    const loadTrack = (index, autoplay = false, direction = 'next') => {
      if (!musicTracks.length) {
        renderEmpty();
        return;
      }

      const normalizedIndex = (index + musicTracks.length) % musicTracks.length;
      if (normalizedIndex === currentIndex && cover.src) {
        if (autoplay && audio.paused) audio.play().catch(() => {});
        return;
      }

      if (changeTimer) clearTimeout(changeTimer);

      copy?.classList.remove('is-text-changing', 'is-text-entering');
      void copy?.offsetWidth;
      copy?.classList.add('is-text-changing');

      coverWrap.classList.remove(
        'is-changing-next',
        'is-changing-prev',
        'is-entering-next',
        'is-entering-prev',
      );
      void coverWrap.offsetWidth;
      coverWrap.classList.add(direction === 'prev' ? 'is-changing-prev' : 'is-changing-next');

      changeTimer = setTimeout(() => {
        applyTrack(normalizedIndex, autoplay);

        copy?.classList.remove('is-text-changing');
        void copy?.offsetWidth;
        copy?.classList.add('is-text-entering');

        coverWrap.classList.remove('is-changing-next', 'is-changing-prev');
        void coverWrap.offsetWidth;
        const enterClass = direction === 'prev' ? 'is-entering-prev' : 'is-entering-next';
        coverWrap.classList.add(enterClass);

        setTimeout(() => {
          copy?.classList.remove('is-text-entering');
          coverWrap.classList.remove(enterClass);
        }, 620);
      }, 300);
    };

    const resizeVisualizer = () => {
      if (!visualizer) return;
      const rect = visualizer.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (visualizer.width !== width || visualizer.height !== height) {
        visualizer.width = width;
        visualizer.height = height;
      }
    };

    const setupVisualizer = () => {
      if (!visualizer || visualizerReady) return true;
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;

        audioContext = new AudioContextClass();
        sourceNode = audioContext.createMediaElementSource(audio);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.82;
        analyser.minDecibels = -90;
        analyser.maxDecibels = -12;
        sourceNode.connect(analyser);
        analyser.connect(audioContext.destination);

        visualizerReady = true;
        resizeVisualizer();
        return true;
      } catch (error) {
        audioContext?.close?.().catch?.(() => {});
        audioContext = null;
        analyser = null;
        sourceNode = null;
        return false;
      }
    };

    const stopVisualizer = () => {
      if (visualizerFrame) {
        cancelAnimationFrame(visualizerFrame);
        visualizerFrame = null;
      }
    };

    const drawVisualizer = () => {
      if (!visualizer || !analyser) return;

      resizeVisualizer();

      const ctx = visualizer.getContext('2d');
      const width = visualizer.width;
      const height = visualizer.height;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const render = () => {
        visualizerFrame = requestAnimationFrame(render);
        analyser.getByteFrequencyData(data);

        ctx.clearRect(0, 0, width, height);

        const bars = Math.min(128, Math.floor(width / (dpr * 7)));
        const gap = Math.max(2 * dpr, width / (bars * 8));
        const barWidth = Math.max(1, (width - gap * (bars - 1)) / bars);
        const baseY = height - 8 * dpr;

        for (let i = 0; i < bars; i++) {
          // Logarithmic-ish frequency mapping: more useful musical frequencies, less empty treble.
          const start = Math.floor(Math.pow(i / bars, 1.75) * (data.length - 1));
          const end = Math.max(
            start + 1,
            Math.floor(Math.pow((i + 1) / bars, 1.75) * (data.length - 1)),
          );
          let peak = 0;
          for (let j = start; j < end; j++) peak = Math.max(peak, data[j]);

          const normalized = Math.pow(peak / 255, 1.35);
          const barHeight = normalized * height * 0.82;
          if (barHeight < 1.5 * dpr) continue;

          const x = i * (barWidth + gap);
          const gradient = ctx.createLinearGradient(0, baseY - barHeight, 0, baseY);
          gradient.addColorStop(0, 'rgba(250,250,252,.58)');
          gradient.addColorStop(0.55, 'rgba(255,138,0,.48)');
          gradient.addColorStop(1, 'rgba(255,138,0,.08)');

          ctx.fillStyle = gradient;
          ctx.fillRect(x, baseY - barHeight, barWidth, barHeight);
        }
      };

      render();
    };

    const startVisualizer = async () => {
      if (!setupVisualizer()) return;
      try {
        if (audioContext?.state === 'suspended') await audioContext.resume();
      } catch (_) {}
      audioPlayer.classList.add('is-visualizing');
      stopVisualizer();
      drawVisualizer();
    };

    const clearVisualizer = () => {
      stopVisualizer();
      if (!visualizer) return;
      const ctx = visualizer.getContext('2d');
      ctx.clearRect(0, 0, visualizer.width, visualizer.height);
      audioPlayer.classList.remove('is-visualizing');
    };

    window.addEventListener('resize', resizeVisualizer, { passive: true });

    playButton.addEventListener('click', () => {
      if (!audio.src && audio.pending) {
        audio.src = audio.pending;
        audio.load();
      }
      if (!audio.src) return;
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    });

    progress.addEventListener('input', () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      audio.currentTime = (Number(progress.value) / 100) * audio.duration;
    });

    audio.addEventListener('loadedmetadata', () => {
      durationLabel.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('timeupdate', () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const percent = (audio.currentTime / audio.duration) * 100;
      progress.value = percent;
      progress.style.setProperty('--progress', `${percent}%`);
      currentTimeLabel.textContent = formatTime(audio.currentTime);
    });

    prevButton.addEventListener('click', () => loadTrack(currentIndex - 1, true, 'prev'));
    nextButton.addEventListener('click', () => loadTrack(currentIndex + 1, true, 'next'));

    audio.addEventListener('play', () => {
      playButton.textContent = '❚❚';
      playButton.setAttribute('aria-label', 'Пауза');
      audioPlayer.classList.add('is-playing');
      startVisualizer();
    });

    audio.addEventListener('pause', () => {
      playButton.textContent = '▶\uFE0E';
      playButton.setAttribute('aria-label', 'Воспроизвести');
      audioPlayer.classList.remove('is-playing');
      clearVisualizer();
    });

    audio.addEventListener('ended', () => loadTrack(currentIndex + 1, true, 'next'));

    const randomInitialIndex = Math.floor(Math.random() * musicTracks.length);
    loadTrack(randomInitialIndex, false);
  }
})();
(function () {
  var audio = document.querySelector('[data-audio]'),
    box = document.querySelector('[data-volume-box]');
  if (!audio || !box) return;
  var range = box.querySelector('[data-volume]'),
    mute = box.querySelector('[data-mute]');
  // iOS не даёт менять громкость программно — прячем регулятор
  var t = audio.volume;
  audio.volume = 0.5;
  if (Math.abs(audio.volume - 0.5) > 0.01) {
    box.style.display = 'none';
    return;
  }
  audio.volume = t;
  var vol = 1;
  try {
    var sv = parseFloat(localStorage.getItem('artelVol'));
    if (sv >= 0 && sv <= 1) vol = sv;
  } catch (e) {}
  var last = vol || 0.7;
  function paint() {
    var v = audio.muted ? 0 : audio.volume;
    range.value = Math.round(v * 100);
    range.style.setProperty('--volume', Math.round(v * 100) + '%');
    box.classList.toggle('is-muted', v === 0);
    mute.setAttribute('aria-label', v === 0 ? 'Включить звук' : 'Выключить звук');
  }
  function apply(v, save) {
    audio.volume = v;
    audio.muted = v === 0;
    if (v > 0) last = v;
    if (save) {
      try {
        localStorage.setItem('artelVol', String(v));
      } catch (e) {}
    }
    paint();
  }
  range.addEventListener('input', function () {
    apply(range.value / 100, true);
  });
  mute.addEventListener('click', function () {
    if (audio.muted || audio.volume === 0) apply(last, true);
    else apply(0, true);
  });
  apply(vol, false);
  audio.addEventListener('volumechange', paint);
})();
