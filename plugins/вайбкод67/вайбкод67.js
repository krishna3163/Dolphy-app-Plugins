// @plugin id=game_hub name="Мини-Игры" version=1.0
// @description Классические игры (Флэппи, Змейка, Сапёр и др.) прямо в Dolphy author=AI

function onLoad(api) {
    // Добавляем карточку запуска в раздел "Плагины" (согласно разделу 2 документации)
    api.other.add({
        section: "plugins",
        title: "Мини-Игры",
        description: "Сборник из 6 игр на JS в WebView",
        icon: "play",          // Иконка из списка разрешенных (раздел 3)
        color: 0xFFF7B731,     // Фирменный желто-оранжевый цвет хаба в формате 0xAARRGGBB
        screen: "main"
    });
}

function screen_main(ui, api, state) {
    // Формируем полностью автономную HTML-страницу для WebView
    var htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
                background: #1a1e2b;
                font-family: 'Segoe UI', system-ui, sans-serif;
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 10px;
                overflow: hidden;
            }
            .game-hub {
                max-width: 100%;
                width: 100%;
                background: #252a3a;
                border-radius: 1.5rem;
                padding: 1.2rem;
                box-shadow: 0 15px 30px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.1);
            }
            h2 {
                text-align: center;
                color: #f0e6d2;
                font-weight: 600;
                letter-spacing: 1px;
                margin-bottom: 0.8rem;
                font-size: 1.4rem;
                text-shadow: 0 3px 0 #0f1219;
            }
            canvas {
                display: block;
                margin: 0 auto;
                width: 100%;
                max-width: 320px;
                height: auto;
                background: #1e2335;
                border-radius: 20px;
                box-shadow: inset 0 0 15px rgba(0,0,0,0.8), 0 8px 15px rgba(0,0,0,0.7);
                touch-action: none;
            }
            .menu-grid {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                justify-content: center;
                margin: 12px 0 8px;
            }
            .game-btn {
                background: #323b54;
                border: none;
                color: #e0e6f0;
                font-weight: bold;
                font-size: 0.8rem;
                padding: 8px 10px;
                border-radius: 30px;
                cursor: pointer;
                transition: all 0.2s;
                box-shadow: 0 4px 0 #141824, 0 5px 10px rgba(0,0,0,0.5);
                letter-spacing: 0.5px;
                border: 1px solid #4b5675;
            }
            .game-btn.active {
                background: #f7b731;
                color: #1e1e2a;
                box-shadow: 0 4px 0 #b87c10, 0 0 12px #f7b731aa;
                border-color: #ffe28c;
                transform: translateY(-2px);
            }
            .game-btn:active {
                transform: translateY(2px);
                box-shadow: 0 2px 0 #141824;
            }
            .info-bar {
                display: flex;
                justify-content: space-between;
                color: #cbd5e8;
                font-weight: 500;
                padding: 4px 10px;
                margin-bottom: 3px;
                font-size: 0.8rem;
                max-width: 320px;
                margin-left: auto;
                margin-right: auto;
            }
        </style>
    </head>
    <body>
        <div class="game-hub">
            <h2>🎰 МИНИ-ИГРЫ</h2>
            <canvas id="gameCanvas" width="400" height="400"></canvas>
            <div class="info-bar">
                <span id="gameTitle">🕹️ выберите игру</span>
                <span id="scoreDisplay">⭐ 0</span>
            </div>
            <div class="menu-grid">
                <button class="game-btn active" data-game="flappy">🐤 Флэппи</button>
                <button class="game-btn" data-game="snake">🐍 Змейка</button>
                <button class="game-btn" data-game="minesweeper">💣 Сапёр</button>
                <button class="game-btn" data-game="casino">🎰 Казино</button>
                <button class="game-btn" data-game="race">🏎️ Гонки</button>
                <button class="game-btn" data-game="geometry">🔷 Геометрия</button>
            </div>
            <div style="color:#9aa4bf; text-align:center; font-size:0.75rem; margin-top:4px;">
                🖱️ Клик / Пробел / Тап — управление
            </div>
        </div>

        <script>
            (function() {
                const canvas = document.getElementById('gameCanvas');
                const ctx = canvas.getContext('2d');
                const gameTitleEl = document.getElementById('gameTitle');
                const scoreDisplayEl = document.getElementById('scoreDisplay');

                let currentGame = 'flappy';
                let gameLoopId = null;
                let gameState = {};
                let score = 0;
                const W = 400, H = 400;

                function stopGameLoop() {
                    if (gameLoopId) {
                        cancelAnimationFrame(gameLoopId);
                        gameLoopId = null;
                    }
                }

                function setScore(val) {
                    score = val;
                    scoreDisplayEl.textContent = '⭐ ' + score;
                }

                // --- FLAPPY BIRD ---
                function initFlappy() {
                    gameState = {
                        birdY: H/2, birdVy: 0, gravity: 0.45, jumpPower: -6.2,
                        pipes: [], pipeTimer: 0, pipeInterval: 75, birdRadius: 14, gameOver: false
                    };
                }

                function updateFlappy() {
                    if (gameState.gameOver) return;
                    const g = gameState;
                    g.birdVy += g.gravity;
                    g.birdY += g.birdVy;
                    
                    if (g.pipeTimer <= 0) {
                        let gap = 95;
                        let pipeTopHeight = Math.random() * (H - gap - 70) + 30;
                        g.pipes.push({ x: W, top: pipeTopHeight, bottom: pipeTopHeight + gap, width: 38, passed: false });
                        g.pipeTimer = g.pipeInterval;
                    } else {
                        g.pipeTimer--;
                    }
                    
                    for (let i = g.pipes.length - 1; i >= 0; i--) {
                        let p = g.pipes[i];
                        p.x -= 2.8;
                        const birdLeft = 70 - g.birdRadius;
                        const birdRight = 70 + g.birdRadius;
                        const birdTop = g.birdY - g.birdRadius;
                        const birdBottom = g.birdY + g.birdRadius;
                        
                        if (birdRight > p.x && birdLeft < p.x + p.width) {
                            if (birdTop < p.top || birdBottom > p.bottom) {
                                g.gameOver = true;
                                return;
                            }
                        }
                        if (p.x + p.width < 70 && !p.passed) {
                            p.passed = true;
                            setScore(score + 1);
                        }
                        if (p.x < -50) g.pipes.splice(i, 1);
                    }
                    
                    if (g.birdY - g.birdRadius < 0 || g.birdY + g.birdRadius > H) {
                        g.gameOver = true;
                    }
                }

                function drawFlappy() {
                    ctx.clearRect(0, 0, W, H);
                    ctx.fillStyle = '#7bc8e6';
                    ctx.fillRect(0, 0, W, H);
                    
                    ctx.fillStyle = '#2e8b57';
                    for (let p of gameState.pipes) {
                        ctx.fillRect(p.x, 0, p.width, p.top);
                        ctx.fillRect(p.x, p.bottom, p.width, H - p.bottom);
                        ctx.fillStyle = '#3cb371';
                        ctx.fillRect(p.x - 3, p.top - 18, p.width + 6, 18);
                        ctx.fillRect(p.x - 3, p.bottom, p.width + 6, 18);
                        ctx.fillStyle = '#2e8b57';
                    }
                    
                    ctx.fillStyle = '#FFD966';
                    ctx.beginPath();
                    ctx.arc(70, gameState.birdY, gameState.birdRadius, 0, Math.PI * 2);
                    ctx.fill();
                    
                    if (gameState.gameOver) {
                        ctx.fillStyle = '#ffffffdd';
                        ctx.font = 'bold 24px sans-serif';
                        ctx.fillText('💀 Конец', 130, 200);
                    }
                }

                function flappyJump() {
                    if (gameState.gameOver) {
                        initFlappy();
                        setScore(0);
                    } else {
                        gameState.birdVy = gameState.jumpPower;
                    }
                }

                // --- SNAKE ---
                function initSnake() {
                    gameState = {
                        snake: [{x:8, y:8}, {x:7, y:8}, {x:6, y:8}],
                        dir: {x:1, y:0},
                        food: {x:12, y:8},
                        gridSize: 20, cols: 20, rows: 20,
                        timer: 0, speed: 8, gameOver: false
                    };
                    setScore(0);
                }

                function updateSnake() {
                    if (gameState.gameOver) return;
                    gameState.timer++;
                    if (gameState.timer < gameState.speed) return;
                    gameState.timer = 0;
                    
                    const s = gameState;
                    let head = s.snake[0];
                    let newHead = {x: head.x + s.dir.x, y: head.y + s.dir.y};
                    
                    if (newHead.x < 0 || newHead.x >= s.cols || newHead.y < 0 || newHead.y >= s.rows) {
                        s.gameOver = true; return;
                    }
                    if (s.snake.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
                        s.gameOver = true; return;
                    }
                    
                    s.snake.unshift(newHead);
                    if (newHead.x === s.food.x && newHead.y === s.food.y) {
                        setScore(score + 1);
                        let free = [];
                        for (let i = 0; i < s.cols; i++) {
                            for (let j = 0; j < s.rows; j++) {
                                if (!s.snake.some(seg => seg.x === i && seg.y === j)) free.push({x:i, y:j});
                            }
                        }
                        if (free.length) s.food = free[Math.floor(Math.random() * free.length)];
                    } else {
                        s.snake.pop();
                    }
                }

                function drawSnake() {
                    ctx.clearRect(0, 0, W, H);
                    ctx.fillStyle = '#1a2b1f';
                    ctx.fillRect(0, 0, W, H);
                    
                    const s = gameState;
                    const cellSize = W / s.cols;
                    
                    ctx.fillStyle = '#ff5555';
                    ctx.fillRect(s.food.x * cellSize, s.food.y * cellSize, cellSize - 1, cellSize - 1);
                    
                    s.snake.forEach((seg, idx) => {
                        ctx.fillStyle = idx === 0 ? '#f7e358' : '#6bb56b';
                        ctx.fillRect(seg.x * cellSize, seg.y * cellSize, cellSize - 1, cellSize - 1);
                    });
                    
                    if (s.gameOver) {
                        ctx.fillStyle = '#fff';
                        ctx.font = 'bold 22px sans-serif';
                        ctx.fillText('GAME OVER', 110, 200);
                    }
                }

                function snakeSetDir(dx, dy) {
                    const s = gameState;
                    if (s.gameOver) { initSnake(); setScore(0); return; }
                    if (s.dir.x + dx === 0 && s.dir.y + dy === 0) return;
                    s.dir = {x: dx, y: dy};
                }

                // --- MINESWEEPER ---
                function initMinesweeper() {
                    const rows = 8, cols = 8, mines = 10;
                    let board = [];
                    for (let r = 0; r < rows; r++) {
                        board[r] = [];
                        for (let c = 0; c < cols; c++) {
                            board[r][c] = {mine: false, revealed: false, flag: false, adjacent: 0};
                        }
                    }
                    
                    let placed = 0;
                    while (placed < mines) {
                        let r = Math.floor(Math.random() * rows);
                        let c = Math.floor(Math.random() * cols);
                        if (!board[r][c].mine) {
                            board[r][c].mine = true;
                            placed++;
                        }
                    }
                    
                    for (let r = 0; r < rows; r++) {
                        for (let c = 0; c < cols; c++) {
                            if (board[r][c].mine) continue;
                            let count = 0;
                            for (let dr = -1; dr <= 1; dr++) {
                                for (let dc = -1; dc <= 1; dc++) {
                                    let nr = r + dr, nc = c + dc;
                                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].mine) count++;
                                }
                            }
                            board[r][c].adjacent = count;
                        }
                    }
                    
                    gameState = { board, rows, cols, cellSize: W / cols, gameOver: false };
                    setScore(0);
                }

                function drawMinesweeper() {
                    ctx.clearRect(0, 0, W, H);
                    const {board, rows, cols, cellSize} = gameState;
                    
                    for (let r = 0; r < rows; r++) {
                        for (let c = 0; c < cols; c++) {
                            let cell = board[r][c];
                            let x = c * cellSize, y = r * cellSize;
                            ctx.fillStyle = cell.revealed ? '#c0b8a8' : '#6d7b8c';
                            ctx.fillRect(x, y, cellSize - 1, cellSize - 1);
                            
                            if (cell.revealed && cell.mine) {
                                ctx.fillStyle = '#c0392b';
                                ctx.beginPath();
                                ctx.arc(x + cellSize/2, y + cellSize/2, 8, 0, Math.PI * 2);
                                ctx.fill();
                            } else if (cell.revealed && cell.adjacent > 0) {
                                ctx.fillStyle = '#1e2b3c';
                                ctx.font = 'bold 18px sans-serif';
                                ctx.fillText(cell.adjacent, x + 12, y + 26);
                            } else if (cell.flag) {
                                ctx.fillStyle = '#f1c40f';
                                ctx.font = '18px sans-serif';
                                ctx.fillText('🚩', x + 6, y + 28);
                            }
                        }
                    }
                }

                function floodFill(r, c) {
                    const {board, rows, cols} = gameState;
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            let nr = r + dr, nc = c + dc;
                            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !board[nr][nc].revealed && !board[nr][nc].mine && !board[nr][nc].flag) {
                                board[nr][nc].revealed = true;
                                if (board[nr][nc].adjacent === 0) floodFill(nr, nc);
                            }
                        }
                    }
                }

                function minesweeperClick(cx, cy, flagMode) {
                    if (gameState.gameOver) return;
                    const {board, rows, cols, cellSize} = gameState;
                    let c = Math.floor(cx / cellSize), r = Math.floor(cy / cellSize);
                    if (r < 0 || r >= rows || c < 0 || c >= cols) return;
                    
                    if (flagMode) {
                        if (!board[r][c].revealed) board[r][c].flag = !board[r][c].flag;
                        return;
                    }
                    if (board[r][c].flag || board[r][c].revealed) return;
                    
                    board[r][c].revealed = true;
                    if (board[r][c].mine) {
                        gameState.gameOver = true;
                        alert('💥 Мина! Игра окончена');
                        return;
                    }
                    if (board[r][c].adjacent === 0) floodFill(r, c);
                    setScore(score + 1);
                }

                // --- CASINO ---
                function initCasino() {
                    gameState = {
                        spinning: false,
                        slots: ['🍒','🍋','🍊','🍇','💎','7️⃣'],
                        result: ['❓','❓','❓']
                    };
                    setScore(100);
                }

                function spinSlots() {
                    if (gameState.spinning) return;
                    gameState.spinning = true;
                    let spins = 0;
                    const interval = setInterval(function() {
                        gameState.result = [
                            gameState.slots[Math.floor(Math.random() * gameState.slots.length)],
                            gameState.slots[Math.floor(Math.random() * gameState.slots.length)],
                            gameState.slots[Math.floor(Math.random() * gameState.slots.length)]
                        ];
                        spins++;
                        if (spins > 15) {
                            clearInterval(interval);
                            gameState.spinning = false;
                            let a = gameState.result[0], b = gameState.result[1], c = gameState.result[2];
                            if (a === b && b === c) setScore(score + 50);
                            else if (a === b || b === c || a === c) setScore(score + 10);
                            else setScore(Math.max(0, score - 10));
                        }
                    }, 80);
                }

                // Исправлена отрисовка смайликов на Canvas
                function drawCasino() {
                    ctx.clearRect(0, 0, W, H);
                    ctx.fillStyle = '#1e1e2e';
                    ctx.fillRect(0, 0, W, H);
                    ctx.font = '54px sans-serif';
                    ctx.textBaseline = 'middle';
                    ctx.textAlign = 'center';
                    ctx.fillText(gameState.result.join('  '), W/2, H/2);
                }

                // --- RACE ---
                function initRace() {
                    gameState = {
                        playerX: W/2 - 20, playerY: H - 70,
                        obstacles: [], timer: 0, speed: 4.5, gameOver: false
                    };
                    setScore(0);
                }

                function updateRace() {
                    if (gameState.gameOver) return;
                    const g = gameState;
                    g.timer++;
                    if (g.timer % 30 === 0) {
                        g.obstacles.push({x: Math.random() * (W - 50), y: -30, w: 45, h: 25});
                    }
                    for (let o of g.obstacles) o.y += g.speed;
                    g.obstacles = g.obstacles.filter(function(o) { return o.y < H + 40; });
                    
                    for (let o of g.obstacles) {
                        if (g.playerX < o.x + o.w && g.playerX + 40 > o.x && g.playerY < o.y + o.h && g.playerY + 30 > o.y) {
                            g.gameOver = true;
                            return;
                        }
                    }
                    setScore(score + 1);
                }

                function drawRace() {
                    ctx.clearRect(0, 0, W, H);
                    ctx.fillStyle = '#3a3a3a';
                    ctx.fillRect(0, 0, W, H);
                    ctx.fillStyle = '#f1c40f';
                    ctx.fillRect(gameState.playerX, gameState.playerY, 40, 30);
                    ctx.fillStyle = '#e74c3c';
                    for (let o of gameState.obstacles) {
                        ctx.fillRect(o.x, o.y, o.w, o.h);
                    }
                    if (gameState.gameOver) {
                        ctx.fillStyle = '#fff';
                        ctx.font = 'bold 22px sans-serif';
                        ctx.fillText('💥 CRASH', 140, 200);
                    }
                }

                // --- GEOMETRY DASH ---
                function initGeometry() {
                    gameState = {
                        playerY: H - 60, playerVy: 0, onGround: true,
                        obstacles: [], timer: 0, speed: 5, gameOver: false
                    };
                    setScore(0);
                }

                function updateGeometry() {
                    if (gameState.gameOver) return;
                    const g = gameState;
                    if (!g.onGround) {
                        g.playerVy += 0.7;
                        g.playerY += g.playerVy;
                        if (g.playerY >= H - 30) {
                            g.playerY = H - 30;
                            g.onGround = true;
                            g.playerVy = 0;
                        }
                    }
                    g.timer++;
                    if (g.timer % 55 === 0) g.obstacles.push({x: W});
                    for (let o of g.obstacles) o.x -= g.speed;
                    g.obstacles = g.obstacles.filter(function(o) { return o.x > -40; });
                    
                    for (let o of g.obstacles) {
                        if (o.x > 30 && o.x < 70 && g.playerY > H - 70) {
                            g.gameOver = true;
                            return;
                        }
                    }
                    setScore(score + 1);
                }

                function geometryJump() {
                    if (gameState.onGround && !gameState.gameOver) {
                        gameState.playerVy = -9;
                        gameState.onGround = false;
                    }
                }

                function drawGeometry() {
                    ctx.clearRect(0, 0, W, H);
                    ctx.fillStyle = '#121624';
                    ctx.fillRect(0, 0, W, H);
                    ctx.fillStyle = '#00e5ff';
                    ctx.fillRect(40, gameState.playerY - 10, 24, 24);
                    ctx.fillStyle = '#ff4444';
                    for (let o of gameState.obstacles) {
                        ctx.fillRect(o.x, H - 30, 18, 30);
                    }
                    if (gameState.gameOver) {
                        ctx.fillStyle = '#fff';
                        ctx.font = 'bold 22px sans-serif';
                        ctx.fillText('💀 GAME OVER', 110, 200);
                    }
                }

                // --- ГЛАВНЫЙ ЦИКЛ ---
                function gameLoop() {
                    switch (currentGame) {
                        case 'flappy': updateFlappy(); drawFlappy(); break;
                        case 'snake': updateSnake(); drawSnake(); break;
                        case 'minesweeper': drawMinesweeper(); break;
                        case 'casino': drawCasino(); break;
                        case 'race': updateRace(); drawRace(); break;
                        case 'geometry': updateGeometry(); drawGeometry(); break;
                    }
                    gameLoopId = requestAnimationFrame(gameLoop);
                }

                // --- УПРАВЛЕНИЕ ---
                function handleCanvasClick(e) {
                    const rect = canvas.getBoundingClientRect();
                    const scaleX = W / rect.width;
                    const scaleY = H / rect.height;
                    let clientX, clientY;
                    
                    if (e.touches && e.touches.length > 0) {
                        clientX = e.touches[0].clientX;
                        clientY = e.touches[0].clientY;
                        e.preventDefault();
                    } else {
                        clientX = e.clientX;
                        clientY = e.clientY;
                    }
                    
                    const canvasX = (clientX - rect.left) * scaleX;
                    const canvasY = (clientY - rect.top) * scaleY;
                    
                    if (currentGame === 'flappy') flappyJump();
                    else if (currentGame === 'casino') spinSlots();
                    else if (currentGame === 'geometry') geometryJump();
                    else if (currentGame === 'minesweeper') minesweeperClick(canvasX, canvasY, false);
                    else if (currentGame === 'race' && gameState.gameOver) initRace();
                    else if (currentGame === 'snake' && gameState.gameOver) initSnake();
                }

                function handleRightClick(e) {
                    e.preventDefault();
                    if (currentGame !== 'minesweeper') return;
                    const rect = canvas.getBoundingClientRect();
                    const scaleX = W / rect.width;
                    const scaleY = H / rect.height;
                    const canvasX = (e.clientX - rect.left) * scaleX;
                    const canvasY = (e.clientY - rect.top) * scaleY;
                    minesweeperClick(canvasX, canvasY, true);
                }

                function handleKey(e) {
                    if (e.key === ' ' || e.key === 'Space') {
                        e.preventDefault();
                        if (currentGame === 'flappy') flappyJump();
                        else if (currentGame === 'geometry') geometryJump();
                        else if (currentGame === 'casino') spinSlots();
                        else if (currentGame === 'race' && gameState.gameOver) initRace();
                        else if (currentGame === 'snake' && gameState.gameOver) initSnake();
                    }
                    
                    if (currentGame === 'snake') {
                        if (e.key === 'ArrowUp') snakeSetDir(0, -1);
                        else if (e.key === 'ArrowDown') snakeSetDir(0, 1);
                        else if (e.key === 'ArrowLeft') snakeSetDir(-1, 0);
                        else if (e.key === 'ArrowRight') snakeSetDir(1, 0);
                        e.preventDefault();
                    }
                    
                    if (currentGame === 'race' && !gameState.gameOver) {
                        if (e.key === 'ArrowLeft') gameState.playerX = Math.max(0, gameState.playerX - 18);
                        else if (e.key === 'ArrowRight') gameState.playerX = Math.min(W - 40, gameState.playerX + 18);
                    }
                }

                // --- ПЕРЕКЛЮЧЕНИЕ ИГР ---
                function switchGame(gameId) {
                    stopGameLoop();
                    gameState = {};
                    setScore(0);
                    currentGame = gameId;
                    
                    document.querySelectorAll('.game-btn').forEach(function(btn) {
                        if (btn.getAttribute('data-game') === gameId) {
                            btn.classList.add('active');
                        } else {
                            btn.classList.remove('active');
                        }
                    });
                    
                    switch (gameId) {
                        case 'flappy': initFlappy(); gameTitleEl.textContent = '🐤 Флэппи Бёрд'; break;
                        case 'snake': initSnake(); gameTitleEl.textContent = '🐍 Змейка'; break;
                        case 'minesweeper': initMinesweeper(); gameTitleEl.textContent = '💣 Сапёр'; break;
                        case 'casino': initCasino(); gameTitleEl.textContent = '🎰 Казино (Слоты)'; break;
                        case 'race': initRace(); gameTitleEl.textContent = '🏎️ Гонки'; break;
                        case 'geometry': initGeometry(); gameTitleEl.textContent = '🔷 Geometry Dash'; break;
                    }
                    
                    gameLoop();
                }

                // --- СЛУШАТЕЛИ СОБЫТИЙ ---
                canvas.addEventListener('click', handleCanvasClick);
                canvas.addEventListener('contextmenu', handleRightClick);
                canvas.addEventListener('touchstart', function(e) {
                    e.preventDefault();
                    handleCanvasClick(e);
                }, {passive: false});
                window.addEventListener('keydown', handleKey);

                // Кнопки меню
                document.querySelectorAll('.game-btn').forEach(function(btn) {
                    btn.addEventListener('click', function() {
                        switchGame(this.getAttribute('data-game'));
                    });
                });

                // --- ЗАПУСК ---
                switchGame('flappy');
            })();
        </script>
    </body>
    </html>
    `;

    // Возвращаем нативную структуру экрана Dolphy
    return ui.scaffold({
        topBar: { 
            title: "Мини-Игры Хаб", 
            showBack: true 
        },
        content: ui.column({ padding: 0, spacing: 0, fillMaxSize: true }, [
            ui.webView({
                html: htmlContent,
                fillMaxSize: true
            })
        ])
    });
}
