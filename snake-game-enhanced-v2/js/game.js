// 游戏核心逻辑文件

// 游戏元素引用
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const statusMessageElement = document.getElementById('statusMessage');

// 游戏配置
const GAME_CONFIG = {
    gridSize: 20,
    initialSpeed: 150,
    speedIncrement: 10,
    foodValue: 10,
    levelThreshold: 50,
    maxSpeed: 50
};

// 游戏状态变量
let isGameRunning = false;
let isPaused = false;
let isCountingDown = false;
let score = 0;
let level = 1;
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let gameSpeed = GAME_CONFIG.initialSpeed;
let growSnake = 0;
let lastTime = 0;

// 初始化游戏
function initGame() {
    // 设置画布尺寸
    canvas.width = canvas.height = GAME_CONFIG.gridSize * 20;
    
    resetGame();
    
    // 添加键盘事件监听
    document.addEventListener('keydown', handleKeyDown);
    
    // 初始化颜色选择器
    initColorPicker();
    
    displayStatus('按空格键或点击开始按钮开始游戏');
}

// 重置游戏
function resetGame() {
    // 重置蛇的位置和长度
    const center = Math.floor(canvas.width / GAME_CONFIG.gridSize / 2);
    snake = [
        { x: center, y: center },
        { x: center - 1, y: center },
        { x: center - 2, y: center }
    ];
    
    // 重置游戏状态
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    level = 1;
    gameSpeed = GAME_CONFIG.initialSpeed;
    growSnake = 0;
    isGameRunning = false;
    isPaused = false;
    
    // 生成食物
    generateFood();
    
    // 更新UI
    updateScore();
    updateLevel();
    drawGame();
    

}

// 开始游戏
// 开始倒计时
function startCountdown() {
    isCountingDown = true;
    let countdown = 3;
    
    // 显示初始倒计时
    displayStatus(countdown.toString());
    
    // 设置倒计时定时器
    const countdownInterval = setInterval(() => {
        countdown--;
        
        if (countdown > 0) {
            // 显示剩余倒计时
            displayStatus(countdown.toString());
            // 播放倒计时音效（如果有）
            try {
                playSound('countdown');
            } catch (error) {
                console.error('播放倒计时音效失败:', error);
            }
        } else {
            // 倒计时结束
            clearInterval(countdownInterval);
            isCountingDown = false;
            
            // 真正开始游戏
            isGameRunning = true;
            lastTime = performance.now();
            
            // 播放游戏开始音效
            try {
                playSound('gameStart');
            } catch (error) {
                console.error('播放游戏开始音效失败:', error);
            }
            displayStatus('游戏开始！');
        }
    }, 1000);
}

function startGame() {
    if (!isGameRunning && !isPaused && !isCountingDown) {
        resetGame();
        
        isPaused = false;
        
        // 开始倒计时
        startCountdown();
        
        // 启动游戏循环
        gameLoop();
    } else if (isPaused) {
        // 如果是暂停状态，直接恢复游戏
        isPaused = false;
        displayStatus('继续游戏');
        lastTime = performance.now();
    }
}

// 暂停游戏
function pauseGame() {
    if (isGameRunning && !isPaused) {
        isPaused = true;
        try {
            playSound('pause');
        } catch (error) {
            console.error('播放暂停音效失败:', error);
        }
        displayStatus('游戏暂停');
    } else if (isPaused) {
        isPaused = false;
        try {
            playSound('resume');
        } catch (error) {
            console.error('播放恢复游戏音效失败:', error);
        }
        displayStatus('继续游戏');
        // 恢复游戏循环
        lastTime = performance.now();
        gameLoop();
    }
}

