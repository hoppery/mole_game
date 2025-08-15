/**
 * Additional utility function tests
 * Tests edge cases and mathematical functions
 */

// Load test framework and utils
const { test, assert, assertEqual } = require('./game.test.js');

console.log('\nRunning Utils Tests...\n');

test('shuffleArray creates different permutation', () => {
    const original = [1, 2, 3, 4, 5];
    const shuffled = window.GameUtils.shuffleArray(original);
    
    // Original should be unchanged
    assertEqual(original.length, 5, 'Original array length should be preserved');
    assertEqual(original[0], 1, 'Original array should be unchanged');
    
    // Shuffled should have same length and elements
    assertEqual(shuffled.length, 5, 'Shuffled array should have same length');
    
    // Check all elements are present
    original.forEach(item => {
        assert(shuffled.includes(item), `Shuffled array should contain ${item}`);
    });
    
    // Test multiple shuffles are likely different
    let sameOrder = true;
    for (let i = 0; i < 10; i++) {
        const shuffled2 = window.GameUtils.shuffleArray(original);
        if (JSON.stringify(shuffled2) !== JSON.stringify(original)) {
            sameOrder = false;
            break;
        }
    }
    assert(!sameOrder, 'Shuffled array should likely be in different order');
});

test('clamp function works correctly', () => {
    assertEqual(window.GameUtils.clamp(5, 0, 10), 5, 'Value within range should be unchanged');
    assertEqual(window.GameUtils.clamp(-5, 0, 10), 0, 'Value below min should be clamped to min');
    assertEqual(window.GameUtils.clamp(15, 0, 10), 10, 'Value above max should be clamped to max');
    assertEqual(window.GameUtils.clamp(0, 0, 10), 0, 'Value equal to min should be unchanged');
    assertEqual(window.GameUtils.clamp(10, 0, 10), 10, 'Value equal to max should be unchanged');
});

test('rectanglesIntersect detects intersections correctly', () => {
    const rect1 = { x: 0, y: 0, width: 10, height: 10 };
    const rect2 = { x: 5, y: 5, width: 10, height: 10 };
    const rect3 = { x: 20, y: 20, width: 5, height: 5 };
    const rect4 = { x: 10, y: 0, width: 5, height: 10 };
    
    assert(window.GameUtils.rectanglesIntersect(rect1, rect2), 'Overlapping rectangles should intersect');
    assert(!window.GameUtils.rectanglesIntersect(rect1, rect3), 'Non-overlapping rectangles should not intersect');
    assert(!window.GameUtils.rectanglesIntersect(rect1, rect4), 'Adjacent rectangles should not intersect');
    assert(window.GameUtils.rectanglesIntersect(rect1, rect1), 'Rectangle should intersect with itself');
});

test('getRandomElement returns valid elements', () => {
    const array = ['a', 'b', 'c', 'd', 'e'];
    
    for (let i = 0; i < 20; i++) {
        const element = window.GameUtils.getRandomElement(array);
        assert(array.includes(element), `Random element ${element} should be from array`);
    }
    
    // Test single element array
    const singleArray = ['only'];
    const element = window.GameUtils.getRandomElement(singleArray);
    assertEqual(element, 'only', 'Single element array should return that element');
});

test('formatTime handles edge cases', () => {
    assertEqual(window.GameUtils.formatTime(-1), '00:00', 'Negative time should format as 00:00');
    assertEqual(window.GameUtils.formatTime(3599), '59:59', 'Just under 1 hour should format correctly');
    assertEqual(window.GameUtils.formatTime(3600), '60:00', 'Exactly 1 hour should format correctly');
});

test('difficulty configs have required properties', () => {
    const difficulties = ['easy', 'normal', 'hard'];
    
    difficulties.forEach(difficulty => {
        const config = window.GameUtils.getDifficultyConfig(difficulty);
        
        assert(typeof config.spawnInterval === 'number', 
            `${difficulty} should have numeric spawnInterval`);
        assert(typeof config.exposeDuration === 'number', 
            `${difficulty} should have numeric exposeDuration`);
        assert(typeof config.maxMoles === 'number', 
            `${difficulty} should have numeric maxMoles`);
        
        assert(config.spawnInterval > 0, 
            `${difficulty} spawnInterval should be positive`);
        assert(config.exposeDuration > 0, 
            `${difficulty} exposeDuration should be positive`);
        assert(config.maxMoles > 0, 
            `${difficulty} maxMoles should be positive`);
    });
});

test('difficulty progression makes sense', () => {
    const easy = window.GameUtils.getDifficultyConfig('easy');
    const normal = window.GameUtils.getDifficultyConfig('normal');
    const hard = window.GameUtils.getDifficultyConfig('hard');
    
    // Easy should be slowest
    assert(easy.spawnInterval > normal.spawnInterval, 
        'Easy should have longer spawn interval than normal');
    assert(normal.spawnInterval > hard.spawnInterval, 
        'Normal should have longer spawn interval than hard');
    
    // Easy should have longest expose duration
    assert(easy.exposeDuration > normal.exposeDuration, 
        'Easy should have longer expose duration than normal');
    assert(normal.exposeDuration > hard.exposeDuration, 
        'Normal should have longer expose duration than hard');
});

test('scoring constants are reasonable', () => {
    const scoring = window.GameUtils.SCORING;
    
    assertEqual(scoring.HIT_POINTS, 1, 'Hit points should be 1');
    assertEqual(scoring.COMBO_THRESHOLD, 5, 'Combo threshold should be 5');
    assertEqual(scoring.COMBO_BONUS, 3, 'Combo bonus should be 3');
    
    // Verify combo bonus is meaningful
    assert(scoring.COMBO_BONUS > scoring.HIT_POINTS, 
        'Combo bonus should be greater than base hit points');
});

test('score calculation edge cases', () => {
    // Zero hits
    let result = window.GameUtils.calculateScore(0, 0);
    assertEqual(result.totalScore, 0, 'Zero hits should give zero score');
    
    // Large numbers
    result = window.GameUtils.calculateScore(1000, 100);
    assertEqual(result.baseScore, 1000, 'Large hit count should be handled');
    assertEqual(result.comboBonus, 60, 'Large combo should calculate correctly (100/5 * 3 = 60)');
    assertEqual(result.totalScore, 1060, 'Total should be sum of base and bonus');
    
    // Edge combo values
    result = window.GameUtils.calculateScore(10, 4);
    assertEqual(result.comboBonus, 0, 'Combo just under threshold should give no bonus');
    
    result = window.GameUtils.calculateScore(10, 6);
    assertEqual(result.comboBonus, 3, 'Combo just over threshold should give one bonus');
});

console.log('\nUtils tests completed!');