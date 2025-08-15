/**
 * Core game logic for Whac-A-Mole
 * Manages game state, timing, scoring, and mole spawning
 */

const GAME_STATES = {
    IDLE: 'idle',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over'
};

const GAME_DURATION = 45; // seconds
const GRID_SIZE = 3; // 3x3 grid

class WhacAMoleGame {
    constructor() {
        this.state = GAME_STATES.IDLE;
        this.score = 0;
        this.combo = 0;
        this.timeLeft = GAME_DURATION;
        this.difficulty = 'normal';
        
        // Game entities
        this.moles = new Map(); // cellId -> mole data
        this.hitCells = new Set(); // cells that were hit in current session
        
        // Timing
        this.gameTimer = null;
        this.spawnTimer = null;
        this.lastSpawnTime = 0;
        
        // Statistics
        this.stats = {
            hits: 0,
            misses: 0,
            totalMoles: 0,
            maxCombo: 0
        };
        
        // Event callbacks
        this.callbacks = {
            onScoreChange: null,
            onComboChange: null,
            onTimeChange: null,
            onGameStateChange: null,
            onMoleSpawn: null,
            onMoleHit: null,
            onMoleMiss: null
        };
        
        this.initializeGame();
    }
    
    /**
     * Initialize game with saved settings
     */
    initializeGame() {
        const settings = window.GameStorage?.getSettings() || { difficulty: 'normal' };
        this.difficulty = settings.difficulty;
        this.resetGame();
    }
    
    /**
     * Reset game to initial state
     */
    resetGame() {
        this.state = GAME_STATES.IDLE;
        this.score = 0;
        this.combo = 0;
        this.timeLeft = GAME_DURATION;
        this.moles.clear();
        this.hitCells.clear();
        
        this.stats = {
            hits: 0,
            misses: 0,
            totalMoles: 0,
            maxCombo: 0
        };
        
        this.clearTimers();
        this.notifyStateChange();
    }
    
