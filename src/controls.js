/**
 * Input handling for keyboard and touch interactions
 * Manages game controls and accessibility features
 */

class GameControls {
    constructor(game, grid) {
        this.game = game;
        this.grid = grid;
        
        this.keyboardEnabled = true;
        this.touchEnabled = true;
        
        this.initializeControls();
        this.setupEventListeners();
    }
    
    /**
     * Initialize control system
     */
    initializeControls() {
        // Enable focus on grid container for keyboard navigation
        this.grid.container.setAttribute('tabindex', '0');
        this.grid.container.setAttribute('role', 'application');
        this.grid.container.setAttribute('aria-label', '두더지 잡기 게임 그리드');
    }
    
    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        this.setupKeyboardControls();
        this.setupMouseControls();
        this.setupTouchControls();
        this.setupGamepadControls();
    }
    
    /**
     * Setup keyboard event handlers
     */
    setupKeyboardControls() {
        // Grid navigation and interaction
        this.grid.container.addEventListener('keydown', (event) => {
            if (!this.keyboardEnabled) return;
            
            const handled = this.handleKeyboardInput(event);
            if (handled) {
                event.preventDefault();
            }
        });
        
        // Global game controls
        document.addEventListener('keydown', (event) => {
            if (event.target.closest('.game-grid')) return; // Let grid handle it
            
            const handled = this.handleGlobalKeyboard(event);
            if (handled) {
                event.preventDefault();
            }
        });
        
        // Focus management
        this.grid.container.addEventListener('focus', () => {
            if (this.grid.getFocusedCell() === null) {
                this.grid.focusCell(0);
            }
        });
    }
    
    /**
     * Handle keyboard input for grid navigation
     * @param {KeyboardEvent} event - Keyboard event
     * @returns {boolean} True if event was handled
     */
    handleKeyboardInput(event) {
        const key = event.key;
        
        // Navigation keys
        switch (key) {
            case 'ArrowUp':
                return this.grid.navigateFocus('up');
            
            case 'ArrowDown':
                return this.grid.navigateFocus('down');
                
            case 'ArrowLeft':
                return this.grid.navigateFocus('left');
                
            case 'ArrowRight':
                return this.grid.navigateFocus('right');
                
            case ' ':
            case 'Enter':
                return this.handleCellActivation();
                
            case 'Escape':
                this.grid.clearFocus();
                return true;
                
            default:
                return false;
        }
    }
    
    /**
     * Handle global keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     * @returns {boolean} True if event was handled
     */
    handleGlobalKeyboard(event) {
        const key = event.key.toLowerCase();
        
        // Game control shortcuts
        switch (key) {
            case 's':
                if (event.ctrlKey || event.metaKey) return false; // Don't override save
                return this.toggleGame();
                
            case 'r':
                if (event.ctrlKey || event.metaKey) return false; // Don't override refresh
                return this.restartGame();
                
            case 'm':
                return this.toggleSound();
                
            case 'p':
                return this.togglePause();
                
            case '1':
            case '2':
            case '3':
                return this.changeDifficulty(parseInt(key));
                
            default:
                return false;
        }
    }
    
    /**
     * Setup mouse event handlers
     */
    setupMouseControls() {
        // Cell clicks
        this.grid.container.addEventListener('click', (event) => {
            const cell = event.target.closest('.game-cell');
            if (!cell) return;
            
            const cellId = parseInt(cell.dataset.cellId);
            this.handleCellClick(cellId);
            
            // Set focus for accessibility
            this.grid.focusCell(cellId);
        });
        
        // Prevent context menu on game area
        this.grid.container.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });
    }
    
    /**
     * Setup touch event handlers for mobile
     */
    setupTouchControls() {
        if (!this.touchEnabled) return;
        
        let touchStarted = false;
        
        this.grid.container.addEventListener('touchstart', (event) => {
            touchStarted = true;
            event.preventDefault(); // Prevent scrolling
        }, { passive: false });
        
        this.grid.container.addEventListener('touchend', (event) => {
            if (!touchStarted) return;
            touchStarted = false;
            
            const touch = event.changedTouches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            const cell = element?.closest('.game-cell');
            
            if (cell) {
                const cellId = parseInt(cell.dataset.cellId);
                this.handleCellClick(cellId);
            }
            
            event.preventDefault();
        }, { passive: false });
        
        // Prevent touch scrolling on game area
        this.grid.container.addEventListener('touchmove', (event) => {
            event.preventDefault();
        }, { passive: false });
    }
    
    /**
     * Setup basic gamepad support
     */
    setupGamepadControls() {
        let gamepadIndex = -1;
        let lastGamepadState = {};
        
        // Detect gamepad connection
        window.addEventListener('gamepadconnected', (event) => {
            gamepadIndex = event.gamepad.index;
            console.log('Gamepad connected:', event.gamepad.id);
            this.announceToScreenReader('게임패드가 연결되었습니다');
        });
        
        window.addEventListener('gamepaddisconnected', (event) => {
            if (event.gamepad.index === gamepadIndex) {
                gamepadIndex = -1;
                console.log('Gamepad disconnected');
            }
        });
        
        // Gamepad input polling
        const pollGamepad = () => {
            if (gamepadIndex >= 0) {
                const gamepad = navigator.getGamepads()[gamepadIndex];
                if (gamepad) {
                    this.handleGamepadInput(gamepad, lastGamepadState);
                    lastGamepadState = this.getGamepadState(gamepad);
                }
            }
            
            requestAnimationFrame(pollGamepad);
        };
        
        requestAnimationFrame(pollGamepad);
    }
    
    /**
     * Handle gamepad input
     * @param {Gamepad} gamepad - Gamepad object
     * @param {Object} lastState - Previous gamepad state
     */
    handleGamepadInput(gamepad, lastState) {
        // D-pad navigation (buttons 12-15)
        if (this.buttonPressed(gamepad, 12, lastState)) { // Up
            this.grid.navigateFocus('up');
        }
        if (this.buttonPressed(gamepad, 13, lastState)) { // Down
            this.grid.navigateFocus('down');
        }
        if (this.buttonPressed(gamepad, 14, lastState)) { // Left
            this.grid.navigateFocus('left');
        }
        if (this.buttonPressed(gamepad, 15, lastState)) { // Right
            this.grid.navigateFocus('right');
        }
        
        // Action buttons
        if (this.buttonPressed(gamepad, 0, lastState)) { // A button
            this.handleCellActivation();
        }
        
        if (this.buttonPressed(gamepad, 9, lastState)) { // Start button
            this.toggleGame();
        }
    }
    
    /**
     * Check if gamepad button was just pressed
     * @param {Gamepad} gamepad - Current gamepad state
     * @param {number} buttonIndex - Button index
     * @param {Object} lastState - Previous state
     * @returns {boolean} True if button was just pressed
     */
    buttonPressed(gamepad, buttonIndex, lastState) {
        const button = gamepad.buttons[buttonIndex];
        const wasPressed = lastState[buttonIndex] || false;
        const isPressed = button && button.pressed;
        
        return isPressed && !wasPressed;
    }
    
    /**
     * Get current gamepad state snapshot
     * @param {Gamepad} gamepad - Gamepad object
     * @returns {Object} Button state object
     */
    getGamepadState(gamepad) {
        const state = {};
        gamepad.buttons.forEach((button, index) => {
            state[index] = button.pressed;
        });
        return state;
    }
    
    /**
     * Handle cell activation (click/tap/keyboard)
     * @returns {boolean} True if action was handled
     */
    handleCellActivation() {
        const focusedCell = this.grid.getFocusedCell();
        if (focusedCell === null) return false;
        
        return this.handleCellClick(focusedCell);
    }
    
    /**
     * Handle cell interaction
     * @param {number} cellId - Cell index
     * @returns {boolean} True if successful hit
     */
    handleCellClick(cellId) {
        if (!this.game || this.game.state !== window.GAME_STATES.PLAYING) {
            return false;
        }
        
        // Visual feedback
        const hadMole = this.grid.handleCellClick(cellId);
        
        // Game logic
        const hit = this.game.hitMole(cellId);
        
        // Screen reader announcement
        if (hit) {
            this.announceToScreenReader(`두더지 적중! 점수: ${this.game.score}`);
        } else {
            this.announceToScreenReader('빗나감!');
        }
        
        return hit;
    }
    
    /**
     * Toggle game start/pause
     * @returns {boolean} True if action was successful
     */
    toggleGame() {
        if (!this.game) return false;
        
        switch (this.game.state) {
            case window.GAME_STATES.IDLE:
            case window.GAME_STATES.GAME_OVER:
                return this.game.startGame();
            
            case window.GAME_STATES.PLAYING:
                return this.game.pauseGame();
            
            case window.GAME_STATES.PAUSED:
                return this.game.resumeGame();
            
            default:
                return false;
        }
    }
    
    /**
     * Restart the game
     * @returns {boolean} True if action was successful
     */
    restartGame() {
        if (!this.game) return false;
        
        this.game.resetGame();
        this.grid.reset();
        this.announceToScreenReader('게임이 재시작되었습니다');
        
        return true;
    }
    
    /**
     * Toggle pause state
     * @returns {boolean} True if action was successful
     */
    togglePause() {
        if (!this.game) return false;
        
        if (this.game.state === window.GAME_STATES.PLAYING) {
            return this.game.pauseGame();
        } else if (this.game.state === window.GAME_STATES.PAUSED) {
            return this.game.resumeGame();
        }
        
        return false;
    }
    
    /**
     * Toggle sound on/off
     * @returns {boolean} True if action was successful
     */
    toggleSound() {
        if (window.GameAudio) {
            const enabled = window.GameAudio.toggleSound();
            this.announceToScreenReader(enabled ? '사운드 켜짐' : '사운드 꺼짐');
            return true;
        }
        
        return false;
    }
    
    /**
     * Change difficulty level
     * @param {number} level - Difficulty level (1=easy, 2=normal, 3=hard)
     * @returns {boolean} True if action was successful
     */
    changeDifficulty(level) {
        const difficulties = ['easy', 'normal', 'hard'];
        const difficulty = difficulties[level - 1];
        
        if (!difficulty || !this.game) return false;
        
        const success = this.game.setDifficulty(difficulty);
        if (success) {
            this.announceToScreenReader(`난이도 변경: ${difficulty}`);
        }
        
        return success;
    }
    
    /**
     * Announce message to screen readers
     * @param {string} message - Message to announce
     */
    announceToScreenReader(message) {
        const announcer = document.getElementById('sr-announcements');
        if (announcer) {
            announcer.textContent = message;
            
            // Clear after short delay
            setTimeout(() => {
                announcer.textContent = '';
            }, 1000);
        }
    }
    
    /**
     * Enable/disable keyboard controls
     * @param {boolean} enabled - Enable state
     */
    setKeyboardEnabled(enabled) {
        this.keyboardEnabled = enabled;
    }
    
    /**
     * Enable/disable touch controls
     * @param {boolean} enabled - Enable state
     */
    setTouchEnabled(enabled) {
        this.touchEnabled = enabled;
    }
    
    /**
     * Get help text for controls
     * @returns {string} Help text
     */
    getControlsHelp() {
        return `
게임 조작법:
- 마우스/터치: 두더지를 클릭하여 잡기
- 키보드: 방향키로 이동, 스페이스/엔터로 잡기
- 단축키: S(시작/일시정지), R(재시작), M(음소거), P(일시정지), 1-3(난이도)
- 게임패드: D패드로 이동, A버튼으로 잡기, Start버튼으로 시작
        `.trim();
    }
}

// Export GameControls class
window.GameControls = GameControls;