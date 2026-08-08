/* Build Your PC - Component Recommendation Engine Canvas & Graph Flow Engine */

document.addEventListener('DOMContentLoaded', () => {
    initPCBuilderCanvas();
});

function initPCBuilderCanvas() {
    const canvas = document.getElementById('pc-builder-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const slider = document.getElementById('budget-slider');
    const budgetValDisplay = document.getElementById('budget-value');
    const workloadBtns = document.querySelectorAll('[data-workload]');
    const statusText = document.getElementById('pc-status-text');

    let width = canvas.width = canvas.offsetWidth || 520;
    let height = canvas.height = canvas.offsetHeight || 320;

    window.addEventListener('resize', () => {
        if (canvas.offsetWidth) {
            width = canvas.width = canvas.offsetWidth;
            height = canvas.height = canvas.offsetHeight;
        }
    });

    let currentBudget = 1500;
    let currentWorkload = 'ai'; // 'ai', 'gaming', 'editing'

    if (slider) {
        slider.addEventListener('input', (e) => {
            currentBudget = parseInt(e.target.value);
            if (budgetValDisplay) budgetValDisplay.textContent = `$${currentBudget.toLocaleString()}`;
            updateRecommendation();
        });
    }

    workloadBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            workloadBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentWorkload = btn.dataset.workload;
            updateRecommendation();
        });
    });

    // Hardware Component Nodes positions in canvas space
    const nodes = [
        { id: 'mobo', label: 'Motherboard', sub: 'Z790 Chipset', x: 0.5, y: 0.5, type: 'core' },
        { id: 'cpu',  label: 'CPU', sub: 'i7-14700K', x: 0.25, y: 0.28, type: 'proc' },
        { id: 'gpu',  label: 'GPU', sub: 'RTX 4070 Ti', x: 0.75, y: 0.28, type: 'gpu' },
        { id: 'ram',  label: 'RAM', sub: '32GB DDR5', x: 0.25, y: 0.72, type: 'mem' },
        { id: 'ssd',  label: 'Storage', sub: '2TB NVMe Gen4', x: 0.75, y: 0.72, type: 'disk' }
    ];

    // Node connections (Bus traces)
    const busTraces = [
        { from: 'cpu', to: 'mobo', label: 'LGA1700 Socket' },
        { from: 'gpu', to: 'mobo', label: 'PCIe 4.0 x16' },
        { from: 'ram', to: 'mobo', label: 'Dual-Channel DDR5' },
        { from: 'ssd', to: 'mobo', label: 'M.2 PCIe Gen4' }
    ];

    // Animated Energy Signal Pulses
    let pulses = [
        { traceIndex: 0, progress: 0.1, speed: 0.015 },
        { traceIndex: 1, progress: 0.4, speed: 0.018 },
        { traceIndex: 2, progress: 0.7, speed: 0.012 },
        { traceIndex: 3, progress: 0.3, speed: 0.016 }
    ];

    function updateRecommendation() {
        let cpuName = 'Intel i5-13400F';
        let gpuName = 'NVIDIA RTX 4060';
        let ramName = '16GB DDR4';
        let moboName = 'B760M DDR4';

        if (currentBudget >= 2500) {
            cpuName = currentWorkload === 'ai' ? 'Intel i9-14900K' : 'AMD Ryzen 9 7950X3D';
            gpuName = currentWorkload === 'ai' ? 'NVIDIA RTX 4090 24GB' : 'NVIDIA RTX 4080 Super';
            ramName = '64GB DDR5 6000MHz';
            moboName = 'ASUS ROG Z790 DDR5';
        } else if (currentBudget >= 1400) {
            cpuName = currentWorkload === 'ai' ? 'Intel i7-14700K' : 'Ryzen 7 7800X3D';
            gpuName = currentWorkload === 'ai' ? 'RTX 4070 Ti Super 16GB' : 'RTX 4070 Super';
            ramName = '32GB DDR5 5600MHz';
            moboName = 'MSI Z790-P DDR5';
        } else {
            cpuName = 'Intel i5-13400F';
            gpuName = 'NVIDIA RTX 4060 8GB';
            ramName = '16GB DDR4 3200MHz';
            moboName = 'Gigabyte B760M';
        }

        nodes.find(n => n.id === 'cpu').sub = cpuName;
        nodes.find(n => n.id === 'gpu').sub = gpuName;
        nodes.find(n => n.id === 'ram').sub = ramName;
        nodes.find(n => n.id === 'mobo').sub = moboName;

        if (statusText) {
            statusText.textContent = `Pairings Verified: Socket ${moboName.includes('Z790') ? 'LGA1700' : 'B760'} / ${ramName.includes('DDR5') ? 'DDR5' : 'DDR4'} / PCIe 4.0`;
        }
    }

    let time = 0;

    function render() {
        time += 0.02;

        ctx.fillStyle = '#060911';
        ctx.fillRect(0, 0, width, height);

        // Draw Circuit Board Grid Background
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 20; x < width; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
        }

        const moboNode = nodes.find(n => n.id === 'mobo');
        const moboX = moboNode.x * width;
        const moboY = moboNode.y * height;

        // Draw Bus Traces & Energy Signals
        busTraces.forEach((trace, idx) => {
            const fromNode = nodes.find(n => n.id === trace.from);
            const fx = fromNode.x * width;
            const fy = fromNode.y * height;

            ctx.beginPath();
            ctx.moveTo(fx, fy);
            ctx.lineTo(moboX, moboY);
            ctx.strokeStyle = 'rgba(112, 0, 255, 0.4)';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Glowing trace line inner
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.8)';
            ctx.lineWidth = 1;
            ctx.stroke();
        });

        // Update & Render Pulses
        pulses.forEach(p => {
            p.progress += p.speed;
            if (p.progress > 1) p.progress = 0;

            const trace = busTraces[p.traceIndex];
            const fromNode = nodes.find(n => n.id === trace.from);
            const fx = fromNode.x * width;
            const fy = fromNode.y * height;

            const px = fx + (moboX - fx) * p.progress;
            const py = fy + (moboY - fy) * p.progress;

            ctx.beginPath();
            ctx.arc(px, py, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 12;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // Draw Hardware Nodes Cards
        nodes.forEach(n => {
            const nx = n.x * width;
            const ny = n.y * height;
            const cardW = n.type === 'core' ? 140 : 125;
            const cardH = n.type === 'core' ? 55 : 50;

            ctx.save();
            ctx.translate(nx - cardW / 2, ny - cardH / 2);

            // Card Shadow & Background
            ctx.fillStyle = n.type === 'core' ? 'rgba(16, 24, 40, 0.95)' : 'rgba(11, 16, 26, 0.9)';
            ctx.strokeStyle = n.type === 'core' ? 'rgba(0, 240, 255, 0.6)' : 'rgba(139, 92, 246, 0.4)';
            ctx.lineWidth = 1.5;

            // Rounded rectangle
            ctx.beginPath();
            ctx.roundRect(0, 0, cardW, cardH, 8);
            ctx.fill();
            ctx.stroke();

            // Header Indicator Dot
            ctx.beginPath();
            ctx.arc(12, 14, 4, 0, Math.PI * 2);
            ctx.fillStyle = n.type === 'core' ? '#00f0ff' : '#10b981';
            ctx.fill();

            // Label
            ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
            ctx.fillStyle = '#f0f4fc';
            ctx.fillText(n.label, 22, 17);

            // Sub text (hardware spec)
            ctx.font = '9px Fira Code, monospace';
            ctx.fillStyle = n.type === 'core' ? '#00f0ff' : '#94a3b8';
            ctx.fillText(n.sub, 10, 36);

            ctx.restore();
        });

        requestAnimationFrame(render);
    }

    render();
}