// 游戏循环
function gameLoop(timestamp = performance.now()) {
    // 允许在倒计时状态下继续执行，以便显示倒计时
    if (!isGameRunning && !isCountingDown) return;
    
    // 只有在未暂停且未倒计时状态下才执行游戏逻辑更新
    if (!isPaused && !isCountingDown && isGameRunning) {
        // 计算经过的时间
        const elapsed = timestamp - lastTime;
        
        if (elapsed >= gameSpeed) {
            // 更新游戏状态
            updateGame();
            lastTime = timestamp;
        }
    }
    
    // 无论是否暂停，都继续请求下一帧，确保游戏循环不中断
    requestAnimationFrame(gameLoop);
}

// 更新游戏状态
function updateGame() {
    // 更新方向
    direction = nextDirection;
    
    // 获取蛇头位置
    const head = { x: snake[0].x, y: snake[0].y };
    
    // 根据方向移动蛇头
    switch (direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // 检查碰撞
    if (checkCollision(head)) {
        gameOver();
        return;
    }
    
    // 移除了50轮限制，游戏可以无限期运行
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        try {
            playSound('eat');
        } catch (error) {
            console.error('播放吃食物音效失败:', error);
        }
        score += GAME_CONFIG.foodValue;
        updateScore();
        generateFood();
        growSnake += 2;
        
        // 检查是否升级
        if (score >= level * GAME_CONFIG.levelThreshold) {
            levelUp();
        }
        // 吃到食物后继续执行，不返回
    }
    
    // 添加新头部
    snake.unshift(head);
    
    // 移除尾部（除非需要增长）
    if (growSnake > 0) {
        growSnake--;
    } else {
        snake.pop();
    }
    
    // 绘制游戏
    drawGame();
}

// 检查碰撞
function checkCollision(head) {
    // 检查边界碰撞
    if (head.x < 0 || head.x >= canvas.width / GAME_CONFIG.gridSize ||
        head.y < 0 || head.y >= canvas.height / GAME_CONFIG.gridSize) {
        return true;
    }
    
    // 检查自身碰撞
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 生成食物
function generateFood() {
    let newFood;
    let isFoodOnSnake;
    
    do {
        isFoodOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * (canvas.width / GAME_CONFIG.gridSize)),
            y: Math.floor(Math.random() * (canvas.height / GAME_CONFIG.gridSize))
        };
        
        // 检查食物是否生成在蛇身上
        for (const segment of snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                isFoodOnSnake = true;
                break;
            }
        }
    } while (isFoodOnSnake);
    
    food = newFood;
}

// 升级
function levelUp() {
    level++;
    updateLevel();
    
    // 增加游戏速度，但不超过最大速度
    gameSpeed = Math.max(GAME_CONFIG.maxSpeed, gameSpeed - GAME_CONFIG.speedIncrement);
    
    try {
        playSound('levelUp');
    } catch (error) {
        console.error('播放升级音效失败:', error);
    }
    displayStatus(`升级！当前等级: ${level}`);
    
    // 保存游戏状态
    saveGameState();
}

// 游戏结束
function gameOver() {
    isGameRunning = false;
    
    try {
        playSound('gameOver');
    } catch (error) {
        console.error('播放游戏结束音效失败:', error);
    }
    displayStatus(`游戏结束！最终分数: ${score}`);
    
    // 保存最高分
    saveHighScore();
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    drawSnake();
    
    // 绘制食物
    drawFood();
}

// 绘制蛇
function drawSnake() {
    snake.forEach((segment, index) => {
        // 获取颜色
        const isHead = index === 0;
        const fillColor = isHead ? getComputedStyle(document.documentElement).getPropertyValue('--snake-head-color') : 
                                  getComputedStyle(document.documentElement).getPropertyValue('--snake-body-color');
        const borderColor = getComputedStyle(document.documentElement).getPropertyValue('--snake-border-color');
        
        // 绘制蛇段
        ctx.fillStyle = fillColor.trim();
        ctx.strokeStyle = borderColor.trim();
        ctx.lineWidth = 1;
        
        ctx.fillRect(
            segment.x * GAME_CONFIG.gridSize,
            segment.y * GAME_CONFIG.gridSize,
            GAME_CONFIG.gridSize,
            GAME_CONFIG.gridSize
        );
        
        ctx.strokeRect(
            segment.x * GAME_CONFIG.gridSize,
            segment.y * GAME_CONFIG.gridSize,
            GAME_CONFIG.gridSize,
            GAME_CONFIG.gridSize
        );
    });
}

