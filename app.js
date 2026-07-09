// Super Mole Bash - Application Logic & Audio Engine

// Key bindings configuration (persisted in localStorage)
let keyBinds = {
    left: localStorage.getItem('mole_key_left') || 'KeyA',
    leftDisplayName: localStorage.getItem('mole_name_left') || 'A',
    right: localStorage.getItem('mole_key_right') || 'KeyB',
    rightDisplayName: localStorage.getItem('mole_name_right') || 'B'
};

// Fallback keys that always work to make it immediately playable out of the box
const fallbackLeftKeys = ['ArrowLeft', 'KeyA', 'a', 'A'];
const fallbackRightKeys = ['ArrowRight', 'KeyB', 'b', 'B'];

// Sound Settings
let audioMuted = false;
let speechEnabled = true;
let audioCtx = null;
let bgMusicNode = null;

// Game State
let gameState = {
    score: 0,
    timeLeft: 30,
    activeSide: null, // 'left' or 'right'
    isPlaying: false,
    currentMode: 'classic', // 'classic' or 'matching'
    gameInterval: null,
    timerInterval: null,
    moleTimeout: null,
    speed: 1800, // starting time mole stays up (ms)
    minSpeed: 700,
    hitStreak: 0,
    currentMatchTarget: null // for learning mode
};

// Animals for matching mode
const matchItems = [
    { name: 'Cow', sound: 'moo', emoji: '🐮', verbal: 'cow' },
    { name: 'Duck', sound: 'quack', emoji: '🦆', verbal: 'duck' },
    { name: 'Dog', sound: 'bark', emoji: '🐶', verbal: 'dog' },
    { name: 'Cat', sound: 'meow', emoji: '🐱', verbal: 'cat' },
    { name: 'Frog', sound: 'ribbit', emoji: '🐸', verbal: 'frog' },
    { name: 'Lion', sound: 'roar', emoji: '🦁', verbal: 'lion' }
];

// Initialize Audio Context on user interaction
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

// Custom Sound Effects using Web Audio API
function playSound(type) {
    if (audioMuted) return;
    initAudio();
    
    const now = audioCtx.currentTime;
    
    switch (type) {
        case 'pop': // Squeaky pop when mole appears
            const osc1 = audioCtx.createOscillator();
            const gain1 = audioCtx.createGain();
            
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(150, now);
            osc1.frequency.exponentialRampToValueAtTime(600, now + 0.15);
            
            gain1.gain.setValueAtTime(0.15, now);
            gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
            
            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            
            osc1.start(now);
            osc1.stop(now + 0.16);
            break;
            
        case 'hit': // Cartoon boing / spring sound
            // First pitch (high)
            const osc2a = audioCtx.createOscillator();
            const gain2a = audioCtx.createGain();
            osc2a.type = 'triangle';
            osc2a.frequency.setValueAtTime(300, now);
            osc2a.frequency.exponentialRampToValueAtTime(100, now + 0.25);
            gain2a.gain.setValueAtTime(0.2, now);
            gain2a.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
            osc2a.connect(gain2a);
            gain2a.connect(audioCtx.destination);
            osc2a.start(now);
            osc2a.stop(now + 0.26);

            // Second pitch (offset)
            const osc2b = audioCtx.createOscillator();
            const gain2b = audioCtx.createGain();
            osc2b.type = 'sine';
            osc2b.frequency.setValueAtTime(450, now);
            osc2b.frequency.exponentialRampToValueAtTime(150, now + 0.2);
            gain2b.gain.setValueAtTime(0.1, now);
            gain2b.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            osc2b.connect(gain2b);
            gain2b.connect(audioCtx.destination);
            osc2b.start(now + 0.05);
            osc2b.stop(now + 0.25);
            break;
            
        case 'miss': // Sad descending slide whistle
            const osc3 = audioCtx.createOscillator();
            const gain3 = audioCtx.createGain();
            
            osc3.type = 'sawtooth';
            osc3.frequency.setValueAtTime(400, now);
            osc3.frequency.linearRampToValueAtTime(100, now + 0.4);
            
            gain3.gain.setValueAtTime(0.08, now);
            gain3.gain.linearRampToValueAtTime(0.001, now + 0.4);
            
            // Lowpass filter to make it softer
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, now);
            
            osc3.connect(filter);
            filter.connect(gain3);
            gain3.connect(audioCtx.destination);
            
            osc3.start(now);
            osc3.stop(now + 0.41);
            break;
            
        case 'levelUp': // Uplifting arpeggio fanfare
            const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C major
            notes.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                
                gain.gain.setValueAtTime(0.12, now + idx * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.3);
                
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start(now + idx * 0.08);
                osc.stop(now + idx * 0.08 + 0.31);
            });
            break;

        case 'tick': // Simple woodblock clock tick
            const osc4 = audioCtx.createOscillator();
            const gain4 = audioCtx.createGain();
            osc4.type = 'triangle';
            osc4.frequency.setValueAtTime(800, now);
            gain4.gain.setValueAtTime(0.08, now);
            gain4.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
            osc4.connect(gain4);
            gain4.connect(audioCtx.destination);
            osc4.start(now);
            osc4.stop(now + 0.06);
            break;
    }
}

