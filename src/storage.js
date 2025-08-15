/**
 * Local storage management for game data
 * Handles high scores and user preferences
 */

const STORAGE_KEYS = {
    BEST_SCORE: 'whacamole_best_score',
    SETTINGS: 'whacamole_settings'
};

const DEFAULT_SETTINGS = {
    difficulty: 'normal',
    sound: true
};

/**
 * Save data to localStorage with error handling
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 * @returns {boolean} Success status
 */
function saveToStorage(key, value) {
    try {
        const serialized = JSON.stringify(value);
        localStorage.setItem(key, serialized);
        return true;
    } catch (error) {
        console.error('Failed to save to localStorage:', error);
        return false;
    }
}

/**
 * Load data from localStorage with error handling
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key not found
 * @returns {*} Stored value or default
 */
function loadFromStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        if (item === null) return defaultValue;
        return JSON.parse(item);
    } catch (error) {
        console.error('Failed to load from localStorage:', error);
        return defaultValue;
    }
}

/**
 * Get the current best score
 * @returns {Object} Best score data {score, timestamp}
 */
function getBestScore() {
    return loadFromStorage(STORAGE_KEYS.BEST_SCORE, { score: 0, timestamp: Date.now() });
}

/**
 * Save new best score if it's higher than current
 * @param {number} score - New score to check
 * @returns {boolean} True if new record was set
 */
function saveBestScore(score) {
    const currentBest = getBestScore();
    
    if (score > currentBest.score) {
        const newRecord = {
            score: score,
            timestamp: Date.now()
        };
        
        const success = saveToStorage(STORAGE_KEYS.BEST_SCORE, newRecord);
        if (success) {
            console.log('New best score saved:', score);
            return true;
        }
    }
    
    return false;
}

/**
 * Get user settings
 * @returns {Object} Settings object
 */
function getSettings() {
    return loadFromStorage(STORAGE_KEYS.SETTINGS, { ...DEFAULT_SETTINGS });
}

/**
 * Save user settings
 * @param {Object} settings - Settings to save
 * @returns {boolean} Success status
 */
function saveSettings(settings) {
    const currentSettings = getSettings();
    const updatedSettings = { ...currentSettings, ...settings };
    
    const success = saveToStorage(STORAGE_KEYS.SETTINGS, updatedSettings);
    if (success) {
        console.log('Settings saved:', updatedSettings);
    }
    
    return success;
}

/**
 * Update a single setting
 * @param {string} key - Setting key
 * @param {*} value - Setting value
 * @returns {boolean} Success status
 */
function updateSetting(key, value) {
    const settings = getSettings();
    settings[key] = value;
    return saveSettings(settings);
}

/**
 * Reset all stored data (for testing or user request)
 * @returns {boolean} Success status
 */
function clearStorage() {
    try {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        console.log('Storage cleared');
        return true;
    } catch (error) {
        console.error('Failed to clear storage:', error);
        return false;
    }
}

/**
 * Get storage usage information
 * @returns {Object} Storage info
 */
function getStorageInfo() {
    try {
        const total = JSON.stringify(localStorage).length;
        const gameData = {
            bestScore: localStorage.getItem(STORAGE_KEYS.BEST_SCORE)?.length || 0,
            settings: localStorage.getItem(STORAGE_KEYS.SETTINGS)?.length || 0
        };
        
        return {
            totalSize: total,
            gameDataSize: gameData.bestScore + gameData.settings,
            breakdown: gameData
        };
    } catch (error) {
        console.error('Failed to get storage info:', error);
        return null;
    }
}

// Export storage functions
window.GameStorage = {
    getBestScore,
    saveBestScore,
    getSettings,
    saveSettings,
    updateSetting,
    clearStorage,
    getStorageInfo,
    STORAGE_KEYS,
    DEFAULT_SETTINGS
};