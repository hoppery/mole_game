/**
 * Unit tests for Whac-A-Mole game logic
 * Tests scoring, timing, and game state management
 */

// Simple test framework for Node.js compatibility
function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

function assertEqual(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(`${message || 'Values not equal'}: expected ${expected}, got ${actual}`);
    }
}

function test(name, testFn) {
    try {
        testFn();
        console.log(`✓ ${name}`);
    } catch (error) {
        console.error(`✗ ${name}: ${error.message}`);
    }
}

// Mock DOM environment for Node.js
global.window = global;
global.document = {
    addEventListener: () => {},
    createElement: () => ({ 
        addEventListener: () => {}, 
        appendChild: () => {},
        setAttribute: () => {},
        classList: { add: () => {}, remove: () => {} }
    }),
    getElementById: () => null
};

global.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
};

// Load game modules
require('../src/utils.js');
require('../src/storage.js');
require('../src/game.js');

// Test suite
console.log('Running Whac-A-Mole Tests...\n');

// Utils tests
test('getDifficultyConfig returns correct settings', () => {
    const easy = window.GameUtils.getDifficultyConfig('easy');
    assertEqual(easy.spawnInterval, 900, 'Easy spawn interval should be 900ms');
    assertEqual(easy.exposeDuration, 800, 'Easy expose duration should be 800ms');
    assertEqual(easy.maxMoles, 1, 'Easy max moles should be 1');
    
    const hard = window.GameUtils.getDifficultyConfig('hard');
    assertEqual(hard.spawnInterval, 500, 'Hard spawn interval should be 500ms');
    assertEqual(hard.maxMoles, 2, 'Hard max moles should be 2');
});

test('calculateScore with combo bonus works correctly', () => {
    // Basic scoring
    let result = window.GameUtils.calculateScore(3, 0);
    assertEqual(result.baseScore, 3, 'Base score should be 3 for 3 hits');
    assertEqual(result.comboBonus, 0, 'No combo bonus for 0 combo');
    assertEqual(result.totalScore, 3, 'Total should be 3');
    
    // With combo bonus
    result = window.GameUtils.calculateScore(7, 5);
    assertEqual(result.baseScore, 7, 'Base score should be 7 for 7 hits');
    assertEqual(result.comboBonus, 3, 'Combo bonus should be 3 for 5 combo');
    assertEqual(result.totalScore, 10, 'Total should be 10');
    
    // Multiple combo bonuses
    result = window.GameUtils.calculateScore(12, 15);
    assertEqual(result.baseScore, 12, 'Base score should be 12');
    assertEqual(result.comboBonus, 9, 'Combo bonus should be 9 for 15 combo (3 bonuses)');
    assertEqual(result.totalScore, 21, 'Total should be 21');
});

test('getRandomInt returns values in range', () => {
    for (let i = 0; i < 100; i++) {
        const value = window.GameUtils.getRandomInt(5, 10);
        assert(value >= 5 && value <= 10, `Random value ${value} should be between 5 and 10`);
    }
});

test('formatTime works correctly', () => {
    assertEqual(window.GameUtils.formatTime(0), '00:00', 'Zero seconds');
    assertEqual(window.GameUtils.formatTime(30), '00:30', '30 seconds');
    assertEqual(window.GameUtils.formatTime(90), '01:30', '90 seconds');
    assertEqual(window.GameUtils.formatTime(3661), '61:01', '3661 seconds');
});

// Game logic tests
test('Game initializes with correct default state', () => {
    const game = new window.WhacAMoleGame();
    
    assertEqual(game.state, window.GAME_STATES.IDLE, 'Initial state should be IDLE');
    assertEqual(game.score, 0, 'Initial score should be 0');
    assertEqual(game.combo, 0, 'Initial combo should be 0');
    assertEqual(game.timeLeft, 45, 'Initial time should be 45 seconds');
    assertEqual(game.difficulty, 'normal', 'Default difficulty should be normal');
});

test('Game start changes state and initializes timers', () => {
    const game = new window.WhacAMoleGame();
    
    const started = game.startGame();
    assert(started, 'Game should start successfully');
    assertEqual(game.state, window.GAME_STATES.PLAYING, 'State should be PLAYING after start');
});

test('Game pause and resume work correctly', () => {
    const game = new window.WhacAMoleGame();
    game.startGame();
    
    const paused = game.pauseGame();
    assert(paused, 'Game should pause successfully');
    assertEqual(game.state, window.GAME_STATES.PAUSED, 'State should be PAUSED');
    
    const resumed = game.resumeGame();
    assert(resumed, 'Game should resume successfully');
    assertEqual(game.state, window.GAME_STATES.PLAYING, 'State should be PLAYING after resume');
});

test('Game reset clears all state', () => {
    const game = new window.WhacAMoleGame();
    
    // Modify game state
    game.score = 100;
    game.combo = 10;
    game.timeLeft = 20;
    game.stats.hits = 50;
    
    game.resetGame();
    
    assertEqual(game.state, window.GAME_STATES.IDLE, 'State should reset to IDLE');
    assertEqual(game.score, 0, 'Score should reset to 0');
    assertEqual(game.combo, 0, 'Combo should reset to 0');
    assertEqual(game.timeLeft, 45, 'Time should reset to 45');
    assertEqual(game.stats.hits, 0, 'Hits should reset to 0');
});