// Background Music loop using synthesizer nodes
function startBgMusic() {
    if (audioMuted) return;
    initAudio();
    
    // Stop any existing loop
    stopBgMusic();
    
    const now = audioCtx.currentTime;
    
    // Create oscillator/nodes for simple chord progression
    bgMusicNode = audioCtx.createGain();
    bgMusicNode.gain.setValueAtTime(0.04, now); // soft volume
    bgMusicNode.connect(audioCtx.destination);
    
    // Quick synth beat loop
    let step = 0;
    const tempo = 450; // ms per step
    
    function playSynthStep() {
        if (!bgMusicNode || audioMuted) return;
        const stepTime = audioCtx.currentTime;
        
        // Simple chord loop: C major (0-3), F major (4-7), G major (8-11), C major (12-15)
        const chordProgressions = [
            [261.63, 329.63, 392.00], // C
            [261.63, 329.63, 392.00], 
            [261.63, 329.63, 392.00],
            [261.63, 329.63, 392.00],
            [349.23, 440.00, 523.25], // F
            [349.23, 440.00, 523.25],
            [349.23, 440.00, 523.25],
            [349.23, 440.00, 523.25],
            [392.00, 493.88, 587.33], // G
            [392.00, 493.88, 587.33],
            [392.00, 493.88, 587.33],
            [392.00, 493.88, 587.33],
            [261.63, 329.63, 392.00], // C
            [261.63, 329.63, 392.00],
            [261.63, 329.63, 392.00],
            [261.63, 329.63, 392.00]
        ];
        
        const currentChord = chordProgressions[step % 16];
        
        // Arpeggiate
        const noteFreq = currentChord[step % 3];
        
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(noteFreq, stepTime);
        
        gain.gain.setValueAtTime(0.04, stepTime);
        gain.gain.exponentialRampToValueAtTime(0.001, stepTime + 0.35);
        
        osc.connect(gain);
        gain.connect(bgMusicNode);
        
        osc.start(stepTime);
        osc.stop(stepTime + 0.4);
        
        // Simple cute kick beat on step 0, 4, 8, 12
        if (step % 4 === 0) {
            const kickOsc = audioCtx.createOscillator();
            const kickGain = audioCtx.createGain();
            kickOsc.type = 'sine';
            kickOsc.frequency.setValueAtTime(100, stepTime);
            kickOsc.frequency.exponentialRampToValueAtTime(30, stepTime + 0.15);
            kickGain.gain.setValueAtTime(0.15, stepTime);
            kickGain.gain.exponentialRampToValueAtTime(0.001, stepTime + 0.15);
            kickOsc.connect(kickGain);
            kickGain.connect(bgMusicNode);
            kickOsc.start(stepTime);
            kickOsc.stop(stepTime + 0.16);
        }
        
        step++;
        // Schedule next step
        setTimeout(playSynthStep, tempo);
    }
    
    playSynthStep();
}

function stopBgMusic() {
    if (bgMusicNode) {
        try {
            bgMusicNode.disconnect();
        } catch(e) {}
        bgMusicNode = null;
    }
}

// Speech Engine using SpeechSynthesis
function speak(text) {
    if (!speechEnabled || audioMuted || !window.speechSynthesis) return;
    
    try {
        // Stop any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.1; // Friendly and fast
        utterance.pitch = 1.3; // Higher, kid-friendly pitch
        
        // Use first English voice if available
        const voices = window.speechSynthesis.getVoices();
        if (voices && voices.length > 0) {
            const enVoice = voices.find(v => v.lang && v.lang.startsWith('en'));
            if (enVoice) {
                utterance.voice = enVoice;
            }
        }
        
        window.speechSynthesis.speak(utterance);
    } catch (e) {
        console.warn("Speech synthesis failed: ", e);
    }
}


