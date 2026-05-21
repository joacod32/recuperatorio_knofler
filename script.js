
'use strict';


const FRASES = [
  "La práctica constante convierte al principiante en maestro.",
  "El teclado es el arma del escritor moderno.",
  "Cada segundo cuenta cuando la velocidad es la clave.",
  "Escribir rápido y sin errores es un arte que se aprende.",
  "La tecnología avanza pero la habilidad humana la supera.",
  "Los dedos ágiles dominan el mundo digital sin esfuerzo.",
  "Un gran programador escribe código claro y veloz.",
  "La velocidad sin precisión no sirve de nada en este duelo.",
  "El ritmo constante gana la carrera contra el tiempo.",
  "Concentración total es el secreto de los campeones.",
  "El que escribe más rápido tiene la ventaja en el duelo.",
  "Mantén la calma y escribe con seguridad cada letra.",
  "La mente y los dedos deben trabajar en perfecta sintonía.",
  "Un error puede costar la victoria, así que concéntrate.",
  "El desafío es simple: sé más veloz que tu rival.",
  "La disciplina diaria es la base del éxito sostenido.",
  "Cada palabra escrita es un paso hacia la maestría total.",
  "El campeón no nace, se forja con miles de horas de práctica.",
  "La perseverancia supera al talento cuando el talento no persevera.",
  "Velocidad y precisión son las dos alas del escribiente perfecto.",
  "Quien domina el teclado domina su tiempo y su destino.",
  "La rapidez mental se refleja en la agilidad de los dedos.",
  "Cada ronda es una nueva oportunidad de superar tu marca.",
  "El duelo comienza en la mente antes de llegar al teclado.",
  "Escribir bien y rápido es una habilidad que abre puertas.",
  "La práctica elimina el miedo y convierte el esfuerzo en hábito.",
  "Un error no define la partida; tu reacción sí lo hace.",
  "El verdadero rival siempre eres tú mismo y tu mejor tiempo.",
  "Los grandes logros comienzan con pequeñas decisiones diarias.",
  "La velocidad llega sola cuando la precisión se vuelve instinto.",
];

const state = {
  players: [
    { name: 'Jugador 1', times: [], ppms: [], accuracies: [], emoji: '⚡' },
    { name: 'Jugador 2', times: [], ppms: [], accuracies: [], emoji: '🔥' },
  ],
  totalRounds: 1,
  round: 0,
  currentPlayer: 0,
  currentPhrase: '',
  timerInterval: null,
  startTime: null,
  elapsedTime: 0,
  timerRunning: false,
  fraserUsadas: [],
  totalKeystrokes: 0,
  errorKeystrokes: 0,
};

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new AudioCtx();
  return audioCtx;
}

function playTone(freq, dur, type = 'sine', volume = 0.15) {
  try {
    const ctx  = getAudioCtx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + dur);
  } catch (_) {}
}

function soundKeyCorrect()  { playTone(880, 0.06, 'sine', 0.08); }
function soundKeyError()    { playTone(200, 0.12, 'sawtooth', 0.12); }
function soundComplete()    { playTone(1047, 0.12, 'sine', 0.18); setTimeout(() => playTone(1319, 0.18, 'sine', 0.18), 100); }
function soundStart()       { playTone(660, 0.1, 'sine', 0.12); }
function soundCountdown()   { playTone(440, 0.15, 'sine', 0.15); }
function soundCountdownGo() { playTone(880, 0.1, 'sine', 0.2); setTimeout(() => playTone(1100, 0.25, 'sine', 0.2), 80); }

const screens = {
  start:      document.getElementById('screen-start'),
  game:       document.getElementById('screen-game'),
  transition: document.getElementById('screen-transition'),
  final:      document.getElementById('screen-final'),
};

