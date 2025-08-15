/**
 * Utility functions for the Whac-A-Mole game
 * Provides pure functions for game calculations and helpers
 */

// Game difficulty configurations
const DIFFICULTY_CONFIGS = {
    easy: {
        spawnInterval: 900,   // ms between spawns
        exposeDuration: 800, // ms mole stays visible
        maxMoles: 1         // maximum simultaneous moles
    },
    normal: {
        spawnInterval: 700,
        exposeDuration: 600,
        maxMoles: 1
    },
    hard: {
        spawnInterval: 500,
        exposeDuration: 400,
        maxMoles: 2
    }
};

// Scoring constants
const SCORING = {
    HIT_POINTS: 1,
    COMBO_THRESHOLD: 5,
    COMBO_BONUS: 3
};

/**
 * Get difficulty configuration by name
 * @param {string} difficulty - 'easy', 'normal', or 'hard'
 * @returns {Object} Configuration object
 */
function getDifficultyConfig(difficulty) {
    return DIFFICULTY_CONFIGS[difficulty] || DIFFICULTY_CONFIGS.normal;
}

/**
 * Calculate score with combo bonus
 * @param {number} hits - Number of successful hits
 * @param {number} combo - Current combo count
 * @returns {Object} Score calculation result
 */
function calculateScore(hits, combo) {
    const baseScore = hits * SCORING.HIT_POINTS;
    const comboBonus = Math.floor(combo / SCORING.COMBO_THRESHOLD) * SCORING.COMBO_BONUS;
    return {
        baseScore,
        comboBonus,
        totalScore: baseScore + comboBonus
    };
}

/**
 * Generate random integer between min and max (inclusive)
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Random integer
 */
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Get random array element
 * @param {Array} array - Source array
 * @returns {*} Random element
 */
function getRandomElement(array) {
    return array[getRandomInt(0, array.length - 1)];
}

/**
 * Shuffle array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle (not modified)
 * @returns {Array} New shuffled array
 */
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Format time in MM:SS format
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
function formatTime(seconds) {
    // Handle negative values
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(safeSeconds / 60);
    const secs = safeSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Clamp number between min and max values
 * @param {number} value - Input value
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

/**
 * Check if two rectangles intersect
 * @param {Object} rect1 - First rectangle {x, y, width, height}
 * @param {Object} rect2 - Second rectangle {x, y, width, height}
 * @returns {boolean} True if rectangles intersect
 */
function rectanglesIntersect(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Export for use in other modules
window.GameUtils = {
    DIFFICULTY_CONFIGS,
    SCORING,
    getDifficultyConfig,
    calculateScore,
    getRandomInt,
    getRandomElement,
    shuffleArray,
    formatTime,
    clamp,
    rectanglesIntersect
};