// Particle System for Hits
function createParticles(x, y, color) {
    const playArea = document.querySelector('.play-area');
    const colors = [color, '#fbbf24', '#ffffff', '#a7f3d0'];
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random sizes
        const size = Math.floor(Math.random() * 15) + 8;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Position at whack point
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        
        // Random explosion direction & distance
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.floor(Math.random() * 120) + 40;
        const tx = Math.cos(angle) * distance;
        const ty = Math.sin(angle) * distance - 20; // explode upward slightly
        
        particle.style.setProperty('--tx', `${tx}px`);
        particle.style.setProperty('--ty', `${ty}px`);
        
        playArea.appendChild(particle);
        
        // Clean up
        setTimeout(() => particle.remove(), 800);
    }
}

// Splash comic text effect
function createFloatingText(x, y, text, color) {
    const playArea = document.querySelector('.play-area');
    const popup = document.createElement('div');
    popup.className = 'hit-feedback';
    popup.textContent = text;
    popup.style.left = `${x - 40}px`;
    popup.style.top = `${y - 40}px`;
    popup.style.color = color;
    
    playArea.appendChild(popup);
    setTimeout(() => popup.remove(), 600);
}

// Visual indicator activation
function flashIndicator(side) {
    const indicator = document.querySelector(`.super-button-hint.${side}-side .button-capsule`);
    if (indicator) {
        indicator.classList.add('active');
        setTimeout(() => indicator.classList.remove('active'), 100);
    }
}

// Calibrating inputs helper
let activeCalibrateSide = null;

function startCalibration(side) {
    activeCalibrateSide = side;
    const button = document.getElementById(`calibrate-${side}`);
    button.classList.add('waiting');
    button.textContent = 'Press Key...';
    
    // Temporarily capture next keypress
    window.addEventListener('keydown', captureKeypress);
}

function captureKeypress(e) {
    if (!activeCalibrateSide) return;
    
    // Avoid binding escape or menu keys
    if (e.key === 'Escape') {
        finishCalibration(activeCalibrateSide, keyBinds[activeCalibrateSide], keyBinds[activeCalibrateSide + 'DisplayName']);
        return;
    }
    
    const keyCode = e.code;
    // Friendly clean name (e.g., KeyA -> A, Space -> Spacebar)
    let displayName = e.key.toUpperCase();
    if (displayName === ' ') displayName = 'Spacebar';
    if (keyCode.startsWith('Key')) displayName = keyCode.replace('Key', '');
    if (keyCode.startsWith('Digit')) displayName = keyCode.replace('Digit', '');
    
    // Save to key binds
    keyBinds[activeCalibrateSide] = keyCode;
    keyBinds[activeCalibrateSide + 'DisplayName'] = displayName;
    
    localStorage.setItem(`mole_key_${activeCalibrateSide}`, keyCode);
    localStorage.setItem(`mole_name_${activeCalibrateSide}`, displayName);
    
    finishCalibration(activeCalibrateSide, keyCode, displayName);
}

function finishCalibration(side, code, displayName) {
    window.removeEventListener('keydown', captureKeypress);
    const button = document.getElementById(`calibrate-${side}`);
    button.classList.remove('waiting');
    button.textContent = displayName;
    
    // Update labels in gameplay screen
    document.querySelector(`.super-button-hint.left-side .key-bind`).textContent = keyBinds.leftDisplayName;
    document.querySelector(`.super-button-hint.right-side .key-bind`).textContent = keyBinds.rightDisplayName;

    
    activeCalibrateSide = null;
    playSound('pop');
    speak(`${side} button ready!`);
}

// Game Core Logic
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
    
    // Trigger voice greeting on screens
    if (screenId === 'menu-screen') {
        speak("Let's play Super Mole Bash! Pick a game mode.");
        stopBgMusic();
    } else if (screenId === 'calibration-screen') {
        speak("Press a button to configure your controls.");
    }
}

function setGameMode(mode) {
    gameState.currentMode = mode;
    showScreen('game-screen');
    startGame();
}

function startGame() {
    initAudio();
    gameState.score = 0;
    gameState.timeLeft = 30;
    gameState.isPlaying = true;
    gameState.hitStreak = 0;
    gameState.speed = 1800;
    
    updateScoreUI();
    document.getElementById('time-left').textContent = gameState.timeLeft;
    
    // Start synth soundtrack
    startBgMusic();
    speak("Ready, Set, Go!");
    
    // Main timers
    gameState.timerInterval = setInterval(updateTimer, 1000);
    scheduleNextMole();
}

function updateTimer() {
    gameState.timeLeft--;
    document.getElementById('time-left').textContent = gameState.timeLeft;
    
    if (gameState.timeLeft <= 5 && gameState.timeLeft > 0) {
        playSound('tick');
    }
    
    if (gameState.timeLeft <= 0) {
        endGame();
    }
}

