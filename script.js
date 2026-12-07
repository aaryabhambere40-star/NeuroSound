let audioCtx, analyser, source, canvas, ctx;
const player = document.getElementById('audio-player');

// 1. Fetch Scientific & Audio Data
async function loadSession(moodId) {
    try {
        const response = await fetch(`get_data.php?id=${moodId}`);
        const data = await response.json();
        
        if(data.error) { alert(data.error); return; }

        // Update UI
        document.getElementById('session-info').classList.remove('hidden');
        document.getElementById('hz-display').innerText = data.mood.frequency_range;
        document.getElementById('wave-type').innerText = data.mood.brainwave_type;
        document.getElementById('track-title').innerText = data.track.title;
        document.getElementById('science-desc').innerText = data.mood.description;
        document.getElementById('benefit-text').innerText = data.mood.benefit;

        // Load Audio
        player.src = data.track.file_path;
        player.play().then(() => initVisualizer()).catch(e => console.log("Click to play"));

    } catch (err) {
        console.error("Error loading session:", err);
    }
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
