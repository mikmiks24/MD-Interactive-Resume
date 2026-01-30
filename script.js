const assets = {
    backgrounds: { home: 'home.png', road: 'bg.png', road2: 'buSt.png', school: 'school.png', cafe: 'coffee.png', work: 'work.png' },
    sprites: { stand: 'character.png', walkLeft: ['1.png', '2.png'], walkRight: ['3.png', '4.png'], rideTrike: 'tric w driverpass.png', rideBus: 'bus w.png' },
    parked: { trike: 'tric w driver.png', bus: 'bus wo.png' }
};

const sceneConfig = [
    { type: 'walk', bg: assets.backgrounds.home, zone: { left: '56%', top: '50%', width: '9%', height: '25%' }, modalId: 'modal-home', playerBottom: '-65px', playerWidth: '280px' },
    { type: 'ride', bg: assets.backgrounds.road, vehicleType: 'trike', parkedImg: assets.parked.trike, ridingImg: assets.sprites.rideTrike, mountPoint: 38, playerBottom: '-65px', playerWidth: '280px' },
    { type: 'walk', bg: assets.backgrounds.school, zone: { left: '45.3%', top: '75%', width: '8%', height: '16%' }, modalId: 'modal-school', playerBottom: '-65px', playerWidth: '280px' },
    { type: 'walk', bg: assets.backgrounds.cafe, zone: { left: '47%', top: '70%', width: '6%', height: '19%' }, modalId: 'modal-cafe', playerBottom: '-65px', playerWidth: '280px' },
    { type: 'ride', bg: assets.backgrounds.road2, vehicleType: 'bus', parkedImg: assets.parked.bus, ridingImg: assets.sprites.rideBus, mountPoint: 28, triggerModal:'modal-skills', playerBottom: '-65px', playerWidth: '280px' },
    { type: 'walk', bg: assets.backgrounds.work, zone: { left: "43.2%", top: "60%", width: "17%", height: "17%" }, modalId: "modal-work", playerBottom: '-60px', playerWidth: '280px' } 
];

let currentScene = 0, playerPos = 85, keys = {}, isRiding = false, isModalOpen = false, walkFrame = 0, lastFrameUpdate = 0, proximityActive = true;

const player = document.getElementById('player'), playerSprite = document.getElementById('player-sprite'), bgLayer = document.getElementById('bg-layer'), 
      clickZone = document.getElementById('click-zone'), vehicleLayer = document.getElementById('parked-vehicle'), fadeLayer = document.getElementById('fade-layer');

window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Space') {
        if (isModalOpen) handleModalNavigation();
        else {
            const config = sceneConfig[currentScene];
            if (config && config.type === 'walk' && Math.abs((playerPos + 14) - parseFloat(config.zone.left)) < 5.0) interactWithZone();
        }
    }
});

function handleModalNavigation() {
    const s1 = document.getElementById('modal-school'), s2 = document.getElementById('modal-school-p2');
    const sk1 = document.getElementById('modal-skills'), sk2 = document.getElementById('modal-skills-p2');

    if (s1 && !s1.classList.contains('hidden')) {
        s1.classList.add('hidden'); s2.classList.remove('hidden');
    } else if (sk1 && !sk1.classList.contains('hidden')) {
        sk1.classList.add('hidden'); sk2.classList.remove('hidden');
    } else if (sk2 && !sk2.classList.contains('hidden')) {
        finishBusRide();
    } else {
        closeModal();
    }
}

window.addEventListener('keyup', e => { keys[e.code] = false; if (!isRiding) applyStandingStyle(); });

function applyStandingStyle() { 
    const cfg = sceneConfig[currentScene];
    player.className = 'standing'; playerSprite.src = assets.sprites.stand; 
    player.style.bottom = cfg.playerBottom; player.style.width = cfg.playerWidth;
}

function applyWalkingStyle(src) { 
    const cfg = sceneConfig[currentScene];
    player.className = 'walking'; playerSprite.src = src; 
    player.style.bottom = cfg.playerBottom; player.style.width = cfg.playerWidth;
}

function update() {
    if (!isRiding && !isModalOpen) {
        let moving = false, dir = '';
        if (keys['ArrowLeft'] || keys['KeyA']) { playerPos -= 0.65; dir = 'walkLeft'; moving = true; } 
        else if (keys['ArrowRight'] || keys['KeyD']) { playerPos += 0.65; dir = 'walkRight'; moving = true; }

        if (moving) {
            player.style.left = playerPos + '%';
            if (Date.now() - lastFrameUpdate > 150) {
                walkFrame = (walkFrame + 1) % 2; applyWalkingStyle(assets.sprites[dir][walkFrame]);
                lastFrameUpdate = Date.now();
            }
            if (playerPos < -15 && currentScene < sceneConfig.length - 1) changeScene(currentScene + 1, 105);
            else if (playerPos > 110 && currentScene > 0) changeScene(currentScene - 1, -10);

            const cfg = sceneConfig[currentScene];
            if (cfg.type === 'walk' && proximityActive && Math.abs((playerPos + 14) - parseFloat(cfg.zone.left)) < 1.0) {
                isModalOpen = true; proximityActive = false; applyStandingStyle();
                document.getElementById(cfg.modalId).classList.remove('hidden'); 
            } else if (cfg.type === 'ride' && Math.abs(playerPos - cfg.mountPoint) < 2) startRide(cfg);
        }
    }
    requestAnimationFrame(update);
}

function changeScene(newIndex, startPos) {
    isModalOpen = true; fadeLayer.classList.add('active');
    setTimeout(() => { loadScene(newIndex, startPos); setTimeout(() => fadeLayer.classList.remove('active'), 100); }, 500);
}

function loadScene(idx, startPos) {
    const cfg = sceneConfig[idx];
    currentScene = idx; isRiding = false; isModalOpen = false; proximityActive = true;
    bgLayer.src = cfg.bg; playerPos = startPos;
    player.style.left = playerPos + '%'; 
    player.style.bottom = cfg.playerBottom;
    player.style.width = cfg.playerWidth;
    player.style.transition = 'none';
    applyStandingStyle();
    if (cfg.type === 'walk') {
        clickZone.style.display = 'none';
        Object.assign(clickZone.style, { left: cfg.zone.left, top: cfg.zone.top, width: cfg.zone.width, height: cfg.zone.height });
        vehicleLayer.style.display = 'none';
    } else {
        clickZone.style.display = 'none'; vehicleLayer.src = cfg.parkedImg;
        vehicleLayer.className = cfg.vehicleType; vehicleLayer.style.display = 'block';
    }
}

function startRide(cfg) {
    isRiding = true; vehicleLayer.style.display = 'none'; playerSprite.src = cfg.ridingImg;
    player.style.setProperty('bottom', '-85px', 'important');
    player.style.setProperty('width', cfg.vehicleType === 'trike' ? '280px' : '350px', 'important');
    setTimeout(() => {
        player.style.transition = 'left 2.5s linear'; player.style.left = '-50%';
        setTimeout(() => {
            if (cfg.triggerModal) { isModalOpen = true; document.getElementById(cfg.triggerModal).classList.remove('hidden'); }
            else changeScene(currentScene + 1, 105);
        }, 2600);
    }, 500);
}

function interactWithZone() { isModalOpen = true; applyStandingStyle(); document.getElementById(sceneConfig[currentScene].modalId).classList.remove('hidden'); }
function closeModal() { isModalOpen = false; document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden')); }
function finishBusRide() { closeModal(); changeScene(currentScene + 1, 105); }
function closeGame() { alert("Journey Complete!"); location.reload(); }
window.onload = () => { loadScene(0, 85); update(); };