const el = {
  nameP1:      document.getElementById('name-p1'),
  nameP2:      document.getElementById('name-p2'),
  btnStart:    document.getElementById('btn-start'),
  startSubtitle: document.getElementById('start-subtitle'),

  roundCounter:         document.getElementById('round-counter'),
  roundDotsContainer:   document.getElementById('round-dots-container'),
  scoreNameP1:  document.getElementById('score-name-p1'),
  scoreNameP2:  document.getElementById('score-name-p2'),
  scoreTimeP1:  document.getElementById('score-time-p1'),
  scoreTimeP2:  document.getElementById('score-time-p2'),

  turnBanner:  document.getElementById('turn-banner'),
  turnName:    document.getElementById('turn-name'),
  turnEmoji:   document.getElementById('turn-emoji'),

  phraseContainer: document.querySelector('.phrase-container'),
  phraseDisplay: document.getElementById('phrase-display'),
  progressBar:   document.getElementById('progress-bar'),
  progressLabel: document.getElementById('progress-label'),
  timerDisplay:  document.getElementById('timer-display'),
  timerValue:    document.getElementById('timer-value'),
  livePpm:       document.getElementById('live-ppm'),
  liveAccuracy:  document.getElementById('live-accuracy'),
  liveErrors:    document.getElementById('live-errors'),
  typingInput:   document.getElementById('typing-input'),
  statusMsg:     document.getElementById('status-msg'),
  resultsList:   document.getElementById('results-list'),

  transitionIcon:  document.getElementById('transition-icon'),
  transitionTitle: document.getElementById('transition-title'),
  transitionMsg:   document.getElementById('transition-msg'),
  transitionTime:  document.getElementById('transition-time'),
  roundComparison: document.getElementById('round-comparison'),
  cmpP1:           document.getElementById('cmp-p1'),
  cmpP2:           document.getElementById('cmp-p2'),
  cmpNameP1:       document.getElementById('cmp-name-p1'),
  cmpNameP2:       document.getElementById('cmp-name-p2'),
  cmpTimeP1:       document.getElementById('cmp-time-p1'),
  cmpTimeP2:       document.getElementById('cmp-time-p2'),
  cmpStatsP1:      document.getElementById('cmp-stats-p1'),
  cmpStatsP2:      document.getElementById('cmp-stats-p2'),
  cmpWinnerP1:     document.getElementById('cmp-winner-p1'),
  cmpWinnerP2:     document.getElementById('cmp-winner-p2'),
  btnContinue:     document.getElementById('btn-continue'),

  winnerName:     document.getElementById('winner-name'),
  finalNameP1:    document.getElementById('final-name-p1'),
  finalNameP2:    document.getElementById('final-name-p2'),
  finalRoundsP1:  document.getElementById('final-rounds-p1'),
  finalRoundsP2:  document.getElementById('final-rounds-p2'),
  finalExtraP1:   document.getElementById('final-extra-p1'),
  finalExtraP2:   document.getElementById('final-extra-p2'),
  finalTotalP1:   document.getElementById('final-total-p1'),
  finalTotalP2:   document.getElementById('final-total-p2'),
  finalP1Card:    document.getElementById('final-p1-card'),
  finalP2Card:    document.getElementById('final-p2-card'),
  btnRestart:     document.getElementById('btn-restart'),

  countdownOverlay: document.getElementById('countdown-overlay'),
  countdownNumber:  document.getElementById('countdown-number'),
  countdownPlayerName: document.getElementById('countdown-player-name'),
};


function showScreen(name) {
  Object.entries(screens).forEach(([key, scr]) => {
    scr.classList.toggle('active', key === name);
  });
}

function fmtTime(seconds) {
  return seconds.toFixed(2) + 's';
}

function calcPPM(phrase, seconds) {
  if (seconds <= 0) return 0;
  const words = phrase.trim().split(/\s+/).length;
  return Math.round((words / seconds) * 60);
}

function pickPhrase() {
  if (state.fraserUsadas.length >= FRASES.length) state.fraserUsadas = [];
  let frase;
  do {
    frase = FRASES[Math.floor(Math.random() * FRASES.length)];
  } while (state.fraserUsadas.includes(frase));
  state.fraserUsadas.push(frase);
  return frase;
}


function runCountdown(playerName, onComplete) {
  const overlay = el.countdownOverlay;
  const numEl   = el.countdownNumber;
  const nameEl  = el.countdownPlayerName;

  nameEl.textContent = `Turno de ${playerName}`;
  overlay.classList.add('active');

  let count = 3;

  function tick() {
    numEl.classList.remove('go');
    numEl.style.animation = 'none';
    numEl.offsetHeight; // reflow
    numEl.style.animation = '';

    if (count > 0) {
      numEl.textContent = count;
      numEl.classList.remove('go');
      soundCountdown();
      count--;
      setTimeout(tick, 900);
    } else {
      numEl.textContent = '¡YA!';
      numEl.classList.add('go');
      soundCountdownGo();
      setTimeout(() => {
        overlay.classList.remove('active');
        onComplete();
      }, 700);
    }
  }

  tick();
}