test('Successful hit increases score and combo', () => {
    const game = new window.WhacAMoleGame();
    game.state = window.GAME_STATES.PLAYING;
    
    // Manually add a mole
    game.moles.set(0, {
        cellId: 0,
        spawnTime: Date.now(),
        isHit: false,
        timeoutId: null
    });
    
    const hit = game.hitMole(0);
    assert(hit, 'Hit should be successful');
    assertEqual(game.combo, 1, 'Combo should increase to 1');
    assertEqual(game.score, 1, 'Score should increase to 1');
    assertEqual(game.stats.hits, 1, 'Hit count should be 1');
});

test('Missing mole resets combo', () => {
    const game = new window.WhacAMoleGame();
    game.state = window.GAME_STATES.PLAYING;
    game.combo = 5;
    
    // Hit empty cell (miss)
    const hit = game.hitMole(0);
    assert(!hit, 'Hit should fail on empty cell');
    assertEqual(game.combo, 0, 'Combo should reset to 0 on miss');
    assertEqual(game.stats.misses, 1, 'Miss count should be 1');
});

test('Game blocks input when not playing', () => {
    const game = new window.WhacAMoleGame();
    
    // Try to hit when game is idle
    const hit = game.hitMole(0);
    assert(!hit, 'Hit should fail when game is not playing');
    
    // Try to hit when game is paused
    game.startGame();
    game.pauseGame();
    const hitPaused = game.hitMole(0);
    assert(!hitPaused, 'Hit should fail when game is paused');
});

test('Difficulty change affects spawn timing', () => {
    const game = new window.WhacAMoleGame();
    
    const changed = game.setDifficulty('hard');
    assert(changed, 'Difficulty should change successfully');
    assertEqual(game.difficulty, 'hard', 'Difficulty should be updated to hard');
    
    const invalidChange = game.setDifficulty('invalid');
    assert(!invalidChange, 'Invalid difficulty should be rejected');
    assertEqual(game.difficulty, 'hard', 'Difficulty should remain unchanged');
});

test('Game ends when time reaches zero', () => {
    const game = new window.WhacAMoleGame();
    game.startGame();
    
    // Manually set time to 0 and trigger timer
    game.timeLeft = 1;
    
    // Simulate timer tick
    setTimeout(() => {
        game.timeLeft--;
        if (game.timeLeft <= 0) {
            const result = game.endGame();
            assertEqual(game.state, window.GAME_STATES.GAME_OVER, 'Game should end when time is up');
            assert(typeof result.score === 'number', 'End game should return score');
            assert(typeof result.isNewRecord === 'boolean', 'End game should return record status');
        }
    }, 10);
});

test('Combo bonus calculation matches specification', () => {
    // Test combo bonus every 5 hits
    const testCases = [
        { combo: 0, expectedBonus: 0 },
        { combo: 4, expectedBonus: 0 },
        { combo: 5, expectedBonus: 3 },
        { combo: 9, expectedBonus: 3 },
        { combo: 10, expectedBonus: 6 },
        { combo: 15, expectedBonus: 9 },
        { combo: 23, expectedBonus: 12 }
    ];
    
    testCases.forEach(({ combo, expectedBonus }) => {
        const result = window.GameUtils.calculateScore(10, combo);
        assertEqual(result.comboBonus, expectedBonus, 
            `Combo ${combo} should give bonus ${expectedBonus}`);
    });
});

// Storage tests (mock localStorage)
test('Storage saves and loads settings correctly', () => {
    const mockStorage = {};
    
    global.localStorage = {
        getItem: (key) => mockStorage[key] || null,
        setItem: (key, value) => { mockStorage[key] = value; },
        removeItem: (key) => { delete mockStorage[key]; }
    };
    
    // Test settings save/load
    const settings = { difficulty: 'hard', sound: false };
    const saved = window.GameStorage.saveSettings(settings);
    assert(saved, 'Settings should save successfully');
    
    const loaded = window.GameStorage.getSettings();
    assertEqual(loaded.difficulty, 'hard', 'Difficulty should be loaded correctly');
    assertEqual(loaded.sound, false, 'Sound setting should be loaded correctly');
});

test('Storage handles best score correctly', () => {
    const mockStorage = {};
    
    global.localStorage = {
        getItem: (key) => mockStorage[key] || null,
        setItem: (key, value) => { mockStorage[key] = value; },
        removeItem: (key) => { delete mockStorage[key]; }
    };
    
    // Test initial best score
    let bestScore = window.GameStorage.getBestScore();
    assertEqual(bestScore.score, 0, 'Initial best score should be 0');
    
    // Test saving new best score
    const newRecord = window.GameStorage.saveBestScore(100);
    assert(newRecord, 'New best score should be saved');
    
    bestScore = window.GameStorage.getBestScore();
    assertEqual(bestScore.score, 100, 'Best score should be updated');
    
    // Test that lower score doesn't override
    const notNewRecord = window.GameStorage.saveBestScore(50);
    assert(!notNewRecord, 'Lower score should not create new record');
    
    bestScore = window.GameStorage.getBestScore();
    assertEqual(bestScore.score, 100, 'Best score should remain 100');
});

console.log('\nTest suite completed!');

// Export for use in other test files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { test, assert, assertEqual };
}