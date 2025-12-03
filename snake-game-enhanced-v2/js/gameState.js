// 游戏状态管理文件

// 游戏状态管理类
class GameStateManager {
    constructor() {
        this.highScore = 0;
        this.currentScore = 0;
        this.currentLevel = 1;
        this.isSoundEnabled = true;
        this.isNewHighScore = false;
        this.lastSaveTime = 0;
        this.autoSaveInterval = 30000; // 30秒自动保存一次
    }
    
    // 初始化游戏状态
    init() {
        console.log('初始化游戏状态管理...');
        
        // 加载保存的游戏设置
        this.loadSettings();
        
        // 加载历史最高分
        this.loadHighScore();
        
        // 初始化UI显示
        this.updateHighScoreDisplay();
        
        // 设置自动保存
        this.setupAutoSave();
        
        console.log('游戏状态管理初始化完成');
    }
    
    // 加载游戏设置
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('snakeGameSettings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                this.isSoundEnabled = settings.isSoundEnabled !== undefined ? settings.isSoundEnabled : true;
                
                // 应用声音设置
                this.applySoundSettings();
            }
        } catch (error) {
            console.error('加载游戏设置失败:', error);
        }
    }
    
    // 保存游戏设置
    saveSettings() {
        try {
            const settings = {
                isSoundEnabled: this.isSoundEnabled,
                savedAt: new Date().toISOString()
            };
            localStorage.setItem('snakeGameSettings', JSON.stringify(settings));
        } catch (error) {
            console.error('保存游戏设置失败:', error);
        }
    }
    
    // 应用声音设置
    applySoundSettings() {
        // 发送消息给sound.js模块
        if (window.soundManager) {
            window.soundManager.setSoundEnabled(this.isSoundEnabled);
        }
        
        // 更新声音控制UI
        this.updateSoundControlUI();
    }
    
    // 加载历史最高分
    loadHighScore() {
        try {
            const savedHighScore = localStorage.getItem('snakeHighScore');
            if (savedHighScore) {
                this.highScore = parseInt(savedHighScore);
            }
        } catch (error) {
            console.error('加载最高分失败:', error);
        }
    }
    
    // 更新最高分
    updateHighScore(newScore) {
        this.currentScore = newScore;
        this.isNewHighScore = false;
        
        if (newScore > this.highScore) {
            this.highScore = newScore;
            this.isNewHighScore = true;
            
            // 保存新的最高分
            this.saveHighScore();
            
            // 显示新最高分提示
            this.showNewHighScoreMessage();
        }
        
        // 更新UI显示
        this.updateHighScoreDisplay();
        
        return this.isNewHighScore;
    }
    
    // 保存最高分
    saveHighScore() {
        try {
            localStorage.setItem('snakeHighScore', this.highScore.toString());
        } catch (error) {
            console.error('保存最高分失败:', error);
        }
    }
    
    // 更新最高分显示
    updateHighScoreDisplay() {
        const highScoreElement = document.getElementById('highScore');
        if (highScoreElement) {
            highScoreElement.textContent = this.highScore;
        }
        
        // 如果有新的最高分，添加高亮效果
        if (this.isNewHighScore) {
            if (highScoreElement) {
                highScoreElement.classList.add('new-high-score');
                setTimeout(() => {
                    highScoreElement.classList.remove('new-high-score');
                }, 3000);
            }
        }
    }
    
    // 显示新最高分提示
    showNewHighScoreMessage() {
        const statusMessageElement = document.getElementById('statusMessage');
        if (statusMessageElement) {
            statusMessageElement.textContent = '新的最高分！恭喜你！';
            statusMessageElement.classList.add('highlight', 'success');
            
            setTimeout(() => {
                statusMessageElement.classList.remove('highlight', 'success');
            }, 3000);
        }
    }
    
    // 保存游戏状态
    saveGameState(gameState) {
        try {
            // 确保参数有效
            if (!gameState) {
                console.error('保存游戏状态失败: 无效的游戏状态参数');
                return false;
            }
            
            const state = {
                score: gameState.score || 0,
                level: gameState.level || 1,
                snake: gameState.snake || [],
                food: gameState.food || {},
                direction: gameState.direction || 'right',
                gameSpeed: gameState.gameSpeed || 150,
                timestamp: Date.now()
            };
            
            localStorage.setItem('snakeGameState', JSON.stringify(state));
            this.lastSaveTime = Date.now();
            
            console.log('游戏状态已保存');
            return true;
        } catch (error) {
            console.error('保存游戏状态失败:', error);
            return false;
        }
    }
    
    // 加载游戏状态
    loadGameState() {
        try {
            const savedState = localStorage.getItem('snakeGameState');
            if (!savedState) {
                return null;
            }
            
            const gameState = JSON.parse(savedState);
            
            // 检查状态是否有效
            if (!this.isValidGameState(gameState)) {
                console.warn('加载的游戏状态无效');
                return null;
            }
            
            // 检查状态是否过期（超过1小时）
            const timeNow = Date.now();
            const stateAge = timeNow - gameState.timestamp;
            const maxStateAge = 3600000; // 1小时
            
            if (stateAge > maxStateAge) {
                console.log('游戏状态已过期');
                return null;
            }
            
            console.log('游戏状态已加载');
            return gameState;
        } catch (error) {
            console.error('加载游戏状态失败:', error);
            return null;
        }
    }
    
    // 验证游戏状态是否有效
    isValidGameState(gameState) {
        if (!gameState || typeof gameState !== 'object') {
            return false;
        }
        
        // 检查必要的字段
        const requiredFields = ['score', 'level', 'snake', 'food', 'direction', 'gameSpeed', 'timestamp'];
        for (const field of requiredFields) {
            if (!(field in gameState)) {
                return false;
            }
        }
        
        // 检查蛇的数据结构
        if (!Array.isArray(gameState.snake) || gameState.snake.length < 3) {
            return false;
        }
        
        // 检查食物的数据结构
        if (typeof gameState.food !== 'object' || !('x' in gameState.food) || !('y' in gameState.food)) {
            return false;
        }
        
        return true;
    }
    
    // 清除游戏数据
    clearGameData() {
        try {
            // 清除所有游戏相关数据
            localStorage.removeItem('snakeHighScore');
            localStorage.removeItem('snakeGameState');
            localStorage.removeItem('snakeGameSettings');
            
            // 重置状态
            this.highScore = 0;
            this.isNewHighScore = false;
            
            // 更新UI
            this.updateHighScoreDisplay();
            
            console.log('游戏数据已清除');
            return true;
        } catch (error) {
            console.error('清除游戏数据失败:', error);
            return false;
        }
    }
    
    // 设置自动保存
    setupAutoSave() {
        // 定期自动保存设置和状态
        setInterval(() => {
            this.saveSettings();
        }, this.autoSaveInterval);
    }
    
    // 切换声音开关
    toggleSound() {
        this.isSoundEnabled = !this.isSoundEnabled;
        
        // 保存设置
        this.saveSettings();
        
        // 应用设置
        this.applySoundSettings();
        
        return this.isSoundEnabled;
    }
    
    // 更新声音控制UI
    updateSoundControlUI() {
        const soundToggleButton = document.getElementById('sound-toggle');
        if (soundToggleButton) {
            soundToggleButton.textContent = this.isSoundEnabled ? '🔊 关闭声音' : '🔇 开启声音';
            soundToggleButton.title = this.isSoundEnabled ? '关闭游戏声音' : '开启游戏声音';
        }
    }
    
    // 获取游戏统计信息
    getStats() {
        return {
            highScore: this.highScore,
            currentScore: this.currentScore,
            currentLevel: this.currentLevel,
            isSoundEnabled: this.isSoundEnabled,
            isNewHighScore: this.isNewHighScore,
            lastSaveTime: this.lastSaveTime
        };
    }
    
    // 导出游戏数据（用于备份）
    exportGameData() {
        try {
            const gameData = {
                highScore: this.highScore,
                settings: {
                    isSoundEnabled: this.isSoundEnabled
                },
                exportDate: new Date().toISOString()
            };
            
            return JSON.stringify(gameData, null, 2);
        } catch (error) {
            console.error('导出游戏数据失败:', error);
            return null;
        }
    }
    
    // 导入游戏数据（用于恢复）
    importGameData(jsonData) {
        try {
            const gameData = JSON.parse(jsonData);
            
            // 验证导入的数据
            if (gameData.highScore !== undefined) {
                this.highScore = parseInt(gameData.highScore) || 0;
                this.saveHighScore();
            }
            
            if (gameData.settings && gameData.settings.isSoundEnabled !== undefined) {
                this.isSoundEnabled = gameData.settings.isSoundEnabled;
                this.saveSettings();
                this.applySoundSettings();
            }
            
            // 更新UI
            this.updateHighScoreDisplay();
            
            return true;
        } catch (error) {
            console.error('导入游戏数据失败:', error);
            return false;
        }
    }
    
    // 清除过期数据
    clearExpiredData() {
        try {
            // 检查并清除过期的游戏状态
            const savedState = localStorage.getItem('snakeGameState');
            if (savedState) {
                const gameState = JSON.parse(savedState);
                const timeNow = Date.now();
                const stateAge = timeNow - gameState.timestamp;
                const maxStateAge = 3600000; // 1小时
                
                if (stateAge > maxStateAge) {
                    localStorage.removeItem('snakeGameState');
                    console.log('已清除过期的游戏状态');
                }
            }
        } catch (error) {
            console.error('清除过期数据失败:', error);
        }
    }
}