function startTimer() {
  if (state.timerRunning) return;
  state.timerRunning = true;
  state.startTime = Date.now();
  el.timerDisplay.classList.add('timer-running');
  state.timerInterval = setInterval(() => {
    state.elapsedTime = (Date.now() - state.startTime) / 1000;
    el.timerValue.textContent = state.elapsedTime.toFixed(2);
    if (state.elapsedTime > 0) {
      const typed = el.typingInput.value;
      const words = typed.trim() ? typed.trim().split(/\s+/).length : 0;
      const ppm   = Math.round((words / state.elapsedTime) * 60);
      el.livePpm.textContent = ppm > 0 ? ppm : '—';
    }
  }, 50);
}

function stopTimer() {
  clearInterval(state.timerInterval);
  state.timerRunning = false;
  state.elapsedTime = (Date.now() - state.startTime) / 1000;
  el.timerDisplay.classList.remove('timer-running');
  el.timerValue.textContent = state.elapsedTime.toFixed(2);
}

function resetTimer() {
  clearInterval(state.timerInterval);
  state.timerRunning = false;
  state.elapsedTime = 0;
  el.timerValue.textContent = '0.00';
  el.timerDisplay.classList.remove('timer-running');
  el.livePpm.textContent = '—';
  el.liveAccuracy.textContent = '—';
  el.liveErrors.textContent = '0';
}


function renderPhrase(typed) {
  const phrase = state.currentPhrase;
  let html = '';
  for (let i = 0; i < phrase.length; i++) {
    const char = phrase[i];
    const safe = char === ' ' ? '&nbsp;' : char.replace(/&/g,'&amp;').replace(/</g,'&lt;');
    if (i < typed.length) {
      html += typed[i] === char
        ? `<span class="char-correct">${safe}</span>`
        : `<span class="char-wrong">${safe}</span>`;
    } else if (i === typed.length) {
      html += `<span class="char-cursor char-pending">${safe}</span>`;
    } else {
      html += `<span class="char-pending">${safe}</span>`;
    }
  }
  el.phraseDisplay.innerHTML = html;
}

function updateProgress(typed) {
  const pct = Math.round((typed.length / state.currentPhrase.length) * 100);
  el.progressBar.style.width = pct + '%';
  el.progressLabel.textContent = pct + '%';
}

function updateLiveAccuracy() {
  const total = state.totalKeystrokes;
  if (total === 0) { el.liveAccuracy.textContent = '—'; return; }
  const acc = Math.round(((total - state.errorKeystrokes) / total) * 100);
  el.liveAccuracy.textContent = acc + '%';
  el.liveErrors.textContent = state.errorKeystrokes;
}


function setupTurn() {
  const player = state.players[state.currentPlayer];
  const isP2   = state.currentPlayer === 1;

  el.turnName.textContent = player.name;
  el.turnEmoji.textContent = player.emoji;
  el.turnBanner.classList.toggle('p1-turn', !isP2);
  el.turnBanner.classList.toggle('p2-turn',  isP2);

  el.progressBar.className = 'progress-bar-fill';
  if (isP2) el.progressBar.classList.add('p2-progress');

  document.querySelector('.score-card.p1-card').classList.toggle('active-turn', !isP2);
  document.querySelector('.score-card.p2-card').classList.toggle('active-turn',  isP2);

  el.phraseContainer.classList.remove('phrase-complete');
  el.typingInput.classList.remove('input-complete');
  renderPhrase('');
  updateProgress('');

  el.typingInput.value = '';
  el.typingInput.disabled = true; 
  el.statusMsg.textContent = '';
  resetTimer();

  state.totalKeystrokes = 0;
  state.errorKeystrokes = 0;

  runCountdown(player.name, () => {
    el.typingInput.disabled = false;
    el.statusMsg.textContent = 'Cuando empieces a escribir, el cronómetro arranca automáticamente.';
    setTimeout(() => el.typingInput.focus(), 80);
    soundStart();
  });
}

function startRound() {
  state.currentPlayer = 0;
  state.currentPhrase = pickPhrase();
  updateRoundUI();
  setupTurn();
}