function scheduleNextMole() {
    if (!gameState.isPlaying) return;
    
    // Clean up previous mole
    hideMoles();
    
    // Determine random time spacing between moles
    const popDelay = Math.random() * 400 + 300;
    
    gameState.moleTimeout = setTimeout(() => {
        if (!gameState.isPlaying) return;
        
        // Pick left or right side
        const rand = Math.random();
        // If matching mode, choose according to items
        gameState.activeSide = rand > 0.5 ? 'left' : 'right';
        
        popMole(gameState.activeSide);
    }, popDelay);
}

function popMole(side) {
    const moleContainer = document.querySelector(`.hole-container.${side}-side`);
    const mole = moleContainer.querySelector('.mole');
    const bubble = moleContainer.querySelector('.prompt-bubble');
    
    // Reset any previous hits
    mole.classList.remove('whacked');
    mole.classList.add('up');
    
    // Matching or Classic Mode customization
    if (gameState.currentMode === 'matching') {
        // Pick target animals
        const itemLeft = getRandomAnimal();
        let itemRight = getRandomAnimal();
        while (itemRight.name === itemLeft.name) {
            itemRight = getRandomAnimal();
        }
        
        // Assign to cards
        document.querySelector('.hole-container.left-side .prompt-bubble').textContent = `${itemLeft.emoji} ${itemLeft.name}`;
        document.querySelector('.hole-container.right-side .prompt-bubble').textContent = `${itemRight.emoji} ${itemRight.name}`;
        
        // Choose which one is correct
        const targetSide = Math.random() > 0.5 ? 'left' : 'right';
        const targetAnimal = targetSide === 'left' ? itemLeft : itemRight;
        gameState.currentMatchTarget = targetSide;
        
        bubble.classList.remove('hidden');
        document.querySelector(`.hole-container.${targetSide === 'left' ? 'right' : 'left'}-side .prompt-bubble`).classList.remove('hidden');
        
        // Announce animal sound or name
        playSound('pop');
        setTimeout(() => {
            speak(`Where is the ${targetAnimal.verbal}?`);
        }, 150);
        
    } else {
        // Classic simple pop-up
        bubble.classList.add('hidden');
        document.querySelector('.hole-container.left-side .prompt-bubble').classList.add('hidden');
        document.querySelector('.hole-container.right-side .prompt-bubble').classList.add('hidden');
        
        playSound('pop');
        // Speech guide for toddlers: say Left or Right
        speak(side);
    }
    
    // Timeout for mole staying up
    // Speeds up slowly based on score
    const timeLimit = Math.max(gameState.minSpeed, gameState.speed - (gameState.score * 50));
    
    gameState.moleTimeout = setTimeout(() => {
        if (mole.classList.contains('up') && !mole.classList.contains('whacked')) {
            // Missed!
            mole.classList.remove('up');
            playSound('miss');
            gameState.hitStreak = 0;
            scheduleNextMole();
        }
    }, timeLimit);
}

function getRandomAnimal() {
    return matchItems[Math.floor(Math.random() * matchItems.length)];
}

function hideMoles() {
    document.querySelectorAll('.mole').forEach(m => {
        m.classList.remove('up');
    });
    document.querySelectorAll('.prompt-bubble').forEach(b => {
        b.classList.add('hidden');
    });
}

function triggerWhack(side) {
    if (!gameState.isPlaying) return;
    
    const moleContainer = document.querySelector(`.hole-container.${side}-side`);
    const mole = moleContainer.querySelector('.mole');
    
    // Verify target matches pressed button
    let isCorrect = false;
    
    if (gameState.currentMode === 'matching') {
        isCorrect = (side === gameState.currentMatchTarget) && mole.classList.contains('up');
    } else {
        isCorrect = mole.classList.contains('up') && (side === gameState.activeSide);
    }
    
    if (isCorrect && !mole.classList.contains('whacked')) {
        // HIT!
        mole.classList.add('whacked');
        playSound('hit');
        
        gameState.score++;
        gameState.hitStreak++;
        
        updateScoreUI();
        
        // Confetti explosion coordinates

        const rect = moleContainer.querySelector('.hole-rim').getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 3;
        
        const sideColor = side === 'left' ? 'var(--color-left)' : 'var(--color-right)';
        
        // Spawn combo text
        let whackText = 'SMASH!';
        if (gameState.hitStreak > 5) whackText = 'SUPER!';
        if (gameState.hitStreak > 10) whackText = 'AWESOME!';
        
        createParticles(x, y, sideColor);
        createFloatingText(x, y, whackText, sideColor);
        
        // Trigger quick speak
        const praise = ['Nice!', 'Boom!', 'Great!', 'Got it!', 'Yay!'];
        speak(praise[Math.floor(Math.random() * praise.length)]);
        
        // Schedule next mole immediately
        clearTimeout(gameState.moleTimeout);
        gameState.moleTimeout = setTimeout(scheduleNextMole, 300);
        
    } else {
        // Hit empty hole / wrong button
        playSound('miss');
        gameState.hitStreak = 0;
    }
}