// 创建游戏状态管理器实例
const gameStateManager = new GameStateManager();

// 初始化游戏状态显示
function initGameStateDisplay() {
    console.log('初始化游戏状态显示...');
    
    // 创建最高分显示元素（如果不存在）
    const scoreContainer = document.getElementById('score-container');
    if (scoreContainer && !document.getElementById('high-score-container')) {
        const highScoreContainer = document.createElement('div');
        highScoreContainer.id = 'high-score-container';
        highScoreContainer.className = 'score-item';
        highScoreContainer.innerHTML = `
            <span class="score-label">最高分:</span>
            <span id="highScore" class="score-value">0</span>
        `;
        
        // 插入到当前分数之后
        const currentScoreContainer = document.getElementById('current-score-container');
        if (currentScoreContainer) {
            currentScoreContainer.after(highScoreContainer);
        } else {
            scoreContainer.appendChild(highScoreContainer);
        }
    }
    
    // 创建声音控制按钮（如果不存在）
    createSoundToggleButton();
    
    // 检查并清除过期数据
    gameStateManager.clearExpiredData();
    
    console.log('游戏状态显示初始化完成');
}

// 创建声音控制按钮
function createSoundToggleButton() {
    const controlButtons = document.querySelector('.control-buttons');
    if (controlButtons && !document.getElementById('sound-toggle')) {
        const soundToggleButton = document.createElement('button');
        soundToggleButton.id = 'sound-toggle';
        soundToggleButton.className = 'control-button sound-button';
        soundToggleButton.textContent = gameStateManager.isSoundEnabled ? '🔊 关闭声音' : '🔇 开启声音';
        soundToggleButton.title = gameStateManager.isSoundEnabled ? '关闭游戏声音' : '开启游戏声音';
        
        // 添加点击事件
        soundToggleButton.addEventListener('click', () => {
            gameStateManager.toggleSound();
        });
        
        // 添加到控制按钮区域
        controlButtons.appendChild(soundToggleButton);
    }
}

