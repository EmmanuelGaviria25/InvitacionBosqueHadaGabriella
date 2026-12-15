(function () {
  'use strict';

  var SCENES = [
    {
      index: 0,
      src: 'videos/Top-down_cinematic_slow_zoom-in_toward_cb50fce2.mp4',
      title: 'Portada del libro encantado'
    },
    {
      index: 1,
      src: 'videos/Close-up_angled_shot_where_a_ecfc119a.mp4',
      title: 'Jardín mágico desplegable'
    },
    {
      index: 2,
      src: 'videos/Wide_high-angle_smooth_camera_pan_4cf43270.mp4',
      title: '¡Hola! Soy Gaby'
    },
    {
      index: 3,
      src: 'videos/Close-up,_gentle_slow_zoom_onto_b161f5c5.mp4',
      title: 'Arco de rosas en el jardín'
    },
    {
      index: 4,
      src: 'videos/First-person_camera_transition_smoothly_moving_530981a9.mp4',
      title: 'La varita de estrella'
    },
    {
      index: 5,
      src: 'videos/Low-angle,_close-up_tracking_shot_of_ad237418.mp4',
      title: 'Camino a la invitación'
    },
    {
      index: 6,
      src: 'videos/Smooth,_slow_settling_camera_shot_f1000f30.mp4',
      title: 'Invitación'
    }
  ];

  var INVITATION_TEXT = [
    'El Bosque Encantado de Gabriella',
    '¡Te espero para celebrar mi Primer Añito!',
    '',
    'Fecha: Sábado, 16 de Enero del 2027',
    'Hora: 2:00 PM',
    'Lugar: El Jardín Encantado',
    '',
    '¡No faltes a este día lleno de magia!'
  ].join('\n');

  var BG_MUSIC_VOLUME = 0.2;
  var VIDEO_SFX_VOLUME = 0.45;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var stage = document.getElementById('stage');
  var bgMusic = document.getElementById('bg-music');
  var videos = SCENES.map(function (s) {
    return document.getElementById('scene-video-' + s.index);
  });
  var dots = Array.prototype.slice.call(document.querySelectorAll('#scene-dots .scene-dot'));
  var sceneCounter = document.getElementById('scene-counter');
  var introOverlay = document.getElementById('intro-overlay');
  var btnStart = document.getElementById('btn-start');
  var bottomHud = document.getElementById('bottom-hud');
  var btnRsvp = document.getElementById('btn-rsvp');
  var btnReplayAll = document.getElementById('btn-replay-all');
  var btnMute = document.getElementById('btn-mute');
  var iconSoundOn = document.getElementById('icon-sound-on');
  var iconSoundOff = document.getElementById('icon-sound-off');
  var btnCleanView = document.getElementById('btn-clean-view');
  var btnRestoreHud = document.getElementById('btn-restore-hud');
  var sceneLoader = document.getElementById('scene-loader');
  var rsvpModal = document.getElementById('rsvp-modal');
  var btnCloseModal = document.getElementById('btn-close-modal');
  var btnCopyDetails = document.getElementById('btn-copy-details');
  var btnDownloadIcs = document.getElementById('btn-download-ics');
  var toastEl = document.getElementById('toast');

  var state = {
    started: false,
    currentIndex: 0,
    maxReached: 0,
    isEnded: false,
    isMuted: false,
    cleanView: false,
    transitionToken: 0,
    handoffInFlightForToken: -1,
    endWatchRaf: null,
    prewarmTimer: null,
    toastTimer: null
  };

  /* -------------------- Sparkle & Firefly Canvas Engine -------------------- */
  var SparkleEngine = (function () {
    var ambientCanvas = document.getElementById('ambient-canvas');
    var sparkleCanvas = document.getElementById('sparkle-canvas');
    var ambientCtx = ambientCanvas ? ambientCanvas.getContext('2d') : null;
    var sparkleCtx = sparkleCanvas ? sparkleCanvas.getContext('2d') : null;
    var fireflies = [];
    var bursts = [];
    var rafId = null;

    function resizeCanvases() {
      if (ambientCanvas) {
        ambientCanvas.width = window.innerWidth;
        ambientCanvas.height = window.innerHeight;
      }
      if (sparkleCanvas && stage) {
        sparkleCanvas.width = stage.clientWidth;
        sparkleCanvas.height = stage.clientHeight;
      }
    }

    function initFireflies() {
      fireflies = [];
      var count = Math.min(28, Math.max(14, Math.floor(window.innerWidth / 55)));
      for (var i = 0; i < count; i++) {
        fireflies.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -0.12 - Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          rose: i % 2 === 0
        });
      }
    }

    function spawnBurst(originX, originY, count) {
      if (reducedMotion || !sparkleCanvas) return;
      var cx = typeof originX === 'number' ? originX : sparkleCanvas.width * 0.5;
      var cy = typeof originY === 'number' ? originY : sparkleCanvas.height * 0.5;
      var n = count || 26;
      for (var i = 0; i < n; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 0.7 + Math.random() * 2.6;
        bursts.push({
          x: cx + (Math.random() - 0.5) * 36,
          y: cy + (Math.random() - 0.5) * 36,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          r: 1.4 + Math.random() * 2.6,
          life: 1,
          decay: 0.015 + Math.random() * 0.018,
          rose: i % 2 === 0
        });
      }
    }

    function tick() {
      if (ambientCtx && ambientCanvas) {
        ambientCtx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
        for (var i = 0; i < fireflies.length; i++) {
          var f = fireflies[i];
          f.x += f.vx;
          f.y += f.vy;
          f.phase += 0.025;
          if (f.y < -10) f.y = ambientCanvas.height + 10;
          if (f.x < -10) f.x = ambientCanvas.width + 10;
          if (f.x > ambientCanvas.width + 10) f.x = -10;
          var alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(f.phase));
          ambientCtx.beginPath();
          ambientCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ambientCtx.fillStyle = (f.rose ? 'rgba(255, 200, 214, ' : 'rgba(255, 232, 208, ') + alpha.toFixed(3) + ')';
          ambientCtx.fill();
        }
      }

      if (sparkleCtx && sparkleCanvas) {
        sparkleCtx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
        for (var j = bursts.length - 1; j >= 0; j--) {
          var p = bursts[j];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.02;
          p.life -= p.decay;
          if (p.life <= 0) {
            bursts.splice(j, 1);
            continue;
          }
          sparkleCtx.beginPath();
          sparkleCtx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          sparkleCtx.fillStyle = (p.rose ? 'rgba(255, 200, 214, ' : 'rgba(255, 232, 208, ') + (p.life * 0.85).toFixed(3) + ')';
          sparkleCtx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (reducedMotion) return;
      resizeCanvases();
      initFireflies();
      window.addEventListener('resize', resizeCanvases);
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    }

    return {
      start: start,
      spawnBurst: spawnBurst
    };
  })();

  /* -------------------- UI Helpers -------------------- */
  function showToast(message) {
    if (!toastEl) return;
    window.clearTimeout(state.toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    state.toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 2800);
  }

  function updateMuteUI() {
    btnMute.setAttribute('aria-pressed', state.isMuted ? 'true' : 'false');
    btnMute.setAttribute('aria-label', state.isMuted ? 'Activar sonido' : 'Silenciar sonido');
    if (iconSoundOn) iconSoundOn.hidden = state.isMuted;
    if (iconSoundOff) iconSoundOff.hidden = !state.isMuted;
  }

  function startBgMusic(resetToStart) {
    if (!bgMusic) return;
    bgMusic.volume = BG_MUSIC_VOLUME;
    bgMusic.muted = state.isMuted;
    if (resetToStart) {
      try {
        bgMusic.currentTime = 0;
      } catch (e) {}
    }
    if (bgMusic.paused) {
      var p = bgMusic.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {});
      }
    }
  }

  function setCleanView(enabled) {
    state.cleanView = enabled;
    stage.classList.toggle('clean-view', enabled);
    btnCleanView.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btnRestoreHud.hidden = !enabled;
  }

  function updateHud() {
    var idx = state.currentIndex;
    var isFinal = idx === SCENES.length - 1;

    dots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === idx);
      dot.classList.toggle('is-completed', i < state.maxReached && i !== idx);
      if (i === idx) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    sceneCounter.textContent = isFinal ? 'Invitación' : (idx + 1) + ' / ' + SCENES.length;

    if (isFinal) {
      btnCleanView.hidden = false;
      bottomHud.hidden = !state.isEnded;
    } else {
      bottomHud.hidden = true;
      btnCleanView.hidden = true;
      if (state.cleanView) setCleanView(false);
    }
  }

  function preloadAround(index) {
    [index, index + 1].forEach(function (idx) {
      var vid = videos[idx];
      if (!vid) return;
      if (vid.preload !== 'auto') {
        vid.preload = 'auto';
        if (vid.readyState === 0) {
          vid.load();
        }
      }
    });
  }

  function sparkleCanvasReady() {
    return stage && stage.clientWidth > 0;
  }

  /* -------------------- Zero-Pause Video Transition Engine -------------------- */
  function waitForFirstFrame(video, fallbackMs, callback) {
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      video.removeEventListener('playing', onEvent);
      video.removeEventListener('timeupdate', onEvent);
      callback();
    }
    function onEvent() {
      finish();
    }
    if (typeof video.requestVideoFrameCallback === 'function') {
      video.requestVideoFrameCallback(finish);
      window.setTimeout(finish, fallbackMs);
    } else {
      video.addEventListener('playing', onEvent);
      video.addEventListener('timeupdate', onEvent);
      window.setTimeout(finish, fallbackMs);
    }
  }

  function stopEndWatcher() {
    if (state.endWatchRaf !== null) {
      window.cancelAnimationFrame(state.endWatchRaf);
      state.endWatchRaf = null;
    }
  }

  function clearPrewarmTimer() {
    if (state.prewarmTimer !== null) {
      window.clearTimeout(state.prewarmTimer);
      state.prewarmTimer = null;
    }
  }

  function schedulePrewarm(nextIdx, token) {
    clearPrewarmTimer();
    if (nextIdx >= SCENES.length) return;
    state.prewarmTimer = window.setTimeout(function () {
      state.prewarmTimer = null;
      if (token !== state.transitionToken || state.currentIndex === nextIdx) return;
      if (state.handoffInFlightForToken === token) return;

      var nextVid = videos[nextIdx];
      if (!nextVid) return;
      nextVid.muted = true;

      var p;
      try {
        p = nextVid.play();
      } catch (e) {
        return;
      }
      if (p && typeof p.then === 'function') {
        p.then(function () {
          if (token !== state.transitionToken || state.currentIndex === nextIdx || state.handoffInFlightForToken === token) {
            return;
          }
          nextVid.pause();
          try {
            nextVid.currentTime = 0;
          } catch (e) {}
        }).catch(function () {});
      }
    }, 450);
  }

  function playWithAudioFallback(video, token, forceMuted) {
    video.muted = forceMuted ? true : state.isMuted;
    var playPromise;
    try {
      playPromise = video.play();
    } catch (err) {
      playPromise = Promise.reject(err);
    }

    if (playPromise && typeof playPromise.then === 'function') {
      return playPromise.catch(function (err) {
        if (token !== state.transitionToken) return;
        if (!forceMuted && !state.isMuted && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
          state.isMuted = true;
          video.muted = true;
          if (bgMusic) bgMusic.muted = true;
          updateMuteUI();
          showToast('Sonido silenciado — toca el icono de sonido para activar');
          return video.play().catch(function () {});
        }
      });
    }
    return Promise.resolve();
  }

  function maybeSeamlessHandoff(idx) {
    if (idx >= SCENES.length - 1) return false;
    if (state.currentIndex !== idx || state.handoffInFlightForToken === state.transitionToken) return false;
    var vid = videos[idx];
    var nextVid = videos[idx + 1];
    if (!vid || !nextVid || !vid.duration || isNaN(vid.duration)) return false;

    if (vid.duration - vid.currentTime <= 0.22 && nextVid.readyState >= 2) {
      state.handoffInFlightForToken = state.transitionToken;
      stopEndWatcher();
      seamlessTransitionTo(idx + 1);
      return true;
    }
    return false;
  }

  function startEndWatcher(idx, token) {
    stopEndWatcher();
    if (idx >= SCENES.length - 1) return;

    function check() {
      if (token !== state.transitionToken || state.currentIndex !== idx) {
        state.endWatchRaf = null;
        return;
      }
      if (maybeSeamlessHandoff(idx)) {
        return;
      }
      state.endWatchRaf = window.requestAnimationFrame(check);
    }

    state.endWatchRaf = window.requestAnimationFrame(check);
  }

  function seamlessTransitionTo(targetIndex) {
    if (targetIndex < 0 || targetIndex >= SCENES.length) return;

    stopEndWatcher();
    clearPrewarmTimer();
    state.transitionToken += 1;
    var token = state.transitionToken;

    var prevIndex = state.currentIndex;
    var prevVideo = videos[prevIndex];
    var targetVideo = videos[targetIndex];
    var isFinalScene = targetIndex === SCENES.length - 1;

    // Pause only unrelated videos; keep prevVideo running until targetVideo renders frame 0
    videos.forEach(function (v, i) {
      if (i !== targetIndex && i !== prevIndex) {
        v.pause();
        v.classList.remove('is-active', 'is-previous');
      }
    });

    if (prevIndex !== targetIndex && prevVideo) {
      prevVideo.classList.add('is-previous');
    }

    state.currentIndex = targetIndex;
    if (targetIndex > state.maxReached) {
      state.maxReached = targetIndex;
    }
    state.isEnded = false;
    updateHud();
    preloadAround(targetIndex);

    try {
      if (targetVideo.currentTime >= 0.05) {
        targetVideo.currentTime = 0;
      }
    } catch (e) {}

    // Spin up targetVideo muted while prevVideo finishes its last frames
    playWithAudioFallback(targetVideo, token, true);
    startEndWatcher(targetIndex, token);
    schedulePrewarm(targetIndex + 1, token);

    waitForFirstFrame(targetVideo, 120, function () {
      if (token !== state.transitionToken) return;
      sceneLoader.hidden = true;

      targetVideo.muted = state.isMuted;
      if (prevIndex !== targetIndex && prevVideo) {
        prevVideo.muted = true;
        prevVideo.classList.remove('is-active');
      }
      targetVideo.classList.add('is-active');

      if (sparkleCanvasReady()) {
        SparkleEngine.spawnBurst(stage.clientWidth * 0.5, stage.clientHeight * 0.48, isFinalScene ? 36 : 22);
      }

      if (prevIndex !== targetIndex && prevVideo) {
        window.setTimeout(function () {
          if (token !== state.transitionToken) return;
          prevVideo.pause();
          prevVideo.classList.remove('is-previous');
          try {
            prevVideo.currentTime = 0;
          } catch (e) {}
        }, 90);
      }
    });
  }

  function goToScene(targetIndex, options) {
    if (targetIndex < 0 || targetIndex >= SCENES.length) return;
    var opts = options || {};

    stopEndWatcher();
    clearPrewarmTimer();
    state.transitionToken += 1;
    var token = state.transitionToken;

    if (!state.started) {
      state.started = true;
      startBgMusic(false);
      introOverlay.classList.add('is-hiding');
      window.setTimeout(function () {
        introOverlay.hidden = true;
      }, 320);
    }

    var prevIndex = state.currentIndex;
    var prevVideo = videos[prevIndex];
    var targetVideo = videos[targetIndex];
    var isFinalScene = targetIndex === SCENES.length - 1;

    videos.forEach(function (v, i) {
      if (i !== targetIndex) {
        v.pause();
      }
      if (i !== prevIndex && i !== targetIndex) {
        v.classList.remove('is-active', 'is-previous');
      }
    });

    if (prevIndex !== targetIndex && prevVideo) {
      prevVideo.classList.add('is-previous');
      prevVideo.classList.remove('is-active');
    }

    state.currentIndex = targetIndex;
    if (targetIndex > state.maxReached) {
      state.maxReached = targetIndex;
    }
    state.isEnded = false;
    updateHud();
    preloadAround(targetIndex);

    sceneLoader.hidden = targetVideo.readyState >= 3;

    try {
      targetVideo.currentTime = 0;
    } catch (e) {}

    playWithAudioFallback(targetVideo, token, false);
    startEndWatcher(targetIndex, token);
    schedulePrewarm(targetIndex + 1, token);

    waitForFirstFrame(targetVideo, 140, function () {
      if (token !== state.transitionToken) return;
      sceneLoader.hidden = true;
      targetVideo.classList.add('is-active');

      if (opts.triggerSparkles !== false && sparkleCanvasReady()) {
        SparkleEngine.spawnBurst(stage.clientWidth * 0.5, stage.clientHeight * 0.48, isFinalScene ? 36 : 24);
      }

      if (prevIndex !== targetIndex && prevVideo) {
        window.setTimeout(function () {
          if (token !== state.transitionToken) return;
          prevVideo.classList.remove('is-previous');
          try {
            prevVideo.currentTime = 0;
          } catch (e) {}
        }, 160);
      }
    });
  }

  function nextScene() {
    if (!state.started) {
      goToScene(0, { triggerSparkles: true });
      return;
    }
    if (state.currentIndex < SCENES.length - 1) {
      goToScene(state.currentIndex + 1, { triggerSparkles: true });
    }
  }

  function prevScene() {
    if (!state.started) return;
    if (state.currentIndex > 0) {
      goToScene(state.currentIndex - 1, { triggerSparkles: true });
    }
  }

  function replayCurrentScene() {
    goToScene(state.currentIndex, { triggerSparkles: true });
  }

  /* -------------------- Video Events -------------------- */
  videos.forEach(function (video, idx) {
    video.volume = VIDEO_SFX_VOLUME;
    if (idx === 0) {
      video.addEventListener('loadedmetadata', function () {
        if (!state.started) {
          try {
            video.currentTime = 0.01;
          } catch (e) {}
        }
      });
    }

    video.addEventListener('waiting', function () {
      if (state.started && state.currentIndex === idx) {
        sceneLoader.hidden = false;
      }
    });

    video.addEventListener('canplay', function () {
      if (state.currentIndex === idx) {
        sceneLoader.hidden = true;
      }
    });

    video.addEventListener('playing', function () {
      if (state.currentIndex === idx) {
        sceneLoader.hidden = true;
      }
    });

    video.addEventListener('timeupdate', function () {
      maybeSeamlessHandoff(idx);
    });

    video.addEventListener('ended', function () {
      if (state.currentIndex !== idx) return;
      stopEndWatcher();

      if (idx === SCENES.length - 1) {
        state.isEnded = true;
        updateHud();
        if (sparkleCanvasReady()) {
          SparkleEngine.spawnBurst(stage.clientWidth * 0.5, stage.clientHeight * 0.25, 34);
        }
        return;
      }

      if (state.handoffInFlightForToken !== state.transitionToken) {
        state.handoffInFlightForToken = state.transitionToken;
        seamlessTransitionTo(idx + 1);
      }
    });

    video.addEventListener('error', function () {
      if (state.currentIndex === idx) {
        sceneLoader.hidden = true;
        showToast('No se pudo cargar la escena ' + (idx + 1));
      }
    });
  });

  /* -------------------- Modal, Clipboard & ICS -------------------- */
  function openModal() {
    rsvpModal.hidden = false;
    btnCloseModal.focus();
  }

  function closeModal() {
    rsvpModal.hidden = true;
  }

  function copyInvitation() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(INVITATION_TEXT).then(function () {
        showToast('Invitación copiada al portapapeles');
      }).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  function fallbackCopy() {
    var ta = document.createElement('textarea');
    ta.value = INVITATION_TEXT;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Invitación copiada al portapapeles');
    } catch (e) {
      showToast('No se pudo copiar automáticamente');
    }
    document.body.removeChild(ta);
  }

  function downloadICS() {
    var ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Bosque Encantado de Gabriella//Invitacion V2//ES',
      'BEGIN:VEVENT',
      'UID:gabriella-primer-anito-v2@bosqueencantado',
      'SUMMARY:Primer Añito de Gabriella — El Bosque Encantado',
      'DESCRIPTION:¡Te espero para celebrar mi Primer Añito! ¡No faltes a este día lleno de magia!',
      'LOCATION:El Jardín Encantado',
      'DTSTART:20270116T140000',
      'DTEND:20270116T170000',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Bosque_Encantado_Gabriella_V2.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast('Evento guardado para tu calendario');
  }

  /* -------------------- Controls & Gestures -------------------- */
  btnStart.addEventListener('click', function () {
    startBgMusic(false);
    goToScene(0, { triggerSparkles: true });
  });

  btnReplayAll.addEventListener('click', function () {
    startBgMusic(true);
    goToScene(0, { triggerSparkles: true });
  });

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var target = parseInt(dot.getAttribute('data-scene'), 10);
      if (!isNaN(target)) {
        goToScene(target, { triggerSparkles: true });
      }
    });
  });

  btnMute.addEventListener('click', function () {
    state.isMuted = !state.isMuted;
    var activeVid = videos[state.currentIndex];
    if (activeVid) {
      activeVid.muted = state.isMuted;
    }
    if (bgMusic) {
      bgMusic.muted = state.isMuted;
      if (!state.isMuted && state.started && bgMusic.paused) {
        startBgMusic(false);
      }
    }
    updateMuteUI();
  });

  btnCleanView.addEventListener('click', function () {
    setCleanView(!state.cleanView);
  });

  btnRestoreHud.addEventListener('click', function () {
    setCleanView(false);
  });

  btnRsvp.addEventListener('click', openModal);
  btnCloseModal.addEventListener('click', closeModal);
  rsvpModal.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute('data-close-modal') === 'true') {
      closeModal();
    }
  });
  btnCopyDetails.addEventListener('click', copyInvitation);
  btnDownloadIcs.addEventListener('click', downloadICS);

  // Touch swipe navigation
  var touchStartX = 0;
  var touchStartY = 0;
  stage.addEventListener('touchstart', function (e) {
    if (!e.touches || e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  stage.addEventListener('touchend', function (e) {
    if (!rsvpModal.hidden || !e.changedTouches || e.changedTouches.length !== 1) return;
    var dx = e.changedTouches[0].clientX - touchStartX;
    var dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        nextScene();
      } else {
        prevScene();
      }
    }
  }, { passive: true });

  // Keyboard navigation
  document.addEventListener('keydown', function (e) {
    if (!rsvpModal.hidden) {
      if (e.key === 'Escape') {
        closeModal();
      }
      return;
    }

    if (e.key === 'Escape' && state.cleanView) {
      setCleanView(false);
      return;
    }

    var tag = document.activeElement ? document.activeElement.tagName : '';
    var onControl = tag === 'BUTTON' || tag === 'A';

    if (e.key === 'ArrowRight' || ((e.key === ' ' || e.key === 'Enter') && !onControl)) {
      e.preventDefault();
      nextScene();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevScene();
    } else if (e.key === 'r' || e.key === 'R') {
      replayCurrentScene();
    } else if (e.key === 'm' || e.key === 'M') {
      btnMute.click();
    }
  });

  // Init
  if (bgMusic) {
    bgMusic.volume = BG_MUSIC_VOLUME;
  }
  updateMuteUI();
  updateHud();
  SparkleEngine.start();
})();