function updateScoreUI() {
    document.getElementById('score-val').textContent = gameState.score;
}

function endGame() {
    gameState.isPlaying = false;
    stopBgMusic();
    clearInterval(gameState.timerInterval);
    clearTimeout(gameState.moleTimeout);
    hideMoles();
    
    // Calculate Stars for Kindergarten feedback
    let stars = '⭐';
    let praiseMessage = "Great effort!";
    if (gameState.score > 8) {
        stars = '⭐⭐';
        praiseMessage = "Amazing job!";
    }
    if (gameState.score > 15) {
        stars = '⭐⭐⭐';
        praiseMessage = "You are a Mole Bash Champion!";
    }
    
    // Play level up fanfare
    playSound('levelUp');
    
    // Set victory modal details
    document.getElementById('victory-stars').textContent = stars;
    document.getElementById('victory-praise').textContent = praiseMessage;
    document.getElementById('victory-score').textContent = gameState.score;
    
    document.getElementById('victory-modal').classList.remove('hidden');
    
    speak(`Time is up! You bashed ${gameState.score} moles. ${praiseMessage}`);
}

function closeVictoryModal() {
    document.getElementById('victory-modal').classList.add('hidden');
    showScreen('menu-screen');
}

// Keyboard Input Handler
window.addEventListener('keydown', (e) => {
    // Avoid double trigger from holding keys down
    if (e.repeat) return;
    
    // Left action
    if (e.code === keyBinds.left || fallbackLeftKeys.includes(e.code) || fallbackLeftKeys.includes(e.key)) {
        flashIndicator('left');
        triggerWhack('left');
    }
    // Right action
    else if (e.code === keyBinds.right || fallbackRightKeys.includes(e.code) || fallbackRightKeys.includes(e.key)) {
        flashIndicator('right');
        triggerWhack('right');
    }
});

// Touch/Mouse tap fallback for accessibility
document.addEventListener('DOMContentLoaded', () => {
    // Setup keybindings labels
    document.querySelector(`.super-button-hint.left-side .key-bind`).textContent = keyBinds.leftDisplayName;
    document.querySelector(`.super-button-hint.right-side .key-bind`).textContent = keyBinds.rightDisplayName;
    
    // Visual indicators clickable for testing
    document.querySelector('.super-button-hint.left-side .button-capsule').addEventListener('mousedown', () => {
        flashIndicator('left');
        triggerWhack('left');
    });
    document.querySelector('.super-button-hint.right-side .button-capsule').addEventListener('mousedown', () => {
        flashIndicator('right');
        triggerWhack('right');
    });
    
    // Touch/click directly on the mole holes
    document.querySelectorAll('.hole-container').forEach(container => {
        // Handle click
        container.addEventListener('mousedown', () => {
            const side = container.classList.contains('left-side') ? 'left' : 'right';
            flashIndicator(side);
            triggerWhack(side);
        });
        // Handle touch (with preventDefault to prevent zooming/double-taps)
        container.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const side = container.classList.contains('left-side') ? 'left' : 'right';
            flashIndicator(side);
            triggerWhack(side);
        });
    });
    
    // Setup audio/mute toggles
    const muteBtn = document.getElementById('mute-toggle');
    muteBtn.addEventListener('click', () => {
        audioMuted = !audioMuted;
        muteBtn.innerHTML = audioMuted ? '🔈' : '🔊';
        if (audioMuted) {
            stopBgMusic();
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        } else {
            initAudio();
            if (gameState.isPlaying) startBgMusic();
        }
    });

    const voiceBtn = document.getElementById('voice-toggle');
    voiceBtn.addEventListener('click', () => {
        speechEnabled = !speechEnabled;
        if (speechEnabled) {
            voiceBtn.classList.remove('off');
            speak("Voice guide on!");
        } else {
            voiceBtn.classList.add('off');
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        }
    });
    
    // Trigger first voice load
    setTimeout(() => {
        speak("Welcome to Super Mole Bash!");
    }, 500);
});
