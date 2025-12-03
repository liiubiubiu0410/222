// 颜色选择器功能实现

/**
 * 初始化颜色选择器
 * 设置事件监听器，实现按钮颜色的动态修改
 */
function initColorPicker() {
    // 为每个按钮创建颜色选择器
    createColorPickerForButton('start-btn', '#27ae60');
    createColorPickerForButton('pause-btn', '#f39c12');
    createColorPickerForButton('reset-btn', '#e74c3c');
    createColorPickerForButton('clear-data-btn', '#e74c3c');
    
    // 为游戏元素设置颜色选择器事件监听（HTML中已存在，只需要添加事件监听）
    setupExistingGameElementColorPickers();
}

/**
 * 为HTML中已存在的游戏元素颜色选择器添加事件监听器
 */
function setupExistingGameElementColorPickers() {
    // HTML中的颜色选择器ID与我们使用的CSS变量名不完全一致，需要映射
    const colorPickerMap = {
        'snakeHeadColor': 'snake-head-color',
        'snakeBodyColor': 'snake-body-color',
        'snakeBorderColor': 'snake-border-color',
        'foodColor': 'food-color',
        'foodInnerColor': 'food-inner-color'
    };
    
    // 为每个已存在的颜色选择器添加事件监听器
    for (const [inputId, cssVarName] of Object.entries(colorPickerMap)) {
        const colorInput = document.getElementById(inputId);
        if (colorInput) {
            // 确保初始颜色正确设置
            updateGameElementColor(cssVarName, colorInput.value);
            // 添加事件监听器
            colorInput.addEventListener('input', function() {
                updateGameElementColor(cssVarName, this.value);
            });
        }
    }
}

/**
 * 为指定按钮创建颜色选择器
 * @param {string} buttonId - 按钮ID
 * @param {string} initialColor - 初始颜色值
 */
function createColorPickerForButton(buttonId, initialColor) {
    // 创建颜色选择器容器
    const colorPickerContainer = document.createElement('div');
    colorPickerContainer.className = 'color-picker-item';
    
    // 创建标签
    const label = document.createElement('label');
    label.textContent = getButtonDisplayName(buttonId);
    label.setAttribute('for', `${buttonId}-color`);
    
    // 创建颜色输入
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.id = `${buttonId}-color`;
    colorInput.value = initialColor;
    
    // 添加事件监听器
    colorInput.addEventListener('input', function() {
        updateButtonColor(buttonId, this.value);
    });
    
    // 组装颜色选择器项
    colorPickerContainer.appendChild(label);
    colorPickerContainer.appendChild(colorInput);
    
    // 将颜色选择器项添加到颜色选择器容器
    const colorPicker = document.querySelector('.color-picker');
    if (colorPicker) {
        colorPicker.appendChild(colorPickerContainer);
    }
}

/**
 * 获取按钮的显示名称
 * @param {string} buttonId - 按钮ID
 * @returns {string} 按钮的显示名称
 */
function getButtonDisplayName(buttonId) {
    const displayNames = {
        'start-btn': '开始游戏',
        'pause-btn': '暂停游戏',
        'reset-btn': '重置游戏',
        'clear-data-btn': '清除数据'
    };
    
    return displayNames[buttonId] || buttonId;
}

/**
 * 更新按钮颜色
 * @param {string} buttonId - 按钮ID
 * @param {string} color - 新颜色值
 */
function updateButtonColor(buttonId, color) {
    // 更新CSS变量
    const root = document.documentElement;
    root.style.setProperty(`--${buttonId}-color`, color);
    
    // 计算并更新悬停颜色（稍微暗一点的颜色）
    const hoverColor = adjustBrightness(color, -15);
    root.style.setProperty(`--${buttonId}-hover`, hoverColor);
    
    // 如果是清除数据按钮，同时更新其颜色（因为它与重置按钮共享颜色）
    if (buttonId === 'reset-btn') {
        root.style.setProperty('--clear-data-btn-color', color);
        root.style.setProperty('--clear-data-btn-hover', hoverColor);
    }
}

