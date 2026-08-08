/* AI-Based Gesture Control Mouse - Authentic OpenCV & MediaPipe Vision Engine Simulator */

document.addEventListener('DOMContentLoaded', () => {
    initGestureCanvas();
});

function initGestureCanvas() {
    const canvas = document.getElementById('gesture-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const hudMode = document.getElementById('hud-mode');
    const hudConf = document.getElementById('hud-conf');
    const hudFps = document.getElementById('hud-fps');

    let width = canvas.width = canvas.offsetWidth || 520;
    let height = canvas.height = canvas.offsetHeight || 340;

    window.addEventListener('resize', () => {
        if (canvas.offsetWidth) {
            width = canvas.width = canvas.offsetWidth;
            height = canvas.height = canvas.offsetHeight;
        }
    });

    const btnMove = document.getElementById('btn-gesture-move');
    const btnClick = document.getElementById('btn-gesture-click');
    const btnSnap = document.getElementById('btn-gesture-snap');

    let currentGesture = 'move'; // 'move', 'click', 'snap'
    let isMouseOver = false;
    let mouse = { x: width * 0.5, y: height * 0.5 };
    let targetPos = { x: width * 0.5, y: height * 0.5 };

    // Action animation states
    let clickEffectRadius = 0;
    let clickEffectAlpha = 0;
    let flashAlpha = 0;
    let notificationText = "";
    let notificationTimer = 0;

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        isMouseOver = true;
    });

    canvas.addEventListener('mouseleave', () => {
        isMouseOver = false;
    });

    canvas.addEventListener('click', () => {
        triggerGestureAction(currentGesture);
    });

    if (btnMove) btnMove.addEventListener('click', () => setGesture('move'));
    if (btnClick) btnClick.addEventListener('click', () => setGesture('click'));
    if (btnSnap) btnSnap.addEventListener('click', () => setGesture('snap'));

    function setGesture(mode) {
        currentGesture = mode;
        document.querySelectorAll('.gesture-controls .btn-sm').forEach(b => b.classList.remove('active'));

        if (mode === 'move') {
            btnMove.classList.add('active');
            if (hudMode) { hudMode.textContent = "1. Cursor Movement"; hudMode.className = "hud-value cyan"; }
            showNotification("GESTURE: CURSOR MOVEMENT");
        } else if (mode === 'click') {
            btnClick.classList.add('active');
            if (hudMode) { hudMode.textContent = "2. Pinch Click Action"; hudMode.className = "hud-value green"; }
            triggerGestureAction('click');
        } else if (mode === 'snap') {
            btnSnap.classList.add('active');
            if (hudMode) { hudMode.textContent = "3. Screenshot Action"; hudMode.className = "hud-value"; }
            triggerGestureAction('snap');
        }
    }

    function triggerGestureAction(mode) {
        if (mode === 'click') {
            clickEffectRadius = 5;
            clickEffectAlpha = 1.0;
            showNotification("ACTION: MOUSE LEFT CLICK DETECTED");
        } else if (mode === 'snap') {
            flashAlpha = 0.85;
            showNotification("ACTION: SCREENSHOT CAPTURED (SAVED TO DISK)");
        }
    }

    function showNotification(text) {
        notificationText = text;
        notificationTimer = 90; // frames
    }

    // MediaPipe 21 Hand Joint Definitions
    // We construct specific joint poses based on active gesture:
    function getGestureLandmarks(gesture, centerX, centerY, time) {
        let lms = [];
        
        // Base Wrist (0)
        let wrist = { id: 0, name: 'Wrist', x: centerX, y: centerY + 90 };
        lms.push(wrist);

        if (gesture === 'move') {
            // MOVE CURSOR POSE: Extended Index Finger pointing upwards, other fingers folded
            // Thumb
            lms.push({ id: 1, name: 'Thumb_CMC', x: centerX - 25, y: centerY + 65 });
            lms.push({ id: 2, name: 'Thumb_MCP', x: centerX - 45, y: centerY + 45 });
            lms.push({ id: 3, name: 'Thumb_IP',  x: centerX - 40, y: centerY + 25 });
            lms.push({ id: 4, name: 'Thumb_Tip', x: centerX - 25, y: centerY + 30 }); // folded in
            
            // Index (Fully Extended Pointing)
            lms.push({ id: 5, name: 'Index_MCP', x: centerX - 15, y: centerY + 30 });
            lms.push({ id: 6, name: 'Index_PIP', x: centerX - 18, y: centerY - 15 });
            lms.push({ id: 7, name: 'Index_DIP', x: centerX - 20, y: centerY - 55 });
            lms.push({ id: 8, name: 'Index_Tip', x: centerX - 22, y: centerY - 95 }); // Pointer Tip
            
            // Middle (Folded)
            lms.push({ id: 9,  name: 'Middle_MCP', x: centerX + 5,  y: centerY + 30 });
            lms.push({ id: 10, name: 'Middle_PIP', x: centerX + 5,  y: centerY + 5 });
            lms.push({ id: 11, name: 'Middle_DIP', x: centerX + 5,  y: centerY + 25 });
            lms.push({ id: 12, name: 'Middle_Tip', x: centerX + 5,  y: centerY + 40 });
            
            // Ring (Folded)
            lms.push({ id: 13, name: 'Ring_MCP', x: centerX + 25, y: centerY + 35 });
            lms.push({ id: 14, name: 'Ring_PIP', x: centerX + 25, y: centerY + 12 });
            lms.push({ id: 15, name: 'Ring_DIP', x: centerX + 25, y: centerY + 30 });
            lms.push({ id: 16, name: 'Ring_Tip', x: centerX + 25, y: centerY + 42 });

            // Pinky (Folded)
            lms.push({ id: 17, name: 'Pinky_MCP', x: centerX + 45, y: centerY + 45 });
            lms.push({ id: 18, name: 'Pinky_PIP', x: centerX + 45, y: centerY + 25 });
            lms.push({ id: 19, name: 'Pinky_DIP', x: centerX + 45, y: centerY + 40 });
            lms.push({ id: 20, name: 'Pinky_Tip', x: centerX + 45, y: centerY + 50 });

        } else if (gesture === 'click') {
            // CLICK POSE: Pinch Gesture (Thumb tip [4] touches Index tip [8])
            const pinchX = centerX - 15;
            const pinchY = centerY - 50;

            // Thumb pinching in
            lms.push({ id: 1, name: 'Thumb_CMC', x: centerX - 25, y: centerY + 65 });
            lms.push({ id: 2, name: 'Thumb_MCP', x: centerX - 45, y: centerY + 35 });
            lms.push({ id: 3, name: 'Thumb_IP',  x: centerX - 35, y: centerY - 10 });
            lms.push({ id: 4, name: 'Thumb_Tip', x: pinchX,       y: pinchY }); // Touch Index Tip!

            // Index pinching down
            lms.push({ id: 5, name: 'Index_MCP', x: centerX - 15, y: centerY + 30 });
            lms.push({ id: 6, name: 'Index_PIP', x: centerX - 25, y: centerY + 0 });
            lms.push({ id: 7, name: 'Index_DIP', x: centerX - 20, y: centerY - 30 });
            lms.push({ id: 8, name: 'Index_Tip', x: pinchX,       y: pinchY }); // Touch Thumb Tip!

            // Middle, Ring, Pinky (Slightly relaxed)
            lms.push({ id: 9,  name: 'Middle_MCP', x: centerX + 5,  y: centerY + 30 });
            lms.push({ id: 10, name: 'Middle_PIP', x: centerX + 10, y: centerY - 10 });
            lms.push({ id: 11, name: 'Middle_DIP', x: centerX + 15, y: centerY - 45 });
            lms.push({ id: 12, name: 'Middle_Tip', x: centerX + 18, y: centerY - 75 });

            lms.push({ id: 13, name: 'Ring_MCP', x: centerX + 25, y: centerY + 35 });
            lms.push({ id: 14, name: 'Ring_PIP', x: centerX + 30, y: centerY + 0 });
            lms.push({ id: 15, name: 'Ring_DIP', x: centerX + 32, y: centerY - 30 });
            lms.push({ id: 16, name: 'Ring_Tip', x: centerX + 35, y: centerY - 60 });

            lms.push({ id: 17, name: 'Pinky_MCP', x: centerX + 45, y: centerY + 45 });
            lms.push({ id: 18, name: 'Pinky_PIP', x: centerX + 50, y: centerY + 20 });
            lms.push({ id: 19, name: 'Pinky_DIP', x: centerX + 52, y: centerY - 5 });
            lms.push({ id: 20, name: 'Pinky_Tip', x: centerX + 55, y: centerY - 30 });

        } else if (gesture === 'snap') {
            // SCREENSHOT POSE: V-Sign / Victory Peace Gesture (Index [8] & Middle [12] extended)
            // Thumb (folded)
            lms.push({ id: 1, name: 'Thumb_CMC', x: centerX - 25, y: centerY + 65 });
            lms.push({ id: 2, name: 'Thumb_MCP', x: centerX - 45, y: centerY + 45 });
            lms.push({ id: 3, name: 'Thumb_IP',  x: centerX - 35, y: centerY + 25 });
            lms.push({ id: 4, name: 'Thumb_Tip', x: centerX - 15, y: centerY + 30 });

            // Index (Extended left angle)
            lms.push({ id: 5, name: 'Index_MCP', x: centerX - 15, y: centerY + 30 });
            lms.push({ id: 6, name: 'Index_PIP', x: centerX - 30, y: centerY - 15 });
            lms.push({ id: 7, name: 'Index_DIP', x: centerX - 45, y: centerY - 55 });
            lms.push({ id: 8, name: 'Index_Tip', x: centerX - 60, y: centerY - 95 });

            // Middle (Extended right angle)
            lms.push({ id: 9,  name: 'Middle_MCP', x: centerX + 5,  y: centerY + 30 });
            lms.push({ id: 10, name: 'Middle_PIP', x: centerX + 15, y: centerY - 15 });
            lms.push({ id: 11, name: 'Middle_DIP', x: centerX + 25, y: centerY - 55 });
            lms.push({ id: 12, name: 'Middle_Tip', x: centerX + 35, y: centerY - 95 });

            // Ring (Folded)
            lms.push({ id: 13, name: 'Ring_MCP', x: centerX + 25, y: centerY + 35 });
            lms.push({ id: 14, name: 'Ring_PIP', x: centerX + 25, y: centerY + 12 });
            lms.push({ id: 15, name: 'Ring_DIP', x: centerX + 25, y: centerY + 30 });
            lms.push({ id: 16, name: 'Ring_Tip', x: centerX + 25, y: centerY + 42 });

            // Pinky (Folded)
            lms.push({ id: 17, name: 'Pinky_MCP', x: centerX + 45, y: centerY + 45 });
            lms.push({ id: 18, name: 'Pinky_PIP', x: centerX + 45, y: centerY + 25 });
            lms.push({ id: 19, name: 'Pinky_DIP', x: centerX + 45, y: centerY + 40 });
            lms.push({ id: 20, name: 'Pinky_Tip', x: centerX + 45, y: centerY + 50 });
        }

        // Add subtle natural hand wiggling
        lms.forEach(lm => {
            if (lm.id !== 0) {
                lm.x += Math.sin(time * 3 + lm.id) * 1.2;
                lm.y += Math.cos(time * 3 + lm.id) * 1.2;
            }
        });

        return lms;
    }

    // MediaPipe Hand Topology Connections
    const connections = [
        [0,1],[1,2],[2,3],[3,4],        // Thumb
        [0,5],[5,6],[6,7],[7,8],        // Index
        [9,10],[10,11],[11,12],        // Middle
        [13,14],[14,15],[15,16],      // Ring
        [0,17],[17,18],[18,19],[19,20],// Pinky
        [5,9],[9,13],[13,17]           // Palm Base
    ];

    let time = 0;

    function render() {
        time += 0.03;

        // Smooth cursor target physics
        let destX = isMouseOver ? mouse.x : width * 0.5 + Math.cos(time * 0.9) * 80;
        let destY = isMouseOver ? mouse.y : height * 0.5 + Math.sin(time * 1.2) * 35;

        targetPos.x += (destX - targetPos.x) * 0.14;
        targetPos.y += (destY - targetPos.y) * 0.14;

        // Clear Frame
        ctx.fillStyle = '#060911';
        ctx.fillRect(0, 0, width, height);

        // Render Webcam Frame Simulation Grid
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
        ctx.lineWidth = 1;
        const step = 30;
        for (let x = 0; x < width; x += step) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
        }
        for (let y = 0; y < height; y += step) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
        }

        // Get Current Gesture Landmarks
        const landmarks = getGestureLandmarks(currentGesture, targetPos.x, targetPos.y, time);

        // Bounding Box around Hand
        let minX = Math.min(...landmarks.map(l => l.x)) - 25;
        let maxX = Math.max(...landmarks.map(l => l.x)) + 25;
        let minY = Math.min(...landmarks.map(l => l.y)) - 25;
        let maxY = Math.max(...landmarks.map(l => l.y)) + 25;

        ctx.strokeStyle = currentGesture === 'click' ? '#10b981' : (currentGesture === 'snap' ? '#f59e0b' : '#00f0ff');
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
        ctx.setLineDash([]);

        // Label Hand Detection Status
        ctx.font = '10px Fira Code';
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fillText(`[HAND DETECTED: 96.4%]`, minX + 5, minY - 8);

        // Draw MediaPipe Skeletal Bones
        connections.forEach(([i, j]) => {
            const p1 = landmarks[i];
            const p2 = landmarks[j];

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = currentGesture === 'click' ? '#10b981' : 'rgba(0, 240, 255, 0.8)';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        });

        // Draw Joint Nodes
        landmarks.forEach(lm => {
            ctx.beginPath();
            ctx.arc(lm.x, lm.y, 4, 0, Math.PI * 2);

            if ([4, 8, 12, 16, 20].includes(lm.id)) {
                ctx.fillStyle = lm.id === 8 ? '#00f0ff' : (lm.id === 4 ? '#10b981' : '#8b5cf6');
                ctx.shadowColor = ctx.fillStyle;
                ctx.shadowBlur = 8;
            } else {
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = 0;
            }
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // ACTION 1 VISUAL: Cursor Pointer Tracking (Move Mode)
        const indexTip = landmarks.find(l => l.id === 8);
        if (currentGesture === 'move' && indexTip) {
            // Draw Virtual Mouse Cursor Pointer Ring
            ctx.beginPath();
            ctx.arc(indexTip.x, indexTip.y, 14, 0, Math.PI * 2);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(indexTip.x, indexTip.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#00f0ff';
            ctx.fill();

            // Coordinate Telemetry
            ctx.font = '10px Fira Code';
            ctx.fillStyle = '#00f0ff';
            ctx.fillText(`Cursor X:${Math.round(indexTip.x)} Y:${Math.round(indexTip.y)}`, indexTip.x + 18, indexTip.y - 5);
        }

        // ACTION 2 VISUAL: Click Ripple Effect (Click Mode)
        if (clickEffectAlpha > 0) {
            clickEffectRadius += 2.5;
            clickEffectAlpha -= 0.03;

            ctx.beginPath();
            ctx.arc(targetPos.x - 15, targetPos.y - 50, clickEffectRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(16, 185, 129, ${Math.max(0, clickEffectAlpha)})`;
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        // ACTION 3 VISUAL: Screenshot Shutter Flash Effect (Snap Mode)
        if (flashAlpha > 0) {
            flashAlpha -= 0.04;
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, flashAlpha)})`;
            ctx.fillRect(0, 0, width, height);
        }

        // Render Action Notification Banner Overlay inside canvas
        if (notificationTimer > 0) {
            notificationTimer--;
            ctx.fillStyle = 'rgba(8, 12, 20, 0.85)';
            ctx.strokeStyle = currentGesture === 'click' ? '#10b981' : (currentGesture === 'snap' ? '#f59e0b' : '#00f0ff');
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.roundRect(width / 2 - 150, height - 45, 300, 30, 6);
            ctx.fill();
            ctx.stroke();

            ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = ctx.strokeStyle;
            ctx.textAlign = 'center';
            ctx.fillText(notificationText, width / 2, height - 26);
            ctx.textAlign = 'left'; // reset
        }

        // FPS counter updater
        if (hudFps && Math.random() < 0.05) {
            hudFps.textContent = Math.floor(58 + Math.random() * 4);
        }

        requestAnimationFrame(render);
    }

    render();
}
