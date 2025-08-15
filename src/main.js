/**
 * Main application entry point
 * Initializes game components and manages UI updates
 */

class WhacAMoleApp {
    constructor() {
        this.game = null;
        this.grid = null;
        this.controls = null;
        this.audio = null;
        
        this.elements = {};
        this.isInitialized = false;
        
        this.init();
    }
    
    /**
     * Initialize the application
     */
    async init() {
        try {
            // Get DOM elements
            this.setupDOMReferences();
            
            // Initialize systems
            await this.initializeAudio();
            this.initializeGame();
            this.initializeGrid();
            this.initializeControls();
            this.initializeUI();
            
            // Load saved settings
            this.loadSettings();
            
            // Setup event listeners
            this.setupEventListeners();
            
            this.isInitialized = true;
            console.log('Whac-A-Mole app initialized successfully');
            
            // Show initial best score
            this.updateBestScoreDisplay();
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('게임 초기화에 실패했습니다.');
        }
    }
    
    /**
     * Get references to DOM elements
     */
    setupDOMReferences() {
        this.elements = {
            // Game elements
            gameGrid: document.getElementById('game-grid'),
            
            // HUD elements
            currentScore: document.getElementById('current-score'),
            comboCount: document.getElementById('combo-count'),
            timer: document.getElementById('timer'),
            difficultySelect: document.getElementById('difficulty-select'),
            soundToggle: document.getElementById('sound-toggle'),
            
            // Control buttons
            startBtn: document.getElementById('start-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            restartBtn: document.getElementById('restart-btn'),
            
            // Modal elements
            gameModal: document.getElementById('game-modal'),
            modalTitle: document.getElementById('modal-title'),
            finalScore: document.getElementById('final-score'),
            bestScore: document.getElementById('best-score'),
            newRecord: document.getElementById('new-record'),
            playAgainBtn: document.getElementById('play-again-btn'),
            closeModalBtn: document.getElementById('close-modal-btn'),
            
            // Screen reader
            srAnnouncements: document.getElementById('sr-announcements')
        };
        
        // Validate required elements
        const required = ['gameGrid', 'currentScore', 'timer', 'startBtn'];
        for (const key of required) {
            if (!this.elements[key]) {
                throw new Error(`Required element not found: ${key}`);
            }
        }
    }
    
    /**
     * Initialize audio system
     */
    async initializeAudio() {
        if (window.GameAudio) {
            const success = window.GameAudio.initAudio();
            if (success) {
                console.log('Audio system ready');
            } else {
                console.warn('Audio system initialization failed');
            }
        }
    }
    
    /**
     * Initialize game logic
     */
    initializeGame() {
        this.game = new window.WhacAMoleGame();
        
        // Setup game event callbacks
        this.game.on('scoreChange', (score) => this.updateScore(score));
        this.game.on('comboChange', (combo) => this.updateCombo(combo));
        this.game.on('timeChange', (time) => this.updateTimer(time));
        this.game.on('gameStateChange', (state) => this.updateGameState(state));
        this.game.on('moleSpawn', (cellId) => this.showMole(cellId));
        this.game.on('moleHit', (cellId) => this.hideMole(cellId, true));
        this.game.on('moleMiss', (cellId) => this.hideMole(cellId, false));
    }
    
    /**
     * Initialize game grid
     */
    initializeGrid() {
        this.grid = new window.GameGrid(this.elements.gameGrid);
    }
    
    /**
     * Initialize controls
     */
    initializeControls() {
        this.controls = new window.GameControls(this.game, this.grid);
    }
    
    /**
     * Initialize UI components
     */
    initializeUI() {
        // Set initial state
        this.updateGameState(this.game.state);
        this.updateScore(0);
        this.updateCombo(0);
        this.updateTimer(45);
        
        // Hide modal initially
        this.hideModal();
    }
    
    /**
     * Load saved settings
     */
    loadSettings() {
        const settings = window.GameStorage?.getSettings() || {};
        
        // Apply difficulty setting
        if (settings.difficulty && this.elements.difficultySelect) {
            this.elements.difficultySelect.value = settings.difficulty;
            this.game.setDifficulty(settings.difficulty);
        }
        
        // Apply sound setting
        if (this.elements.soundToggle) {
            this.updateSoundToggle(settings.sound !== false);
        }
    }
    
    /**
     * Setup UI event listeners
     */
    setupEventListeners() {
        // Control buttons
        this.elements.startBtn?.addEventListener('click', () => this.handleStartButton());
        this.elements.pauseBtn?.addEventListener('click', () => this.handlePauseButton());
        this.elements.restartBtn?.addEventListener('click', () => this.handleRestartButton());
        
        // Settings
        this.elements.difficultySelect?.addEventListener('change', (e) => {
            this.handleDifficultyChange(e.target.value);
        });
        
        this.elements.soundToggle?.addEventListener('click', () => {
            this.handleSoundToggle();
        });
        
        // Modal buttons
        this.elements.playAgainBtn?.addEventListener('click', () => {
            this.hideModal();
            this.handleRestartButton();
            this.handleStartButton();
        });
        
        this.elements.closeModalBtn?.addEventListener('click', () => {
            this.hideModal();
        });
        
        // Modal close on backdrop click
        this.elements.gameModal?.addEventListener('click', (e) => {
            if (e.target === this.elements.gameModal) {
                this.hideModal();
            }
        });
        
        // Keyboard shortcuts for modal
        document.addEventListener('keydown', (e) => {
            if (this.isModalVisible() && e.key === 'Escape') {
                this.hideModal();
            }
        });
        
        // Resume audio context on first user interaction
        document.addEventListener('click', () => {
            window.GameAudio?.resumeAudio();
        }, { once: true });
    }
    
    /**
     * Handle start button click
     */
    handleStartButton() {
        if (this.game.state === window.GAME_STATES.IDLE || 
            this.game.state === window.GAME_STATES.GAME_OVER) {
            this.game.startGame();
        }
    }
    
    /**
     * Handle pause button click
     */
    handlePauseButton() {
        if (this.game.state === window.GAME_STATES.PLAYING) {
            this.game.pauseGame();
        } else if (this.game.state === window.GAME_STATES.PAUSED) {
            this.game.resumeGame();
        }
    }
    
    /**
     * Handle restart button click
     */
    handleRestartButton() {
        this.game.resetGame();
        this.grid.reset();
    }
    
    /**
     * Handle difficulty change
     * @param {string} difficulty - New difficulty level
     */
    handleDifficultyChange(difficulty) {
        this.game.setDifficulty(difficulty);
        window.GameStorage?.updateSetting('difficulty', difficulty);
    }
    
    /**
     * Handle sound toggle
     */
    handleSoundToggle() {
        const enabled = window.GameAudio?.toggleSound();
        this.updateSoundToggle(enabled);
    }
    
    /**
     * Update score display
     * @param {number} score - Current score
     */
    updateScore(score) {
        if (this.elements.currentScore) {
            this.elements.currentScore.textContent = score.toString();
        }
    }
    
    /**
     * Update combo display
     * @param {number} combo - Current combo
     */
    updateCombo(combo) {
        if (this.elements.comboCount) {
            this.elements.comboCount.textContent = combo.toString();
            
            // Visual feedback for combo milestones
            if (combo > 0 && combo % 5 === 0) {
                this.grid.showScoreEffect('combo', combo);
            }
        }
    }
    
    /**
     * Update timer display
     * @param {number} timeLeft - Time remaining in seconds
     */
    updateTimer(timeLeft) {
        if (this.elements.timer) {
            this.elements.timer.textContent = timeLeft.toString();
            
            // Visual warning when time is low
            if (timeLeft <= 10) {
                this.elements.timer.classList.add('warning');
            } else {
                this.elements.timer.classList.remove('warning');
            }
        }
    }
    
    /**
     * Update game state UI
     * @param {string} state - Current game state
     */
    updateGameState(state) {
        // Update button states
        switch (state) {
            case window.GAME_STATES.IDLE:
                this.setButtonState('start', true, '시작');
                this.setButtonState('pause', false, '일시정지');
                this.setButtonState('restart', true, '다시 시작');
                break;
                
            case window.GAME_STATES.PLAYING:
                this.setButtonState('start', false, '시작');
                this.setButtonState('pause', true, '일시정지');
                this.setButtonState('restart', true, '다시 시작');
                break;
                
            case window.GAME_STATES.PAUSED:
                this.setButtonState('start', false, '시작');
                this.setButtonState('pause', true, '계속');
                this.setButtonState('restart', true, '다시 시작');
                break;
                
            case window.GAME_STATES.GAME_OVER:
                this.setButtonState('start', true, '시작');
                this.setButtonState('pause', false, '일시정지');
                this.setButtonState('restart', true, '다시 시작');
                this.showGameOverModal();
                break;
        }
        
        // Update grid accessibility
        const playing = state === window.GAME_STATES.PLAYING;
        this.elements.gameGrid.setAttribute('aria-label', 
            playing ? '두더지 잡기 게임 진행 중' : '두더지 잡기 게임 대기 중'
        );
    }
    
    /**
     * Set button state
     * @param {string} button - Button name
     * @param {boolean} enabled - Whether button is enabled
     * @param {string} text - Button text
     */
    setButtonState(button, enabled, text) {
        const element = this.elements[button + 'Btn'];
        if (!element) return;
        
        element.disabled = !enabled;
        element.textContent = text;
    }
    
    /**
     * Show mole in grid
     * @param {number} cellId - Cell index
     */
    showMole(cellId) {
        this.grid.showMole(cellId);
    }
    
    /**
     * Hide mole from grid
     * @param {number} cellId - Cell index
     * @param {boolean} wasHit - Whether mole was hit
     */
    hideMole(cellId, wasHit) {
        this.grid.hideMole(cellId, wasHit);
    }
    
    /**
     * Update sound toggle button
     * @param {boolean} enabled - Whether sound is enabled
     */
    updateSoundToggle(enabled) {
        if (this.elements.soundToggle) {
            this.elements.soundToggle.textContent = enabled ? '🔊' : '🔇';
            this.elements.soundToggle.setAttribute('aria-label', 
                enabled ? '사운드 끄기' : '사운드 켜기'
            );
        }
    }
    
    /**
     * Show game over modal
     */
    showGameOverModal() {
        const gameState = this.game.getGameState();
        const bestScore = window.GameStorage?.getBestScore() || { score: 0 };
        const isNewRecord = gameState.score > bestScore.score;
        
        if (this.elements.finalScore) {
            this.elements.finalScore.textContent = gameState.score.toString();
        }
        
        if (this.elements.bestScore) {
            this.elements.bestScore.textContent = Math.max(gameState.score, bestScore.score).toString();
        }
        
        if (this.elements.newRecord) {
            this.elements.newRecord.style.display = isNewRecord ? 'block' : 'none';
        }
        
        this.showModal();
    }
    
    /**
     * Show modal
     */
    showModal() {
        if (this.elements.gameModal) {
            this.elements.gameModal.style.display = 'flex';
            this.elements.gameModal.setAttribute('aria-hidden', 'false');
            
            // Focus first button for accessibility
            const firstButton = this.elements.gameModal.querySelector('button');
            if (firstButton) {
                setTimeout(() => firstButton.focus(), 100);
            }
        }
    }
    
    /**
     * Hide modal
     */
    hideModal() {
        if (this.elements.gameModal) {
            this.elements.gameModal.style.display = 'none';
            this.elements.gameModal.setAttribute('aria-hidden', 'true');
        }
    }
    
    /**
     * Check if modal is visible
     * @returns {boolean} True if modal is visible
     */
    isModalVisible() {
        return this.elements.gameModal && 
               this.elements.gameModal.style.display !== 'none';
    }
    
    /**
     * Update best score display
     */
    updateBestScoreDisplay() {
        const bestScore = window.GameStorage?.getBestScore() || { score: 0 };
        
        // You could add a best score display to the HUD if desired
        console.log('Current best score:', bestScore.score);
    }
    
    /**
     * Show error message to user
     * @param {string} message - Error message
     */
    showError(message) {
        console.error(message);
        
        // You could implement a toast notification system here
        alert(message);
    }
    
    /**
     * Get app status for debugging
     * @returns {Object} App status
     */
    getStatus() {
        return {
            isInitialized: this.isInitialized,
            gameState: this.game?.getGameState(),
            audioEnabled: window.GameAudio?.isSoundEnabled(),
            storageInfo: window.GameStorage?.getStorageInfo()
        };
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.whacAMoleApp = new WhacAMoleApp();
});

// Export for debugging
window.WhacAMoleApp = WhacAMoleApp;