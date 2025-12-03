// 游戏控制相关逻辑文件

// 游戏控制按钮引用
const startButton = document.getElementById('start-btn');
const pauseButton = document.getElementById('pause-btn');
const resetButton = document.getElementById('reset-btn');
const clearDataButton = document.getElementById('clear-data-btn');

// 触摸控制元素引用
const touchControls = document.getElementById('touch-controls');
const touchUp = document.getElementById('touch-up');
const touchDown = document.getElementById('touch-down');
const touchLeft = document.getElementById('touch-left');
const touchRight = document.getElementById('touch-right');

// 初始化控制功能
function initControls() {
    // 添加按钮事件监听
    if (startButton) {
        startButton.addEventListener('click', handleStartGame);
    }
    
    if (pauseButton) {
        pauseButton.addEventListener('click', handlePauseGame);
    }
    
    if (resetButton) {
        resetButton.addEventListener('click', handleResetGame);
    }
    
    if (clearDataButton) {
        clearDataButton.addEventListener('click', handleClearData);
    }
    
    // 初始化触摸控制
    initTouchControls();
    
    // 根据设备类型显示或隐藏触摸控制
    checkDeviceType();
    
    // 窗口大小变化时重新检查设备类型
    window.addEventListener('resize', debounce(checkDeviceType, 300));
    
    console.log('游戏控制初始化完成');
}

// 处理开始游戏按钮点击
function handleStartGame() {
    if (window.snakeGame && typeof window.snakeGame.start === 'function') {
        window.snakeGame.start();
        
        // 更新按钮状态
        updateButtonStates();
    }
}

// 处理暂停游戏按钮点击
function handlePauseGame() {
    if (window.snakeGame && typeof window.snakeGame.pause === 'function') {
        window.snakeGame.pause();
        
        // 更新按钮状态
        updateButtonStates();
    }
}

// 处理重置游戏按钮点击
function handleResetGame() {
    if (window.snakeGame && typeof window.snakeGame.reset === 'function') {
        window.snakeGame.reset();
        
        // 更新按钮状态
        updateButtonStates();
    }
}

// 处理清除数据按钮点击
function handleClearData() {
    // 显示确认对话框
    if (confirm('确定要清除所有游戏数据吗？这将删除您的最高分记录。')) {
        if (window.snakeGame && typeof window.snakeGame.clearData === 'function') {
            window.snakeGame.clearData();
        }
    }
}

// 更新按钮状态
function updateButtonStates() {
    // 这里可以根据游戏状态更新按钮的文本、样式等
    // 由于游戏状态在game.js中管理，这里简化处理
}

// 初始化触摸控制
function initTouchControls() {
    if (!touchControls) return;
    
    // 添加触摸事件监听
    if (touchUp) {
        touchUp.addEventListener('touchstart', (e) => {
            e.preventDefault();
            setDirection('up');
        });
        
        touchUp.addEventListener('mousedown', (e) => {
            e.preventDefault();
            setDirection('up');
        });
    }
    
    if (touchDown) {
        touchDown.addEventListener('touchstart', (e) => {
            e.preventDefault();
            setDirection('down');
        });
        
        touchDown.addEventListener('mousedown', (e) => {
            e.preventDefault();
            setDirection('down');
        });
    }
    
    if (touchLeft) {
        touchLeft.addEventListener('touchstart', (e) => {
            e.preventDefault();
            setDirection('left');
        });
        
        touchLeft.addEventListener('mousedown', (e) => {
            e.preventDefault();
            setDirection('left');
        });
    }
    
    if (touchRight) {
        touchRight.addEventListener('touchstart', (e) => {
            e.preventDefault();
            setDirection('right');
        });
        
        touchRight.addEventListener('mousedown', (e) => {
            e.preventDefault();
            setDirection('right');
        });
    }
    
    // 添加触摸移动处理（可选，用于滑动控制）
    let touchStartX = 0;
    let touchStartY = 0;
    
    document.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1 && !isTouchOnControl(e.touches[0])) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }
    });
    
    document.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && !isTouchOnControl(e.touches[0])) {
            const touchX = e.touches[0].clientX;
            const touchY = e.touches[0].clientY;
            
            const diffX = touchX - touchStartX;
            const diffY = touchY - touchStartY;
            
            // 判断滑动方向（大于20px才认为是有效滑动）
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 20) {
                setDirection(diffX > 0 ? 'right' : 'left');
                touchStartX = touchX;
                touchStartY = touchY;
            } else if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > 20) {
                setDirection(diffY > 0 ? 'down' : 'up');
                touchStartX = touchX;
                touchStartY = touchY;
            }
        }
    }, { passive: false });
}

// 判断触摸是否在控制按钮上
function isTouchOnControl(touch) {
    const controlElements = [touchUp, touchDown, touchLeft, touchRight];
    
    for (const element of controlElements) {
        if (element) {
            const rect = element.getBoundingClientRect();
            if (touch.clientX >= rect.left && touch.clientX <= rect.right &&
                touch.clientY >= rect.top && touch.clientY <= rect.bottom) {
                return true;
            }
        }
    }
    
    return false;
}

// 设置蛇的移动方向
function setDirection(newDirection) {
    // 通过window.snakeGame接口设置方向
    if (window.snakeGame && window.snakeGame.setDirection) {
        window.snakeGame.setDirection(newDirection);
    } else {
        // 直接修改game.js中的方向变量（备用方案）
        if (window.snakeDirection && window.snakeNextDirection) {
            // 防止180度转向
            const oppositeDirections = {
                'up': 'down',
                'down': 'up',
                'left': 'right',
                'right': 'left'
            };
            
            if (oppositeDirections[window.snakeDirection] !== newDirection) {
                window.snakeNextDirection = newDirection;
            }
        }
    }
}

// 检查设备类型并显示/隐藏触摸控制
function checkDeviceType() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isSmallScreen = window.innerWidth < 768;
    
    if (touchControls) {
        if (isMobile || isSmallScreen) {
            touchControls.classList.remove('hidden');
        } else {
            touchControls.classList.add('hidden');
        }
    }
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function() {
        const context = this;
        const args = arguments;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), wait);
    };
}

// 导出控制函数
window.gameControls = {
    init: initControls,
    setDirection: setDirection,
    updateButtonStates: updateButtonStates
};

// 页面加载完成后初始化控制
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initControls);
} else {
    // 页面已经加载完成
    initControls();
}