// 绘制食物
function drawFood() {
    const foodColor = getComputedStyle(document.documentElement).getPropertyValue('--food-color').trim();
    
    ctx.fillStyle = foodColor;
    ctx.fillRect(
        food.x * GAME_CONFIG.gridSize,
        food.y * GAME_CONFIG.gridSize,
        GAME_CONFIG.gridSize,
        GAME_CONFIG.gridSize
    );
    
    // 添加食物内部图案
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(
        food.x * GAME_CONFIG.gridSize + GAME_CONFIG.gridSize / 2,
        food.y * GAME_CONFIG.gridSize + GAME_CONFIG.gridSize / 2,
        GAME_CONFIG.gridSize / 4,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// 处理键盘事件
function handleKeyDown(event) {
    const key = event.key;
    
    // 游戏控制
    switch (key) {
        case ' ':
        case 'Enter':
            event.preventDefault();
            if (!isGameRunning) {
                startGame();
            } else {
                pauseGame();
            }
            break;
        
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction !== 'down') {
                nextDirection = 'up';
            }
            break;
        
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction !== 'up') {
                nextDirection = 'down';
            }
            break;
        
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction !== 'right') {
                nextDirection = 'left';
            }
            break;
        
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction !== 'left') {
                nextDirection = 'right';
            }
            break;
        
        case 'Escape':
            if (isGameRunning) {
                pauseGame();
            }
            break;
    }
}

// 更新分数显示
function updateScore() {
    scoreElement.textContent = score;
}

// 更新等级显示
function updateLevel() {
    levelElement.textContent = level;
}

// 显示状态消息
function displayStatus(message) {
    statusMessageElement.textContent = message;
    
    // 添加短暂的高亮效果
    statusMessageElement.classList.add('highlight');
    setTimeout(() => {
        statusMessageElement.classList.remove('highlight');
    }, 1000);
}

// 保存游戏状态
function saveGameState() {
    try {
        const gameState = {
            score,
            level,
            snake,
            food,
            direction,
            gameSpeed,
            timestamp: Date.now()
        };
        localStorage.setItem('snakeGameState', JSON.stringify(gameState));
    } catch (error) {
        console.error('保存游戏状态失败:', error);
    }
}

// 加载游戏状态
function loadGameState() {
    try {
        const savedState = localStorage.getItem('snakeGameState');
        if (savedState) {
            const gameState = JSON.parse(savedState);
            
            // 检查状态是否过期（超过1小时）
            if (Date.now() - gameState.timestamp < 3600000) {
                score = gameState.score;
                level = gameState.level;
                snake = gameState.snake;
                food = gameState.food;
                direction = gameState.direction;
                nextDirection = gameState.direction;
                gameSpeed = gameState.gameSpeed;
                
                updateScore();
                updateLevel();
                drawGame();
                
                return true;
            }
        }
    } catch (error) {
        console.error('加载游戏状态失败:', error);
    }
    
    return false;
}

// 保存最高分
function saveHighScore() {
    try {
        const savedHighScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
        if (score > savedHighScore) {
            localStorage.setItem('snakeHighScore', score.toString());
        }
    } catch (error) {
        console.error('保存最高分失败:', error);
    }
}

// 清除游戏数据
function clearGameData() {
    try {
        localStorage.removeItem('snakeHighScore');
        localStorage.removeItem('snakeGameState');
        displayStatus('游戏数据已清除');
        playSound('clear');
    } catch (error) {
        console.error('清除游戏数据失败:', error);
        displayStatus('清除数据失败');
    }
}

// 导出游戏控制函数，供外部使用
window.snakeGame = {
    init: initGame,
    start: startGame,
    pause: pauseGame,
    reset: resetGame,
    clearData: clearGameData
};

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', initGame);