function updateRoundUI() {
  const r = state.round;
  const total = state.totalRounds;
  el.roundCounter.textContent = `${r + 1} / ${total}`;

  el.roundDotsContainer.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    if (i < r)       dot.classList.add('done-p1');
    else if (i === r) dot.classList.add('active');
    el.roundDotsContainer.appendChild(dot);
  }

  const sumP1 = state.players[0].times.reduce((a, b) => a + b, 0);
  const sumP2 = state.players[1].times.reduce((a, b) => a + b, 0);
  el.scoreTimeP1.textContent = state.players[0].times.length > 0 ? fmtTime(sumP1) : '—';
  el.scoreTimeP2.textContent = state.players[1].times.length > 0 ? fmtTime(sumP2) : '—';
}

function addResultRow(round, timeP1, timeP2, ppmP1, ppmP2) {
  const p1Name = state.players[0].name;
  const p2Name = state.players[1].name;
  const winnerBadge = timeP1 < timeP2
    ? `<span class="result-winner-badge">🏆 ${p1Name}</span>`
    : timeP2 < timeP1
      ? `<span class="result-winner-badge">🏆 ${p2Name}</span>`
      : `<span class="result-winner-badge">🤝 Empate</span>`;

  const row = document.createElement('div');
  row.className = 'result-row';
  row.innerHTML = `
    <span class="result-round">R${round + 1}</span>
    <div class="result-player result-p1">
      <span>${p1Name}</span>
      <span class="result-time">${fmtTime(timeP1)}</span>
      <span class="result-ppm">${ppmP1} PPM</span>
    </div>
    <div class="result-player result-p2">
      <span>${p2Name}</span>
      <span class="result-time">${fmtTime(timeP2)}</span>
      <span class="result-ppm">${ppmP2} PPM</span>
      ${winnerBadge}
    </div>
  `;
  el.resultsList.appendChild(row);
}


function completeTurn(time) {
  stopTimer();
  soundComplete();

  el.phraseContainer.classList.add('phrase-complete');
  el.typingInput.classList.add('input-complete');

  const player = state.players[state.currentPlayer];
  const ppm    = calcPPM(state.currentPhrase, time);
  const total  = state.totalKeystrokes;
  const acc    = total > 0
    ? Math.round(((total - state.errorKeystrokes) / total) * 100)
    : 100;

  player.times.push(time);
  player.ppms.push(ppm);
  player.accuracies.push(acc);

  if (state.currentPlayer === 0) {
    showTransition({
      icon: '✅',
      title: `¡Bien, ${player.name}!`,
      msg: `Ahora le toca a ${state.players[1].name}.`,
      time: fmtTime(time),
      showComparison: false,
      onContinue: () => {
        state.currentPlayer = 1;
        showScreen('game');
        setupTurn();
      }
    });
  } else {
    const r     = state.round;
    const timeP1 = state.players[0].times[r];
    const timeP2 = state.players[1].times[r];
    const ppmP1  = state.players[0].ppms[r];
    const ppmP2  = state.players[1].ppms[r];
    const accP1  = state.players[0].accuracies[r];
    const accP2  = state.players[1].accuracies[r];

    addResultRow(r, timeP1, timeP2, ppmP1, ppmP2);
    updateRoundUI();

    if (state.round < state.totalRounds - 1) {
      state.round++;
      showTransition({
        icon: '🎯',
        title: `Ronda ${r + 1} completa`,
        msg: '',
        time: '',
        showComparison: true,
        roundData: { timeP1, timeP2, ppmP1, ppmP2, accP1, accP2 },
        onContinue: () => {
          showScreen('game');
          startRound();
        }
      });
    } else {
      showTransition({
        icon: '🏁',
        title: `Ronda ${r + 1} completa`,
        msg: '',
        time: '',
        showComparison: true,
        roundData: { timeP1, timeP2, ppmP1, ppmP2, accP1, accP2 },
        onContinue: () => {
          showFinalScreen();
        }
      });
    }
  }
}


