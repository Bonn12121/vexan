// --- Global State ---
let isPlaying = false;

// --- Elements ---
const loader = document.getElementById('loader');
const appContainer = document.getElementById('app');
const speakerBtn = document.getElementById('speaker-btn');
const speakerIcon = document.getElementById('speaker-icon');
const cursorGlow = document.getElementById('cursor-glow');
const profileCard = document.querySelector('.profile-card');
const shardCanvas = document.getElementById('shard-canvas');
const discordBtn = document.getElementById('discord-btn');
const discordHandle = document.getElementById('discord-handle');
const copyToast = document.getElementById('copy-toast');

// --- Cursor Glow Tracker ---
document.addEventListener('mousemove', (e) => {
    const { clientX: x, clientY: y } = e;
    if (cursorGlow) {
        // Center the glow on cursor
        cursorGlow.style.left = `${x}px`;
        cursorGlow.style.top = `${y}px`;
    }
});

// --- Shard Canvas Particles (Rising Crimson Shards) ---
const ctx = shardCanvas.getContext('2d');
let shards = [];
const mouse = { x: null, y: null, radius: 120 };

function resizeCanvas() {
    shardCanvas.width = window.innerWidth;
    shardCanvas.height = window.innerHeight;
    initShards();
}

class Shard {
    constructor() {
        this.reset(true);
    }

    reset(initial = false) {
        this.x = Math.random() * shardCanvas.width;
        // Float upwards: start at the bottom unless initial load distributes them
        this.y = initial ? Math.random() * shardCanvas.height : shardCanvas.height + 20;
        this.size = Math.random() * 8 + 3; // base size
        this.width = this.size * (Math.random() * 0.6 + 0.4);
        this.height = this.size * (Math.random() * 2 + 1.2);
        this.speedY = -(Math.random() * 0.8 + 0.4); // negative = drift up
        this.swaySpeed = Math.random() * 0.01 + 0.005;
        this.swayWidth = Math.random() * 15 + 5;
        this.swayOffset = Math.random() * 100;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.015;
        
        // Crimson, Deep Magenta, Dark Velvet Purple palette
        const colors = [
            'rgba(230, 0, 76, 0.28)',   // Crimson red
            'rgba(255, 95, 162, 0.22)',  // Diavolo Pink
            'rgba(19, 7, 34, 0.45)',     // Deep purple shadow shard
            'rgba(230, 0, 76, 0.15)',   // Faded Crimson
            'rgba(0, 245, 180, 0.08)'    // Traces of emerald eye glow
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw sharp geometric diamond / shard shape
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2);
        ctx.lineTo(this.width / 2, 0);
        ctx.lineTo(0, this.height / 2);
        ctx.lineTo(-this.width / 2, 0);
        ctx.closePath();

        ctx.fillStyle = this.color;
        
        // Add subtle shadow glow to crimson shards
        if (this.color.includes('230, 0')) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(230, 0, 76, 0.4)';
        }

        ctx.fill();
        ctx.restore();
    }

    update() {
        this.y += this.speedY;
        this.rotation += this.rotSpeed;

        // Subtle horizontal wave sway
        this.x += Math.sin((this.y * this.swaySpeed) + this.swayOffset) * 0.15;

        // Push shards away from the cursor
        if (mouse.x !== null && mouse.y !== null) {
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < mouse.radius) {
                const force = (mouse.radius - dist) / mouse.radius;
                // Move shards away
                this.x += (dx / dist) * force * 2.0;
                this.y += (dy / dist) * force * 1.0;
            }
        }

        // Reset if off screen (top or sides)
        if (this.y < -20 || this.x < -20 || this.x > shardCanvas.width + 20) {
            this.reset(false);
        }

        this.draw();
    }
}

function initShards() {
    shards = [];
    const shardDensity = Math.min(Math.floor((shardCanvas.width * shardCanvas.height) / 28000), 45);
    for (let i = 0; i < shardDensity; i++) {
        shards.push(new Shard());
    }
}

function animateShards() {
    ctx.clearRect(0, 0, shardCanvas.width, shardCanvas.height);
    shards.forEach(s => s.update());
    requestAnimationFrame(animateShards);
}

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});
window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
});

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
requestAnimationFrame(animateShards);


// --- Card 3D Tilt & Light Sweep Effect ---
if (profileCard) {
    profileCard.addEventListener('mousemove', (e) => {
        const rect = profileCard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Update custom variables for cursor light sweep in CSS
        profileCard.style.setProperty('--mouse-x', `${x}px`);
        profileCard.style.setProperty('--mouse-y', `${y}px`);

        // Math for 3D rotation angles
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Gentle tilt limit
        const tiltX = -(y - centerY) / 18;
        const tiltY = (x - centerX) / 18;

        profileCard.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
    });

    profileCard.addEventListener('mouseleave', () => {
        profileCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
}


// --- Clipboard copy Discord username ---
if (discordBtn) {
    discordBtn.addEventListener('click', () => {
        const handleText = discordBtn.getAttribute('data-copy') || 'ykvexan.';
        navigator.clipboard.writeText(handleText).then(() => {
            // Show custom success toast
            copyToast.classList.add('show');
            
            // Temporary icon success highlight
            const icon = discordBtn.querySelector('.btn-icon');
            icon.className = 'fas fa-circle-check btn-icon';
            icon.style.color = 'var(--accent-emerald)';

            setTimeout(() => {
                copyToast.classList.remove('show');
                icon.className = 'fab fa-discord btn-icon';
                icon.style.color = '';
            }, 1800);
        }).catch(err => {
            console.error('Failed to copy Discord name: ', err);
        });
    });
}





// --- HTML5 Audio Setup (song.mp3) ---
const bgMusic = new Audio('song.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.35; // Comfortable volume

function startAmbientMusic() {
    bgMusic.play().then(() => {
        isPlaying = true;
        speakerIcon.className = 'fas fa-volume-up';
        speakerBtn.classList.add('playing');
    }).catch(err => {
        console.warn('Autoplay blocked by browser. Awaiting click.', err);
        isPlaying = false;
        speakerIcon.className = 'fas fa-volume-mute';
        speakerBtn.classList.remove('playing');
    });
}

function stopAmbientMusic() {
    bgMusic.pause();
    isPlaying = false;
    speakerIcon.className = 'fas fa-volume-mute';
    speakerBtn.classList.remove('playing');
}

speakerBtn.addEventListener('click', () => {
    if (isPlaying) {
        stopAmbientMusic();
    } else {
        startAmbientMusic();
    }
});


// --- Modern Typographic Preloader Logic ---
const loaderProgress = document.getElementById('loader-progress');
const loaderCounter = document.getElementById('loader-counter');

function runLoader() {
    let progress = 0;
    const interval = setInterval(() => {
        // Organic step increments
        progress += Math.floor(Math.random() * 8) + 4;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            dismissLoader();
        }
        
        if (loaderProgress) loaderProgress.style.width = `${progress}%`;
        if (loaderCounter) loaderCounter.textContent = `${progress.toString().padStart(2, '0')}%`;
    }, 55);
}

function dismissLoader() {
    if (loader) {
        loader.classList.add('shattered');
    }
    
    // Attempt audio auto-play
    startAmbientMusic();

    setTimeout(() => {
        if (appContainer) {
            appContainer.classList.add('active');
            appContainer.classList.remove('blurred');
        }
    }, 400);
}

// Start loader automatically
window.addEventListener('DOMContentLoaded', runLoader);

// Fallback user interaction to trigger audio play
document.body.addEventListener('click', () => {
    if (!isPlaying) {
        startAmbientMusic();
    }
}, { once: true });