// 更新最高分
function updateHighScore(score) {
    return gameStateManager.updateHighScore(score);
}

// 清除游戏数据
function clearAllGameData() {
    // 显示确认对话框
    if (confirm('确定要清除所有游戏数据吗？这将删除您的最高分记录和游戏设置。')) {
        const success = gameStateManager.clearGameData();
        
        // 显示操作结果
        if (success) {
            showStatusMessage('游戏数据已清除', 'info');
        } else {
            showStatusMessage('清除游戏数据失败', 'error');
        }
        
        return success;
    }
    
    return false;
}

// 显示状态消息
function showStatusMessage(message, type = 'info') {
    const statusMessageElement = document.getElementById('statusMessage');
    if (statusMessageElement) {
        statusMessageElement.textContent = message;
        
        // 移除所有类型类
        statusMessageElement.classList.remove('info', 'success', 'warning', 'error');
        
        // 添加当前类型类
        statusMessageElement.classList.add(type);
        
        // 添加高亮效果
        statusMessageElement.classList.add('highlight');
        
        // 设置自动隐藏
        setTimeout(() => {
            statusMessageElement.classList.remove('highlight', type);
        }, 3000);
    } else {
        // 如果没有状态消息元素，使用控制台
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}

// 更新速度显示（如果需要）
function updateSpeedDisplay(level) {
    const speedElement = document.getElementById('game-speed');
    if (speedElement) {
        const baseSpeed = 150;
        const speedDecrement = 10;
        const currentSpeed = Math.max(50, baseSpeed - (level - 1) * speedDecrement);
        const speedPercentage = Math.round((1 - (currentSpeed - 50) / (baseSpeed - 50)) * 100);
        
        speedElement.textContent = `${speedPercentage}%`;
    }
}

// 导出函数到window对象，供其他模块使用
window.gameStateManager = gameStateManager;
window.initGameStateDisplay = initGameStateDisplay;
window.updateHighScore = updateHighScore;
window.clearAllGameData = clearAllGameData;
window.showStatusMessage = showStatusMessage;
window.updateSpeedDisplay = updateSpeedDisplay;

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        gameStateManager.init();
    });
} else {
    // 页面已经加载完成
    gameStateManager.init();
}