function showTransition({ icon, title, msg, time, showComparison, roundData, onContinue }) {
  el.transitionIcon.textContent = icon;
  el.transitionTitle.textContent = title;
  el.transitionMsg.textContent = msg;
  el.transitionTime.textContent = time;

  if (showComparison && roundData) {
    el.roundComparison.classList.remove('hidden');
    const { timeP1, timeP2, ppmP1, ppmP2, accP1, accP2 } = roundData;
    const p1 = state.players[0];
    const p2 = state.players[1];

    el.cmpNameP1.textContent = p1.name;
    el.cmpNameP2.textContent = p2.name;
    el.cmpTimeP1.textContent = fmtTime(timeP1);
    el.cmpTimeP2.textContent = fmtTime(timeP2);

    el.cmpStatsP1.innerHTML = `
      <div class="cmp-stat-row"><span>PPM</span><span>${ppmP1}</span></div>
      <div class="cmp-stat-row"><span>Precisión</span><span>${accP1}%</span></div>
    `;
    el.cmpStatsP2.innerHTML = `
      <div class="cmp-stat-row"><span>PPM</span><span>${ppmP2}</span></div>
      <div class="cmp-stat-row"><span>Precisión</span><span>${accP2}%</span></div>
    `;

    el.cmpP1.classList.remove('round-winner');
    el.cmpP2.classList.remove('round-winner');
    el.cmpWinnerP1.textContent = '';
    el.cmpWinnerP2.textContent = '';

    if (timeP1 < timeP2) {
      el.cmpP1.classList.add('round-winner');
      el.cmpWinnerP1.textContent = '🏆 GANADOR';
    } else if (timeP2 < timeP1) {
      el.cmpP2.classList.add('round-winner');
      el.cmpWinnerP2.textContent = '🏆 GANADOR';
    } else {
      el.cmpWinnerP1.textContent = '🤝 EMPATE';
      el.cmpWinnerP2.textContent = '🤝 EMPATE';
    }
  } else {
    el.roundComparison.classList.add('hidden');
  }

  const newBtn = el.btnContinue.cloneNode(true);
  el.btnContinue.parentNode.replaceChild(newBtn, el.btnContinue);
  el.btnContinue = document.getElementById('btn-continue');
  el.btnContinue.addEventListener('click', () => { onContinue(); }, { once: true });

  showScreen('transition');
}


function showFinalScreen() {
  const p1 = state.players[0];
  const p2 = state.players[1];

  const totalP1 = p1.times.reduce((a, b) => a + b, 0);
  const totalP2 = p2.times.reduce((a, b) => a + b, 0);

  el.finalNameP1.textContent = p1.name;
  el.finalNameP2.textContent = p2.name;

  el.finalRoundsP1.innerHTML = '';
  el.finalRoundsP2.innerHTML = '';

  for (let i = 0; i < state.totalRounds; i++) {
    const mkRow = (t, ppm) => {
      const d = document.createElement('div');
      d.className = 'final-round-item';
      d.innerHTML = `<span>Ronda ${i + 1}</span><span class="r-time">${fmtTime(t)} · ${ppm} PPM</span>`;
      return d;
    };
    el.finalRoundsP1.appendChild(mkRow(p1.times[i], p1.ppms[i]));
    el.finalRoundsP2.appendChild(mkRow(p2.times[i], p2.ppms[i]));
  }

  const avgPpmP1  = Math.round(p1.ppms.reduce((a,b)=>a+b,0) / p1.ppms.length);
  const avgPpmP2  = Math.round(p2.ppms.reduce((a,b)=>a+b,0) / p2.ppms.length);
  const avgAccP1  = Math.round(p1.accuracies.reduce((a,b)=>a+b,0) / p1.accuracies.length);
  const avgAccP2  = Math.round(p2.accuracies.reduce((a,b)=>a+b,0) / p2.accuracies.length);

  const mkExtra = (ppm, acc) => `
    <div class="final-extra-row">
      <span class="final-extra-label">PPM promedio</span>
      <span class="final-extra-val">${ppm}</span>
    </div>
    <div class="final-extra-row">
      <span class="final-extra-label">Precisión</span>
      <span class="final-extra-val">${acc}%</span>
    </div>
  `;
  el.finalExtraP1.innerHTML = mkExtra(avgPpmP1, avgAccP1);
  el.finalExtraP2.innerHTML = mkExtra(avgPpmP2, avgAccP2);

  el.finalTotalP1.textContent = fmtTime(totalP1);
  el.finalTotalP2.textContent = fmtTime(totalP2);

  let winnerName;
  if (totalP1 < totalP2) {
    winnerName = p1.name;
    el.finalP1Card.classList.add('winner-card');
    el.finalP2Card.classList.remove('winner-card');
  } else if (totalP2 < totalP1) {
    winnerName = p2.name;
    el.finalP2Card.classList.add('winner-card');
    el.finalP1Card.classList.remove('winner-card');
  } else {
    winnerName = '¡Empate!';
    el.finalP1Card.classList.add('winner-card');
    el.finalP2Card.classList.add('winner-card');
  }

  el.winnerName.textContent = winnerName;

  [0,150,300].forEach(d => setTimeout(() => playTone(1047, 0.15, 'sine', 0.2), d));
  setTimeout(() => playTone(1319, 0.3, 'sine', 0.2), 450);
  setTimeout(() => playTone(1568, 0.4, 'sine', 0.2), 650);

  showScreen('final');
  launchConfetti();
}


