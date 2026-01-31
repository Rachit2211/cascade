// Tetris Game Implementation
class TetrisGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextCanvas');
        this.nextCtx = this.nextCanvas.getContext('2d');
        this.holdCanvas = document.getElementById('holdCanvas');
        this.holdCtx = this.holdCanvas.getContext('2d');
        
        this.cols = 10;
        this.rows = 20;
        this.cellSize = 30;
        
        // Game state
        this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(0));
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameOver = false;
        this.paused = false;
        this.started = false;
        
        // Piece management
        this.currentPiece = null;
        this.nextPiece = this.randomPiece();
        this.holdPiece = null;
        this.canHold = true;
        
        // Timing
        this.dropCounter = 0;
        this.dropInterval = 1000;
        this.lastTime = 0;
        
        // Colors for pieces (Classic Tetris colors)
        this.colors = {
            0: null,
            1: '#00f0f0', // I - Cyan
            2: '#f0f000', // O - Yellow
            3: '#a000f0', // T - Purple
            4: '#00f000', // S - Green
            5: '#f00000', // Z - Red
            6: '#0000f0', // J - Blue
            7: '#f0a000'  // L - Orange
        };
        
        // Piece definitions
        this.pieces = {
            1: [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]], // I
            2: [[2,2], [2,2]], // O
            3: [[0,3,0], [3,3,3], [0,0,0]], // T
            4: [[0,4,4], [4,4,0], [0,0,0]], // S
            5: [[5,5,0], [0,5,5], [0,0,0]], // Z
            6: [[6,0,0], [6,6,6], [0,0,0]], // J
            7: [[0,0,7], [7,7,7], [0,0,0]]  // L
        };
        
        this.init();
    }
    
    init() {
        this.setupInputs();
        this.setupMobileControls();
        this.updateStats();
        
        // Initial draw
        this.drawBoard();
        this.drawNext();
        this.drawHold();
    }
    
    randomPiece() {
        return Math.floor(Math.random() * 7) + 1;
    }
    
    spawnPiece() {
        const type = this.nextPiece;
        this.nextPiece = this.randomPiece();
        this.currentPiece = {
            type: type,
            x: Math.floor(this.cols / 2) - 2,
            y: 0,
            matrix: this.pieces[type]
        };
        
        // Check immediate collision (game over)
        if (this.collision(this.currentPiece, 0, 0)) {
            this.endGame();
        }
        
        this.canHold = true;
        this.drawNext();
    }
    
    collision(piece, dx, dy, matrix = null) {
        const m = matrix || piece.matrix;
        for (let y = 0; y < m.length; y++) {
            for (let x = 0; x < m[y].length; x++) {
                if (m[y][x]) {
                    const newX = piece.x + x + dx;
                    const newY = piece.y + y + dy;
                    
                    if (newX < 0 || newX >= this.cols || newY >= this.rows) return true;
                    if (newY >= 0 && this.board[newY][newX]) return true;
                }
            }
        }
        return false;
    }
    
    merge() {
        const m = this.currentPiece.matrix;
        for (let y = 0; y < m.length; y++) {
            for (let x = 0; x < m[y].length; x++) {
                if (m[y][x]) {
                    const boardY = this.currentPiece.y + y;
                    const boardX = this.currentPiece.x + x;
                    if (boardY >= 0) {
                        this.board[boardY][boardX] = this.currentPiece.type;
                    }
                }
            }
        }
    }
    
    rotate() {
        const matrix = this.currentPiece.matrix;
        const N = matrix.length;
        const rotated = Array(N).fill().map(() => Array(N).fill(0));
        
        for (let y = 0; y < N; y++) {
            for (let x = 0; x < N; x++) {
                rotated[x][N - 1 - y] = matrix[y][x];
            }
        }
        
        // Wall kick attempts
        const kicks = [0, -1, 1, -2, 2];
        for (let kick of kicks) {
            if (!this.collision(this.currentPiece, kick, 0, rotated)) {
                this.currentPiece.matrix = rotated;
                this.currentPiece.x += kick;
                return;
            }
        }
    }
    
    move(dir) {
        if (!this.collision(this.currentPiece, dir, 0)) {
            this.currentPiece.x += dir;
            return true;
        }
        return false;
    }
    
    drop() {
        if (!this.collision(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
            this.dropCounter = 0;
            return true;
        } else {
            this.merge();
            this.clearLines();
            this.spawnPiece();
            return false;
        }
    }
    
    hardDrop() {
        let dropDistance = 0;
        while (!this.collision(this.currentPiece, 0, dropDistance + 1)) {
            dropDistance++;
        }
        this.currentPiece.y += dropDistance;
        this.score += dropDistance * 2; // 2 points per cell for hard drop
        this.merge();
        this.clearLines();
        this.spawnPiece();
        this.updateStats();
    }
    
    hold() {
        if (!this.canHold) return;
        
        if (this.holdPiece === null) {
            this.holdPiece = this.currentPiece.type;
            this.spawnPiece();
        } else {
            const temp = this.currentPiece.type;
            this.currentPiece = {
                type: this.holdPiece,
                x: Math.floor(this.cols / 2) - 2,
                y: 0,
                matrix: this.pieces[this.holdPiece]
            };
            this.holdPiece = temp;
            
            if (this.collision(this.currentPiece, 0, 0)) {
                this.endGame();
            }
        }
        
        this.canHold = false;
        this.drawHold();
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let y = this.rows - 1; y >= 0; y--) {
            if (this.board[y].every(cell => cell !== 0)) {
                // Remove line
                this.board.splice(y, 1);
                this.board.unshift(Array(this.cols).fill(0));
                linesCleared++;
                y++; // Check same row again
            }
        }
        
        if (linesCleared > 0) {
            // Scoring: 100, 300, 500, 800 for 1-4 lines, multiplied by level
            const points = [0, 100, 300, 500, 800];
            this.score += points[linesCleared] * this.level;
            this.lines += linesCleared;
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            this.updateStats();
        }
    }
    
    update(time = 0) {
        if (this.gameOver || this.paused || !this.started) return;
        
        const deltaTime = time - this.lastTime;
        this.lastTime = time;
        
        this.dropCounter += deltaTime;
        if (this.dropCounter > this.dropInterval) {
            this.drop();
        }
        
        this.draw();
        requestAnimationFrame(this.update.bind(this));
    }
    
    draw() {
        this.ctx.fillStyle = '#0f172a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid lines (subtle)
        this.ctx.strokeStyle = '#1e293b';
        this.ctx.lineWidth = 1;
        for (let x = 0; x <= this.cols; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellSize, 0);
            this.ctx.lineTo(x * this.cellSize, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y <= this.rows; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellSize);
            this.ctx.lineTo(this.canvas.width, y * this.cellSize);
            this.ctx.stroke();
        }
        
        // Draw board
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                if (this.board[y][x]) {
                    this.drawCell(this.ctx, x, y, this.colors[this.board[y][x]]);
                }
            }
        }
        
        // Draw ghost piece
        if (this.currentPiece) {
            let ghostY = 0;
            while (!this.collision(this.currentPiece, 0, ghostY + 1)) {
                ghostY++;
            }
            
            this.ctx.globalAlpha = 0.3;
            const m = this.currentPiece.matrix;
            for (let y = 0; y < m.length; y++) {
                for (let x = 0; x < m[y].length; x++) {
                    if (m[y][x]) {
                        this.drawCell(this.ctx, this.currentPiece.x + x, this.currentPiece.y + y + ghostY, this.colors[this.currentPiece.type], true);
                    }
                }
            }
            this.ctx.globalAlpha = 1.0;
        }
        
        // Draw current piece
        if (this.currentPiece) {
            const m = this.currentPiece.matrix;
            for (let y = 0; y < m.length; y++) {
                for (let x = 0; x < m[y].length; x++) {
                    if (m[y][x]) {
                        this.drawCell(this.ctx, this.currentPiece.x + x, this.currentPiece.y + y, this.colors[this.currentPiece.type]);
                    }
                }
            }
        }
    }
    
    drawCell(ctx, x, y, color, isGhost = false) {
        const px = x * this.cellSize;
        const py = y * this.cellSize;
        const size = this.cellSize - 2;
        
        if (isGhost) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 1, py + 1, size, size);
        } else {
            // Main block
            ctx.fillStyle = color;
            ctx.fillRect(px + 1, py + 1, size, size);
            
            // Highlight (bevel effect)
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.fillRect(px + 1, py + 1, size, 3);
            ctx.fillRect(px + 1, py + 1, 3, size);
            
            // Shadow
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.fillRect(px + 1, py + size - 2, size, 3);
            ctx.fillRect(px + size - 2, py + 1, 3, size);
        }
    }
    
    drawNext() {
        this.nextCtx.fillStyle = '#0f172a';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (this.nextPiece) {
            const matrix = this.pieces[this.nextPiece];
            const color = this.colors[this.nextPiece];
            const offsetX = (this.nextCanvas.width - matrix[0].length * 20) / 2;
            const offsetY = (this.nextCanvas.height - matrix.length * 20) / 2;
            
            for (let y = 0; y < matrix.length; y++) {
                for (let x = 0; x < matrix[y].length; x++) {
                    if (matrix[y][x]) {
                        this.drawSmallCell(this.nextCtx, offsetX + x * 20, offsetY + y * 20, color);
                    }
                }
            }
        }
    }
    
    drawHold() {
        this.holdCtx.fillStyle = '#0f172a';
        this.holdCtx.fillRect(0, 0, this.holdCanvas.width, this.holdCanvas.height);
        
        if (this.holdPiece) {
            const matrix = this.pieces[this.holdPiece];
            const color = this.colors[this.holdPiece];
            const offsetX = (this.holdCanvas.width - matrix[0].length * 20) / 2;
            const offsetY = (this.holdCanvas.height - matrix.length * 20) / 2;
            
            for (let y = 0; y < matrix.length; y++) {
                for (let x = 0; x < matrix[y].length; x++) {
                    if (matrix[y][x]) {
                        this.drawSmallCell(this.holdCtx, offsetX + x * 20, offsetY + y * 20, color);
                    }
                }
            }
        }
    }
    
    drawSmallCell(ctx, x, y, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 18, 18);
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(x, y, 18, 2);
        ctx.fillRect(x, y, 2, 18);
    }
    
    drawBoard() {
        this.ctx.fillStyle = '#0f172a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    setupInputs() {
        document.addEventListener('keydown', (e) => {
            if (!this.started || this.gameOver) {
                if (e.code === 'Space' && !this.started) {
                    this.start();
                }
                return;
            }
            
            if (e.key === 'p' || e.key === 'P') {
                this.togglePause();
                return;
            }
            
            if (this.paused) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.move(-1);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.move(1);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    if (this.drop()) this.score += 1; // Soft drop points
                    this.updateStats();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.rotate();
                    break;
                case ' ':
                    e.preventDefault();
                    this.hardDrop();
                    break;
                case 'c':
                case 'C':
                    e.preventDefault();
                    this.hold();
                    break;
            }
            this.draw();
        });
        
        // Prevent scrolling with arrow keys
        window.addEventListener('keydown', (e) => {
            if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code) > -1) {
                e.preventDefault();
            }
        }, false);
    }
    
    setupMobileControls() {
        const btnLeft = document.getElementById('btnLeft');
        const btnRight = document.getElementById('btnRight');
        const btnRotate = document.getElementById('btnRotate');
        const btnDrop = document.getElementById('btnDrop');
        const btnDown = document.getElementById('btnDown');
        const btnHold = document.getElementById('btnHold');
        
        if (btnLeft) btnLeft.addEventListener('click', () => { if (!this.paused) { this.move(-1); this.draw(); }});
        if (btnRight) btnRight.addEventListener('click', () => { if (!this.paused) { this.move(1); this.draw(); }});
        if (btnRotate) btnRotate.addEventListener('click', () => { if (!this.paused) { this.rotate(); this.draw(); }});
        if (btnDrop) btnDrop.addEventListener('click', () => { if (!this.paused) this.hardDrop(); });
        if (btnDown) btnDown.addEventListener('click', () => { if (!this.paused) { if (this.drop()) this.score += 1; this.updateStats(); this.draw(); }});
        if (btnHold) btnHold.addEventListener('click', () => { if (!this.paused) this.hold(); });
    }
    
    togglePause() {
        if (!this.started || this.gameOver) return;
        this.paused = !this.paused;
        const pauseScreen = document.getElementById('pauseScreen');
        
        if (this.paused) {
            pauseScreen.classList.remove('hidden');
        } else {
            pauseScreen.classList.add('hidden');
            this.lastTime = performance.now();
            this.update();
        }
    }
    
    updateStats() {
        document.getElementById('scoreValue')?.setAttribute('data-value', this.score);
        document.getElementById('levelValue')?.setAttribute('data-value', this.level);
        document.getElementById('linesValue')?.setAttribute('data-value', this.lines);
        
        // Update if elements exist
        const scoreEl = document.querySelector('#scoreValue');
        const levelEl = document.querySelector('#levelValue');
        const linesEl = document.querySelector('#linesValue');
        
        if (scoreEl) scoreEl.textContent = this.score.toLocaleString();
        if (levelEl) levelEl.textContent = this.level;
        if (linesEl) linesEl.textContent = this.lines;
    }
    
    start() {
        this.started = true;
        this.gameOver = false;
        this.paused = false;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = 1000;
        this.board = Array(this.rows).fill().map(() => Array(this.cols).fill(0));
        this.holdPiece = null;
        this.canHold = true;
        
        document.getElementById('startScreen').classList.add('hidden');
        document.getElementById('gameOverScreen').classList.add('hidden');
        document.getElementById('pauseScreen').classList.add('hidden');
        
        this.spawnPiece();
        this.updateStats();
        this.drawHold();
        this.lastTime = performance.now();
        this.update();
    }
    
    restart() {
        this.start();
    }
    
    endGame() {
        this.gameOver = true;
        this.started = false;
        document.getElementById('finalScore').textContent = this.score.toLocaleString();
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }
}

// Initialize game
const game = new TetrisGame();

// Handle visibility change (pause when tab hidden)
document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.started && !game.gameOver) {
        game.togglePause();
    }
});