    /**
     * Start the game
     */
    startGame() {
        if (this.state !== GAME_STATES.IDLE && this.state !== GAME_STATES.GAME_OVER) {
            return false;
        }
        
        this.state = GAME_STATES.PLAYING;
        this.lastSpawnTime = Date.now();
        
        // Start game timer
        this.gameTimer = setInterval(() => {
            this.timeLeft--;
            this.notifyTimeChange();
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
        
        // Start mole spawning
        this.scheduleNextSpawn();
        
        this.notifyStateChange();
        window.GameAudio?.playGameStart();
        
        return true;
    }
    
    /**
     * Pause the game
     */
    pauseGame() {
        if (this.state !== GAME_STATES.PLAYING) {
            return false;
        }
        
        this.state = GAME_STATES.PAUSED;
        this.clearTimers();
        this.notifyStateChange();
        
        return true;
    }
    
    /**
     * Resume the game
     */
    resumeGame() {
        if (this.state !== GAME_STATES.PAUSED) {
            return false;
        }
        
        this.state = GAME_STATES.PLAYING;
        this.lastSpawnTime = Date.now();
        
        // Restart timers
        this.gameTimer = setInterval(() => {
            this.timeLeft--;
            this.notifyTimeChange();
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
        
        this.scheduleNextSpawn();
        this.notifyStateChange();
        
        return true;
    }
    
    /**
     * End the game
     */
    endGame() {
        this.state = GAME_STATES.GAME_OVER;
        this.clearTimers();
        this.moles.clear();
        
        // Save best score
        const isNewRecord = window.GameStorage?.saveBestScore(this.score) || false;
        
        this.notifyStateChange();
        window.GameAudio?.playGameOver();
        
        return {
            score: this.score,
            isNewRecord,
            stats: { ...this.stats }
        };
    }
    
    /**
     * Schedule the next mole spawn
     */
    scheduleNextSpawn() {
        if (this.state !== GAME_STATES.PLAYING) return;
        
        const config = window.GameUtils.getDifficultyConfig(this.difficulty);
        const spawnDelay = config.spawnInterval + window.GameUtils.getRandomInt(-100, 100);
        
        this.spawnTimer = setTimeout(() => {
            this.spawnMole();
            this.scheduleNextSpawn();
        }, spawnDelay);
    }
    
    /**
     * Spawn a new mole
     */
    spawnMole() {
        if (this.state !== GAME_STATES.PLAYING) return;
        
        const config = window.GameUtils.getDifficultyConfig(this.difficulty);
        
        // Don't spawn if we have max moles
        if (this.moles.size >= config.maxMoles) return;
        
        // Find available cells
        const totalCells = GRID_SIZE * GRID_SIZE;
        const availableCells = [];
        
        for (let i = 0; i < totalCells; i++) {
            if (!this.moles.has(i)) {
                availableCells.push(i);
            }
        }
        
        if (availableCells.length === 0) return;
        
        // Pick random cell
        const cellId = window.GameUtils.getRandomElement(availableCells);
        const spawnTime = Date.now();
        
        // Create mole
        const mole = {
            cellId,
            spawnTime,
            isHit: false,
            timeoutId: setTimeout(() => {
                this.moleMissed(cellId);
            }, config.exposeDuration)
        };
        
        this.moles.set(cellId, mole);
        this.stats.totalMoles++;
        
        this.notifyMoleSpawn(cellId);
    }
    
    /**
     * Handle mole being hit
     * @param {number} cellId - Cell that was clicked
     * @returns {boolean} True if hit was successful
     */
    hitMole(cellId) {
        if (this.state !== GAME_STATES.PLAYING) return false;
        
        const mole = this.moles.get(cellId);
        
        if (!mole || mole.isHit) {
            // Miss - clicked empty cell or already hit mole
            this.handleMiss();
            return false;
        }
        
        // Successful hit
        mole.isHit = true;
        clearTimeout(mole.timeoutId);
        this.moles.delete(cellId);
        
        this.combo++;
        this.stats.hits++;
        this.stats.maxCombo = Math.max(this.stats.maxCombo, this.combo);
        
        // Calculate score with combo bonus
        const scoreResult = window.GameUtils.calculateScore(this.stats.hits, this.combo);
        this.score = scoreResult.totalScore;
        
        this.notifyMoleHit(cellId);
        this.notifyScoreChange();
        this.notifyComboChange();
        
        window.GameAudio?.playHit();
        
        return true;
    }
    
    /**
     * Handle mole being missed (timeout)
     * @param {number} cellId - Cell with the missed mole
     */
    moleMissed(cellId) {
        const mole = this.moles.get(cellId);
        if (!mole || mole.isHit) return;
        
        this.moles.delete(cellId);
        this.notifyMoleMiss(cellId);
    }
    
    /**
     * Handle player miss (clicked empty cell or invalid action)
     */
    handleMiss() {
        this.combo = 0; // Reset combo on miss
        this.stats.misses++;
        
        this.notifyComboChange();
        window.GameAudio?.playMiss();
    }
    
    /**
     * Change game difficulty
     * @param {string} newDifficulty - New difficulty level
     */
    setDifficulty(newDifficulty) {
        if (!window.GameUtils.DIFFICULTY_CONFIGS[newDifficulty]) return false;
        
        this.difficulty = newDifficulty;
        
        // Save to storage
        window.GameStorage?.updateSetting('difficulty', newDifficulty);
        
        // If game is running, restart spawn timing
        if (this.state === GAME_STATES.PLAYING) {
            clearTimeout(this.spawnTimer);
            this.scheduleNextSpawn();
        }
        
        return true;
    }
    
    /**
     * Get current game state
     * @returns {Object} Game state information
     */
    getGameState() {
        return {
            state: this.state,
            score: this.score,
            combo: this.combo,
            timeLeft: this.timeLeft,
            difficulty: this.difficulty,
            moles: Array.from(this.moles.keys()),
            stats: { ...this.stats }
        };
    }
    
    /**
     * Clear all timers
     */
    clearTimers() {
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
        
        if (this.spawnTimer) {
            clearTimeout(this.spawnTimer);
            this.spawnTimer = null;
        }
        
        // Clear mole timeouts
        this.moles.forEach(mole => {
            clearTimeout(mole.timeoutId);
        });
    }
    
    /**
     * Register event callbacks
     */
    on(event, callback) {
        if (this.callbacks.hasOwnProperty('on' + event.charAt(0).toUpperCase() + event.slice(1))) {
            this.callbacks['on' + event.charAt(0).toUpperCase() + event.slice(1)] = callback;
        }
    }
    
    // Notification methods
    notifyStateChange() {
        this.callbacks.onGameStateChange?.(this.state);
    }
    
    notifyScoreChange() {
        this.callbacks.onScoreChange?.(this.score);
    }
    
    notifyComboChange() {
        this.callbacks.onComboChange?.(this.combo);
    }
    
    notifyTimeChange() {
        this.callbacks.onTimeChange?.(this.timeLeft);
    }
    
    notifyMoleSpawn(cellId) {
        this.callbacks.onMoleSpawn?.(cellId);
    }
    
    notifyMoleHit(cellId) {
        this.callbacks.onMoleHit?.(cellId);
    }
    
    notifyMoleMiss(cellId) {
        this.callbacks.onMoleMiss?.(cellId);
    }
}

// Export game class
window.WhacAMoleGame = WhacAMoleGame;
window.GAME_STATES = GAME_STATES;