function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#00e5ff','#ff4d6d','#ffd60a','#39ff6e','#ff9f1c','#a855f7'];
  const pieces = [];
  const TOTAL  = 140;

  for (let i = 0; i < TOTAL; i++) {
    pieces.push({
      x:   Math.random() * canvas.width,
      y:   -10 - Math.random() * 200,
      w:   6 + Math.random() * 8,
      h:   10 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot:   Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.15,
      vx:  (Math.random() - 0.5) * 3,
      vy:  2.5 + Math.random() * 3,
      alpha: 1,
    });
  }

  let frame;
  let elapsed = 0;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    elapsed++;

    let alive = false;
    for (const p of pieces) {
      p.x  += p.vx;
      p.y  += p.vy;
      p.rot += p.rotSpeed;
      if (elapsed > 120) p.alpha -= 0.008;
      p.alpha = Math.max(p.alpha, 0);
      if (p.y < canvas.height + 20) alive = true;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (alive && elapsed < 280) {
      frame = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  if (frame) cancelAnimationFrame(frame);
  draw();
}


el.typingInput.addEventListener('input', (e) => {
  const typed  = e.target.value;
  const phrase = state.currentPhrase;

  if (!state.timerRunning && typed.length > 0) startTimer();

  const lastIdx = typed.length - 1;
  if (lastIdx >= 0) {
    state.totalKeystrokes++;
    if (typed[lastIdx] !== phrase[lastIdx]) {
      state.errorKeystrokes++;
      soundKeyError();
      el.typingInput.classList.add('error-shake');
      setTimeout(() => el.typingInput.classList.remove('error-shake'), 300);
    } else {
      soundKeyCorrect();
    }
    updateLiveAccuracy();
  }

  renderPhrase(typed);
  updateProgress(typed);

  if (typed === phrase) {
    el.typingInput.disabled = true;
    el.statusMsg.textContent = '¡Frase completada! ✨';
    completeTurn(state.elapsedTime);
  }
});

el.typingInput.addEventListener('paste', (e) => {
  e.preventDefault();
  el.statusMsg.textContent = '⚠️ No se permite pegar texto.';
});


let selectedRounds = 1;

document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedRounds = parseInt(btn.dataset.rounds, 10);
    // Actualizar subtítulo dinámicamente
    el.startSubtitle.textContent = selectedRounds === 1
      ? 'Duelo de velocidad · 2 jugadores · 1 ronda'
      : 'Duelo de velocidad · 2 jugadores · 3 rondas';
  });
});


function startGame() {
  state.players[0].name = el.nameP1.value.trim() || 'Jugador 1';
  state.players[1].name = el.nameP2.value.trim() || 'Jugador 2';
  state.totalRounds = selectedRounds;

  state.players[0].times = []; state.players[0].ppms = []; state.players[0].accuracies = [];
  state.players[1].times = []; state.players[1].ppms = []; state.players[1].accuracies = [];
  state.round = 0;
  state.fraserUsadas = [];
  el.resultsList.innerHTML = '';
  el.finalP1Card.classList.remove('winner-card');
  el.finalP2Card.classList.remove('winner-card');

  el.scoreNameP1.textContent = state.players[0].name;
  el.scoreNameP2.textContent = state.players[1].name;

  showScreen('game');
  startRound();
}

el.btnStart.addEventListener('click', startGame);
[el.nameP1, el.nameP2].forEach(input =>
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') startGame(); })
);

el.btnRestart.addEventListener('click', () => {
  showScreen('start');
  el.nameP1.value = '';
  el.nameP2.value = '';
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.rounds, 10) === selectedRounds);
  });
  el.nameP1.focus();
});

showScreen('start');
el.nameP1.focus();
