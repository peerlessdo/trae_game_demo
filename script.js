// 游戏主逻辑
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.players = [];
        this.keys = {};
        this.gameOver = false;
        this.winner = null;
        this.init();
    }

    init() {
        // 创建玩家1
        this.players.push(new Player(100, this.height / 2, 'red', 'WASD', 'J', 'K'));
        // 创建玩家2
        this.players.push(new Player(this.width - 100, this.height / 2, 'blue', 'ARROW', '1', '2'));

        // 事件监听
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            if (e.key === ' ' && this.gameOver) {
                this.resetGame();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        // 开始游戏循环
        this.gameLoop();
    }

    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        if (this.gameOver) return;

        // 更新玩家状态
        this.players.forEach(player => {
            player.update(this.keys, this.players, this.width, this.height);
        });

        // 检查游戏结束
        this.checkGameOver();
    }

    render() {
        // 清空画布
        this.ctx.fillStyle = '#2c3e50';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // 绘制场景
        this.drawScene();

        // 绘制玩家
        this.players.forEach(player => {
            player.render(this.ctx);
        });

        // 绘制血量
        this.drawHealth();

        // 绘制游戏结束信息
        if (this.gameOver) {
            this.drawGameOver();
        }
    }

    drawScene() {
        // 绘制地面
        this.ctx.fillStyle = '#7f8c8d';
        this.ctx.fillRect(0, this.height - 50, this.width, 50);

        // 绘制分隔线
        this.ctx.strokeStyle = '#34495e';
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.width / 2, 0);
        this.ctx.lineTo(this.width / 2, this.height - 50);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawHealth() {
        // 绘制玩家1血量
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillRect(20, 20, this.players[0].health * 2, 20);
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.strokeRect(20, 20, 200, 20);

        // 绘制玩家2血量
        this.ctx.fillStyle = '#3498db';
        this.ctx.fillRect(this.width - 220, 20, this.players[1].health * 2, 20);
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.strokeRect(this.width - 220, 20, 200, 20);

        // 绘制玩家标签
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Press Start 2P';
        this.ctx.fillText('P1', 20, 15);
        this.ctx.fillText('P2', this.width - 220, 15);
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '24px Press Start 2P';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`${this.winner} 获胜!`, this.width / 2, this.height / 2 - 30);

        this.ctx.font = '12px Press Start 2P';
        this.ctx.fillText('按空格键重新开始', this.width / 2, this.height / 2 + 30);
    }

    checkGameOver() {
        if (this.players[0].health <= 0) {
            this.gameOver = true;
            this.winner = '玩家2';
        } else if (this.players[1].health <= 0) {
            this.gameOver = true;
            this.winner = '玩家1';
        }
    }

    resetGame() {
        this.players[0].reset(100, this.height / 2);
        this.players[1].reset(this.width - 100, this.height / 2);
        this.gameOver = false;
        this.winner = null;
    }
}

// 玩家类
class Player {
    constructor(x, y, color, movementKeys, attackKey, defenseKey) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.movementKeys = movementKeys;
        this.attackKey = attackKey;
        this.defenseKey = defenseKey;
        this.width = 32;
        this.height = 32;
        this.speed = 5;
        this.health = 100;
        this.attackCooldown = 0;
        this.defenseCooldown = 0;
        this.defenseDuration = 0;
        this.isDefending = false;
        this.attackDamage = 10;
    }

    update(keys, otherPlayers, gameWidth, gameHeight) {
        // 移动
        if (this.movementKeys === 'WASD') {
            if (keys['w'] && this.y > 0) this.y -= this.speed;
            if (keys['s'] && this.y < gameHeight - this.height - 50) this.y += this.speed;
            if (keys['a'] && this.x > 0) this.x -= this.speed;
            if (keys['d'] && this.x < gameWidth / 2 - this.width) this.x += this.speed;
        } else if (this.movementKeys === 'ARROW') {
            if (keys['arrowup'] && this.y > 0) this.y -= this.speed;
            if (keys['arrowdown'] && this.y < gameHeight - this.height - 50) this.y += this.speed;
            if (keys['arrowleft'] && this.x > gameWidth / 2) this.x -= this.speed;
            if (keys['arrowright'] && this.x < gameWidth - this.width) this.x += this.speed;
        }

        // 攻击
        if ((keys[this.attackKey.toLowerCase()] || keys[this.attackKey]) && this.attackCooldown <= 0) {
            this.attack(otherPlayers);
            this.attackCooldown = 60; // 1秒冷却
        }

        // 防御
        if ((keys[this.defenseKey.toLowerCase()] || keys[this.defenseKey]) && this.defenseCooldown <= 0) {
            this.isDefending = true;
            this.defenseDuration = 120; // 2秒持续
            this.defenseCooldown = 180; // 3秒冷却
        }

        // 更新冷却时间
        if (this.attackCooldown > 0) this.attackCooldown--;
        if (this.defenseCooldown > 0) this.defenseCooldown--;
        if (this.defenseDuration > 0) {
            this.defenseDuration--;
        } else {
            this.isDefending = false;
        }
    }

    attack(otherPlayers) {
        otherPlayers.forEach(player => {
            if (player !== this && this.checkCollision(player)) {
                let damage = this.attackDamage;
                if (player.isDefending) {
                    damage = Math.floor(damage * 0.5);
                }
                player.health = Math.max(0, player.health - damage);
            }
        });
    }

    checkCollision(otherPlayer) {
        return (
            this.x < otherPlayer.x + otherPlayer.width &&
            this.x + this.width > otherPlayer.x &&
            this.y < otherPlayer.y + otherPlayer.height &&
            this.y + this.height > otherPlayer.y
        );
    }

    render(ctx) {
        // 绘制机甲
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // 绘制机甲细节
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x + 4, this.y + 4, 4, 4); // 左眼
        ctx.fillRect(this.x + this.width - 8, this.y + 4, 4, 4); // 右眼
        ctx.fillRect(this.x + 8, this.y + this.height - 8, this.width - 16, 4); // 嘴

        // 绘制防御状态
        if (this.isDefending) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
        }
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.health = 100;
        this.attackCooldown = 0;
        this.defenseCooldown = 0;
        this.defenseDuration = 0;
        this.isDefending = false;
    }
}

// 初始化游戏
window.onload = function() {
    new Game();
};