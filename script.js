/* ==========================================
   ROMANTIC INTERACTIVE SITE CORE LOGIC
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- State and DOM Elements ---
    const bgCanvas = document.getElementById('bg-canvas');
    const bgCtx = bgCanvas.getContext('2d');
    
    const celebrationSection = document.getElementById('celebration-section');
    const celebrationCanvas = document.getElementById('celebration-canvas');
    const celebrationCtx = celebrationCanvas.getContext('2d');
    
    // Buttons and inputs
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginError = document.getElementById('login-error');
    
    const loveYesBtn = document.getElementById('love-yes-btn');
    const loveNoBtn = document.getElementById('love-no-btn');
    const marriageYesBtn = document.getElementById('marriage-yes-btn');
    const marriageNoBtn = document.getElementById('marriage-no-btn');
    const playAgainBtn = document.getElementById('play-again-btn');
    
    // Sections
    const loginSection = document.getElementById('login-section');
    const loveSection = document.getElementById('love-question-section');
    const marriageSection = document.getElementById('marriage-question-section');
    
    // Session state
    let currentSession = null;
    let bgParticles = [];
    let celebrationParticles = [];
    let bgAnimFrameId = null;
    let celebrationAnimFrameId = null;
    
    // Credentials
    const VALID_NAME = "Priyanka";
    const VALID_PASSWORD = "pinky@2009";

    // --- 1. INITIALIZE APP ---
    initBackgroundCanvas();
    setupEventListeners();
    
    // Increment total visits on page load
    incrementTotalVisits();
    
    // Create current session data structure
    initializeSession();

    // --- 2. SESSION & DEVICE DETECTION LOGIC ---
    function initializeSession() {
        const browserInfo = detectBrowser();
        const deviceInfo = detectDevice();
        
        currentSession = {
            id: generateUUID(),
            loveAnswer: null,
            marriageAnswer: null,
            loveNoAttempts: 0,
            marriageNoAttempts: 0,
            device: deviceInfo,
            browser: browserInfo,
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            timestamp: new Date().toISOString()
        };
        
        // Save initial record to localStorage list
        saveResponse(currentSession);
    }

    function incrementTotalVisits() {
        let visits = localStorage.getItem('loveTotalVisits');
        visits = visits ? parseInt(visits, 10) + 1 : 1;
        localStorage.setItem('loveTotalVisits', visits.toString());
    }

    function saveResponse(sessionObj) {
        let responses = [];
        try {
            const stored = localStorage.getItem('loveResponses');
            if (stored) {
                responses = JSON.parse(stored);
            }
        } catch (e) {
            console.error("Failed to parse loveResponses from localStorage", e);
        }
        
        // Check if session already exists, update it, or add new
        const index = responses.findIndex(r => r.id === sessionObj.id);
        if (index > -1) {
            responses[index] = sessionObj;
        } else {
            responses.push(sessionObj);
        }
        
        localStorage.setItem('loveResponses', JSON.stringify(responses));
    }

    function generateUUID() {
        if (window.crypto && window.crypto.randomUUID) {
            return window.crypto.randomUUID();
        }
        // Fallback generator
        return 'session-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    function detectDevice() {
        const width = window.innerWidth;
        const ua = navigator.userAgent;
        if (/tablet|ipad|playbook|silk/i.test(ua) || (width >= 768 && width <= 1024)) {
            return 'Tablet';
        }
        if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Opera Mini/i.test(ua) || width < 768) {
            return 'Mobile';
        }
        return 'Desktop';
    }

    function detectBrowser() {
        const ua = navigator.userAgent;
        if (ua.indexOf("Chrome") > -1 && ua.indexOf("Safari") > -1 && ua.indexOf("Edge") === -1 && ua.indexOf("Edg") === -1) {
            return "Chrome";
        }
        if (ua.indexOf("Safari") > -1 && ua.indexOf("Chrome") === -1) {
            return "Safari";
        }
        if (ua.indexOf("Firefox") > -1) {
            return "Firefox";
        }
        if (ua.indexOf("MSIE") > -1 || !!document.documentMode === true) {
            return "IE";
        }
        if (ua.indexOf("Edge") > -1 || ua.indexOf("Edg") > -1) {
            return "Edge";
        }
        return "Unknown Browser";
    }

    // --- 3. EVENT LISTENERS SETUP ---
    function setupEventListeners() {
        // Login submission
        loginForm.addEventListener('submit', handleLogin);

        // Yes Button Clicks
        loveYesBtn.addEventListener('click', handleLoveYes);
        marriageYesBtn.addEventListener('click', handleMarriageYes);
        
        // Reset / Play Again
        playAgainBtn.addEventListener('click', handlePlayAgain);

        // Moving No Button listeners (Desktop hover/approach, Mobile touch/tap)
        setupMovingButton(loveNoBtn, 'loveNoAttempts', loveSection);
        setupMovingButton(marriageNoBtn, 'marriageNoAttempts', marriageSection);

        // Resize handler
        window.addEventListener('resize', handleResize);
    }

    function handleResize() {
        // Adjust background canvas size
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
        
        // Adjust celebration canvas if it is visible
        if (!celebrationSection.classList.contains('hidden')) {
            celebrationCanvas.width = window.innerWidth;
            celebrationCanvas.height = window.innerHeight;
        }

        // Update session dimensions
        if (currentSession) {
            currentSession.screenWidth = window.innerWidth;
            currentSession.screenHeight = window.innerHeight;
            saveResponse(currentSession);
        }
    }

    // --- 4. NAVIGATION & TRANSITION FLOW ---
    function transitionTo(fromSection, toSection, onComplete = null) {
        fromSection.classList.add('hidden');
        fromSection.classList.remove('active');
        
        setTimeout(() => {
            toSection.classList.remove('hidden');
            toSection.classList.add('active');
            if (onComplete) onComplete();
        }, 300); // matches CSS transitions roughly
    }

    // --- 5. PAGE ACTIONS ---
    
    // Page 1: Login Action
    function handleLogin() {
        const name = usernameInput.value.trim();
        const pass = passwordInput.value;

        if (name === VALID_NAME && pass === VALID_PASSWORD) {
            loginError.classList.add('hidden');
            transitionTo(loginSection, loveSection);
        } else {
            loginError.classList.remove('hidden');
            // Shake effect
            const card = loginSection.querySelector('.login-card');
            card.style.animation = 'none';
            // Trigger reflow
            void card.offsetWidth;
            card.style.animation = 'shake 0.4s ease';
        }
    }

    // Page 2: Love Question YES
    function handleLoveYes() {
        currentSession.loveAnswer = "yes";
        saveResponse(currentSession);
        resetNoButton(loveNoBtn);
        transitionTo(loveSection, marriageSection);
    }

    // Page 3: Marriage Question YES
    function handleMarriageYes() {
        currentSession.marriageAnswer = "yes";
        saveResponse(currentSession);
        resetNoButton(marriageNoBtn);
        
        transitionTo(marriageSection, celebrationSection, () => {
            // Initialize and size celebration canvas
            celebrationCanvas.classList.remove('hidden');
            celebrationCanvas.width = window.innerWidth;
            celebrationCanvas.height = window.innerHeight;
            startCelebrationAnimation();
        });
    }

    // Page 4: Play Again / Reset
    function handlePlayAgain() {
        // Reset No Button classes and locations
        resetNoButton(loveNoBtn);
        resetNoButton(marriageNoBtn);
        
        // Reset login form fields
        usernameInput.value = "";
        passwordInput.value = "";
        loginError.classList.add('hidden');
        
        // Hide celebration canvas
        celebrationCanvas.classList.add('hidden');
        
        // Cancel celebration loop
        if (celebrationAnimFrameId) {
            cancelAnimationFrame(celebrationAnimFrameId);
            celebrationAnimFrameId = null;
        }
        celebrationParticles = [];
        
        // Create a fresh tracking session for the new attempt
        initializeSession();
        
        // Transition back to login
        transitionTo(celebrationSection, loginSection);
    }

    // --- 6. MOVING "NO" BUTTON LOGIC ---
    
    function resetNoButton(btn) {
        if (btn.classList.contains('escaped') && btn.dataset.originalParentId) {
            const originalParent = document.getElementById(btn.dataset.originalParentId);
            if (originalParent) {
                originalParent.appendChild(btn);
            }
        }
        btn.classList.remove('escaped');
        btn.style.position = '';
        btn.style.left = '';
        btn.style.top = '';
    }

    function setupMovingButton(btn, attemptCounterName, sectionEl) {
        // We track attempts when user interacts
        function triggerEscape(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Increment visitor counter
            if (currentSession) {
                currentSession[attemptCounterName]++;
                saveResponse(currentSession);
            }
            
            moveButtonToRandomPosition(btn);
        }

        // Desktop hover/approach triggers
        // To make it very difficult to touch on desktop, we monitor mousemove near the button
        document.addEventListener('mousemove', (e) => {
            if (!sectionEl.classList.contains('active')) return; // section is hidden
            
            const rect = btn.getBoundingClientRect();
            const btnCenterX = rect.left + rect.width / 2;
            const btnCenterY = rect.top + rect.height / 2;
            
            // Calculate distance between mouse and button center
            const dist = Math.hypot(e.clientX - btnCenterX, e.clientY - btnCenterY);
            
            // Trigger escape if cursor gets within 85px on desktop
            if (dist < 85) {
                if (currentSession) {
                    currentSession[attemptCounterName]++;
                    saveResponse(currentSession);
                }
                moveButtonToRandomPosition(btn);
            }
        });

        // Hover fallback
        btn.addEventListener('mouseenter', triggerEscape);
        btn.addEventListener('mouseover', triggerEscape);
        
        // Mobile tap/touch triggers
        btn.addEventListener('touchstart', triggerEscape, { passive: false });
        btn.addEventListener('pointerdown', triggerEscape);
        btn.addEventListener('click', (e) => {
            // Absolutely block click execution
            e.preventDefault();
            triggerEscape(e);
        });
    }

    function moveButtonToRandomPosition(btn) {
        // Ensure class 'escaped' is applied to make it position: fixed
        if (!btn.classList.contains('escaped')) {
            // Save original parent ID
            btn.dataset.originalParentId = btn.parentElement.id;
            document.body.appendChild(btn);
            btn.classList.add('escaped');
        }

        const btnWidth = 140; // Approx fixed width
        const btnHeight = 50; // Approx height
        const margin = 35; // Safe padding inside viewport edges

        const screenW = window.innerWidth;
        const screenH = window.innerHeight;

        // Bounding box of the active glass card to prevent overlapping
        let cardRect = { left: 0, right: 0, top: 0, bottom: 0 };
        const activeCard = document.querySelector('section.active .glass-card');
        if (activeCard) {
            cardRect = activeCard.getBoundingClientRect();
        }

        let newX = 0;
        let newY = 0;
        let validPositionFound = false;
        let retries = 30;

        while (!validPositionFound && retries > 0) {
            retries--;
            
            // Generate random fixed coordinates within bounds
            newX = margin + Math.random() * (screenW - btnWidth - margin * 2);
            newY = margin + Math.random() * (screenH - btnHeight - margin * 2);

            // Check if this rect overlaps with the active card
            const overlapsCard = !(
                newX + btnWidth < cardRect.left - 15 ||
                newX > cardRect.right + 15 ||
                newY + btnHeight < cardRect.top - 15 ||
                newY > cardRect.bottom + 15
            );

            // Also check that it doesn't overlap the title/heading areas specifically
            if (!overlapsCard) {
                validPositionFound = true;
            }
        }

        // Apply new coordinates
        btn.style.left = `${newX}px`;
        btn.style.top = `${newY}px`;
        
        // Little micro-animation scale-down to make movement feel elastic
        btn.style.transform = 'scale(0.8)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 100);
    }

    // --- 7. BACKGROUND PARTICLES CANVAS ANIMATION ---

    function initBackgroundCanvas() {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
        
        // Generate particles based on screen size
        const isMobile = window.innerWidth < 768;
        const particleCount = isMobile ? 18 : 45;
        
        bgParticles = [];
        for (let i = 0; i < particleCount; i++) {
            bgParticles.push(createBgParticle(true));
        }

        startBackgroundAnimation();
    }

    function createBgParticle(randomInitialY = false) {
        const size = 6 + Math.random() * 22;
        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        
        // Heart, Bokeh, or Twinkling Star
        const types = ['heart', 'bokeh', 'star'];
        // Pointers: Hearts are more common
        const randVal = Math.random();
        const type = randVal < 0.5 ? 'heart' : (randVal < 0.85 ? 'bokeh' : 'star');

        // Colors
        const colors = [
            'rgba(255, 20, 147, ',   // deep pink
            'rgba(255, 51, 102, ',   // crimson red
            'rgba(255, 182, 193, ',  // light pink
            'rgba(255, 215, 0, '     // gold sparkles
        ];
        const baseColor = colors[Math.floor(Math.random() * colors.length)];
        const maxOpacity = type === 'bokeh' ? 0.08 : (type === 'heart' ? 0.28 : 0.7);

        return {
            x: Math.random() * screenW,
            y: randomInitialY ? Math.random() * screenH : screenH + 30,
            size: size,
            type: type,
            baseColor: baseColor,
            opacity: 0,
            maxOpacity: maxOpacity,
            speedY: 0.4 + Math.random() * 0.9,
            speedX: -0.3 + Math.random() * 0.6,
            angle: Math.random() * Math.PI * 2,
            rotSpeed: -0.01 + Math.random() * 0.02,
            twinkleSpeed: 0.01 + Math.random() * 0.02,
            waveFrequency: 0.005 + Math.random() * 0.01,
            waveAmplitude: 0.2 + Math.random() * 0.8,
            fadeIn: true
        };
    }

    function startBackgroundAnimation() {
        function loop() {
            bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
            
            // Loop through background particles
            for (let i = 0; i < bgParticles.length; i++) {
                let p = bgParticles[i];
                
                // Drift position
                p.y -= p.speedY;
                p.x += p.speedX + Math.sin(p.y * p.waveFrequency) * p.waveAmplitude;
                p.angle += p.rotSpeed;

                // Handle Opacity Fades
                if (p.fadeIn) {
                    p.opacity += 0.01;
                    if (p.opacity >= p.maxOpacity) {
                        p.opacity = p.maxOpacity;
                        p.fadeIn = false;
                    }
                } else if (p.y < -50 || p.x < -50 || p.x > bgCanvas.width + 50) {
                    // Recycle particle
                    bgParticles[i] = createBgParticle(false);
                    continue;
                }

                // Twinkle effect for stars specifically
                if (p.type === 'star') {
                    p.opacity = p.maxOpacity * (0.4 + 0.6 * Math.sin(Date.now() * p.twinkleSpeed));
                }

                // Render particle
                bgCtx.save();
                bgCtx.globalAlpha = p.opacity;
                bgCtx.fillStyle = p.baseColor + '1)';
                bgCtx.shadowBlur = p.type === 'star' ? 8 : 4;
                bgCtx.shadowColor = p.baseColor.replace(', ', ')');
                
                if (p.type === 'heart') {
                    bgCtx.translate(p.x, p.y);
                    bgCtx.rotate(p.angle);
                    drawHeartPath(bgCtx, 0, 0, p.size);
                } else if (p.type === 'bokeh') {
                    bgCtx.beginPath();
                    bgCtx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2);
                    bgCtx.fill();
                } else if (p.type === 'star') {
                    drawStarPath(bgCtx, p.x, p.y, p.size);
                }
                
                bgCtx.restore();
            }

            bgAnimFrameId = requestAnimationFrame(loop);
        }
        loop();
    }

    // Centered Heart Draw Function
    function drawHeartPath(ctx, x, y, size) {
        ctx.beginPath();
        ctx.moveTo(x, y - size / 4);
        // Left lobe
        ctx.bezierCurveTo(x - size / 2, y - size * 3/4, x - size, y - size / 3, x, y + size * 0.85);
        // Right lobe
        ctx.bezierCurveTo(x + size, y - size / 3, x + size / 2, y - size * 3/4, x, y - size / 4);
        ctx.closePath();
        ctx.fill();
    }

    // Twinkling Star Draw Function
    function drawStarPath(ctx, cx, cy, size) {
        const spikes = 4;
        const outerRadius = size / 2;
        const innerRadius = size / 5;
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }

    // --- 8. CELEBRATION FIREWORKS CANVAS SYSTEM ---
    
    function startCelebrationAnimation() {
        celebrationParticles = [];
        
        // Trigger initial burst of fireworks
        const midX = celebrationCanvas.width / 2;
        const height = celebrationCanvas.height;
        
        // Spawn initial bursts
        for (let j = 0; j < 5; j++) {
            setTimeout(() => {
                const targetX = 100 + Math.random() * (celebrationCanvas.width - 200);
                const targetY = 100 + Math.random() * (celebrationCanvas.height * 0.5);
                createFireworkBurst(targetX, targetY);
            }, j * 400);
        }

        // Setup an interval to generate new fireworks continuously
        const intervalId = setInterval(() => {
            if (celebrationSection.classList.contains('hidden')) {
                clearInterval(intervalId);
                return;
            }
            const targetX = 80 + Math.random() * (celebrationCanvas.width - 160);
            const targetY = 80 + Math.random() * (celebrationCanvas.height * 0.55);
            createFireworkBurst(targetX, targetY);
        }, 1200);

        // Run the rendering loop
        loopCelebration();
    }

    function createFireworkBurst(x, y) {
        // We generate 50-80 sparkling particles shooting outwards
        const count = 65 + Math.floor(Math.random() * 30);
        
        // Selection of beautiful celebration colors
        const colors = [
            '#ff1493', // neon pink
            '#ff3366', // deep red
            '#ffd700', // gold
            '#ffffff', // white glow
            '#ff69b4', // hot pink
            '#ff4500'  // orange red
        ];
        
        const burstColor = colors[Math.floor(Math.random() * colors.length)];
        const secondaryColor = colors[Math.floor(Math.random() * colors.length)];

        for (let i = 0; i < count; i++) {
            // Speed and polar distribution
            const angle = Math.random() * Math.PI * 2;
            const velocity = 2 + Math.random() * 7;
            const color = Math.random() < 0.6 ? burstColor : secondaryColor;
            const particleType = Math.random() < 0.25 ? 'heart' : 'sparkle';

            celebrationParticles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity,
                alpha: 1,
                decay: 0.015 + Math.random() * 0.02,
                color: color,
                size: 2.5 + Math.random() * 4,
                type: particleType,
                gravity: 0.12,
                drag: 0.96
            });
        }

        // Also add some falling confetti from the top of the burst
        const confettiCount = 15 + Math.floor(Math.random() * 15);
        for (let i = 0; i < confettiCount; i++) {
            celebrationParticles.push({
                x: x + (-30 + Math.random() * 60),
                y: y + (-10 + Math.random() * 20),
                vx: -2 + Math.random() * 4,
                vy: -1 - Math.random() * 3,
                alpha: 1,
                decay: 0.008 + Math.random() * 0.01,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: 5 + Math.random() * 7,
                type: 'confetti',
                gravity: 0.06,
                drag: 0.98,
                rotation: Math.random() * 360,
                rotSpeed: -5 + Math.random() * 10
            });
        }
    }

    function loopCelebration() {
        celebrationCtx.clearRect(0, 0, celebrationCanvas.width, celebrationCanvas.height);
        
        for (let i = celebrationParticles.length - 1; i >= 0; i--) {
            let p = celebrationParticles[i];
            
            // Physics calculations
            p.vx *= p.drag;
            p.vy *= p.drag;
            p.vy += p.gravity;
            p.x += p.vx;
            p.y += p.vy;
            
            p.alpha -= p.decay;

            // Remove dead particles
            if (p.alpha <= 0) {
                celebrationParticles.splice(i, 1);
                continue;
            }

            // Draw
            celebrationCtx.save();
            celebrationCtx.globalAlpha = p.alpha;
            celebrationCtx.fillStyle = p.color;
            celebrationCtx.shadowBlur = p.type === 'confetti' ? 0 : 6;
            celebrationCtx.shadowColor = p.color;

            if (p.type === 'heart') {
                celebrationCtx.translate(p.x, p.y);
                drawHeartPath(celebrationCtx, 0, 0, p.size * 2);
            } else if (p.type === 'sparkle') {
                celebrationCtx.beginPath();
                celebrationCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                celebrationCtx.fill();
            } else if (p.type === 'confetti') {
                celebrationCtx.translate(p.x, p.y);
                celebrationCtx.rotate(p.rotation * Math.PI / 180);
                celebrationCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
                p.rotation += p.rotSpeed;
            }

            celebrationCtx.restore();
        }

        celebrationAnimFrameId = requestAnimationFrame(loopCelebration);
    }
});
