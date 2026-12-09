let audioCtx, analyser, source, canvas, ctx;
const player = document.getElementById('audio-player');

// Built-in session data matched to index.html (1: Delta, 2: Theta, 3: Beta)
const sessionData = {
    1: {
        mood: {
            frequency_range: "0.5 - 4 Hz",
            brainwave_type: "Delta Waves",
            description: "The slowest brainwaves, dominant during deep, dreamless sleep.",
            benefit: "Supports deep restorative sleep, healing, and stress recovery."
        },
        track: {
            title: "Delta Deep Sleep",
            file_path: "audio/delta.mp3"
        }
    },
    2: {
        mood: {
            frequency_range: "4 - 8 Hz",
            brainwave_type: "Theta Waves",
            description: "Occurs during deep meditation, daydreaming, and REM sleep.",
            benefit: "Enhances creativity, intuition, and deep relaxation."
        },
        track: {
            title: "Theta Meditation Flow",
            file_path: "audio/theta.mp3"
        }
    },
    3: {
        mood: {
            frequency_range: "14 - 30 Hz",
            brainwave_type: "Beta Waves",
            description: "Associated with active thinking, focus, and high alertness.",
            benefit: "Boosts concentration, problem-solving, and cognitive energy."
        },
        track: {
            title: "Beta Focus Frequency",
            file_path: "audio/beta.mp3"
        }
    }
};

// 1. Load Scientific & Audio Data
function loadSession(moodId) {
    const data = sessionData[moodId];

    if (!data) {
        alert("Session data not found.");
        return;
    }

    // Update UI
    document.getElementById('session-info').classList.remove('hidden');
    document.getElementById('hz-display').innerText = data.mood.frequency_range;
    document.getElementById('wave-type').innerText = data.mood.brainwave_type;
    document.getElementById('track-title').innerText = data.track.title;
    document.getElementById('science-desc').innerText = data.mood.description;
    document.getElementById('benefit-text').innerText = data.mood.benefit;

    // Load & Play Audio
    player.src = data.track.file_path;
    player.play().then(() => {
        initVisualizer();
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }).catch(e => console.log("Click play on the audio bar to start:", e));
}

// 2. Real-Time Visualizer
function initVisualizer() {
    if (audioCtx) return; 
    
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    
    // Connect audio to analyser
    source = audioCtx.createMediaElementSource(player);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    
    analyser.fftSize = 256;
    canvas = document.getElementById('visualizer');
    ctx = canvas.getContext('2d');
    
    drawWaveform();
}

function drawWaveform() {
    requestAnimationFrame(drawWaveform);
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const barWidth = (canvas.width / bufferLength) * 2.5;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
        const barHeight = dataArray[i] / 2;
        
        // Gradient color based on height
        const r = barHeight + (25 * (i/bufferLength));
        const g = 250 * (i/bufferLength);
        const b = 50;
        
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
    }
}

// 3. Sleep Timer
let timerInterval;
function startTimer() {
    const mins = document.getElementById('timer-input').value;
    if (!mins) return;
    
    let seconds = mins * 60;
    const display = document.getElementById('timer-status');
    
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        seconds--;
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        display.innerText = `Stopping in: ${m}m ${s}s`;
        
        if (seconds <= 0) {
            player.pause();
            clearInterval(timerInterval);
            display.innerText = "Session Ended";
        }
    }, 1000);
}