/**
 * 为游戏元素创建颜色选择器（保留此函数以备将来扩展使用）
 * @param {string} cssVarName - CSS变量名
 * @param {string} displayName - 显示名称
 * @param {string} initialColor - 初始颜色值
 */
function createGameElementColorPicker(cssVarName, displayName, initialColor) {
    // 检查是否已存在对应的颜色选择器，如果不存在再创建
    const existingInputId = cssVarName.split('-').map((part, index) => 
        index === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)
    ).join('');
    
    // 如果已存在，则直接返回
    if (document.getElementById(existingInputId)) {
        return;
    }
    
    // 创建颜色选择器容器
    const colorPickerContainer = document.createElement('div');
    colorPickerContainer.className = 'color-picker-item';
    
    // 创建标签
    const label = document.createElement('label');
    label.textContent = displayName;
    label.setAttribute('for', existingInputId);
    
    // 创建颜色输入
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.id = existingInputId;
    colorInput.value = initialColor;
    
    // 添加事件监听器
    colorInput.addEventListener('input', function() {
        updateGameElementColor(cssVarName, this.value);
    });
    
    // 组装颜色选择器项
    colorPickerContainer.appendChild(label);
    colorPickerContainer.appendChild(colorInput);
    
    // 将颜色选择器项添加到颜色选择器容器
    const colorPicker = document.querySelector('.color-picker');
    if (colorPicker) {
        colorPicker.appendChild(colorPickerContainer);
    }
}

/**
 * 更新游戏元素颜色
 * @param {string} cssVarName - CSS变量名
 * @param {string} color - 新颜色值
 */
function updateGameElementColor(cssVarName, color) {
    // 更新CSS变量
    const root = document.documentElement;
    root.style.setProperty(`--${cssVarName}`, color);
    
    // 如果游戏正在运行，重新绘制游戏画面以显示新颜色
    if (typeof gameLoop !== 'undefined' && gameLoop !== null) {
        clearCanvas();
        drawSnake();
        drawFood();
    }
}

/**
 * 调整颜色亮度
 * @param {string} hex - 十六进制颜色值
 * @param {number} percent - 亮度调整百分比 (-100 到 100)
 * @returns {string} 调整后的十六进制颜色值
 */
function adjustBrightness(hex, percent) {
    // 移除#号
    hex = hex.replace(/^#/, '');
    
    // 将十六进制转换为RGB
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // 调整亮度
    const adjustValue = Math.floor(2.55 * percent);
    const newR = Math.max(0, Math.min(255, r + adjustValue));
    const newG = Math.max(0, Math.min(255, g + adjustValue));
    const newB = Math.max(0, Math.min(255, b + adjustValue));
    
    // 将调整后的RGB转换回十六进制
    const toHex = (c) => {
        const hex = c.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    
    return '#' + toHex(newR) + toHex(newG) + toHex(newB);
}

/**
 * 在页面加载完成后初始化颜色选择器
 */
window.addEventListener('DOMContentLoaded', function() {
    // 检查是否存在颜色选择器容器，如果不存在则创建
    let colorPicker = document.querySelector('.color-picker');
    
    if (!colorPicker) {
        colorPicker = document.createElement('div');
        colorPicker.className = 'color-picker';
        
        // 创建标题
        const title = document.createElement('h3');
        title.textContent = '自定义按钮颜色';
        colorPicker.appendChild(title);
        
        // 将颜色选择器添加到游戏主区域
        const gameMain = document.querySelector('.game-main');
        if (gameMain) {
            // 找到控制按钮区域，将颜色选择器插入到其后面
            const controls = document.querySelector('.controls');
            if (controls && controls.parentNode === gameMain) {
                gameMain.insertBefore(colorPicker, controls.nextSibling);
            } else {
                gameMain.appendChild(colorPicker);
            }
        }
    }
    
    // 初始化颜色选择器
    initColorPicker();
});