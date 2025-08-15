/**
 * Audio management for game sound effects
 * Handles loading, playing, and volume control of game sounds
 */

const AUDIO_ASSETS = {
    hit: 'assets/sfx/hit.mp3',
    miss: 'assets/sfx/miss.mp3',
    gameStart: 'assets/sfx/start.mp3',
    gameOver: 'assets/sfx/over.mp3'
};

// Fallback audio using Web Audio API for missing assets
const FALLBACK_SOUNDS = {
    hit: () => playTone(800, 0.1, 'square'),
    miss: () => playTone(200, 0.2, 'sine'),
    gameStart: () => playTone([400, 600, 800], 0.15, 'triangle'),
    gameOver: () => playTone([800, 400, 200], 0.3, 'sine')
};

let audioContext = null;
let soundEnabled = true;
let loadedSounds = {};
let masterVolume = 0.7;

/**
 * Initialize audio context and load sound files
 */
function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        loadSoundAssets();
        
        // Load sound preference from storage
        const settings = window.GameStorage?.getSettings() || { sound: true };
        soundEnabled = settings.sound;
        
        console.log('Audio system initialized');
        return true;
    } catch (error) {
        console.warn('Audio initialization failed:', error);
        return false;
    }
}

/**
 * Load audio assets with fallback handling
 */
async function loadSoundAssets() {
    for (const [name, path] of Object.entries(AUDIO_ASSETS)) {
        try {
            const audio = new Audio(path);
            audio.preload = 'auto';
            audio.volume = masterVolume;
            
            // Test if audio can be played
            await new Promise((resolve, reject) => {
                audio.addEventListener('canplaythrough', resolve, { once: true });
                audio.addEventListener('error', reject, { once: true });
                audio.load();
            });
            
            loadedSounds[name] = audio;
            console.log(`Loaded sound: ${name}`);
        } catch (error) {
            console.warn(`Failed to load ${name}, using fallback`);
            loadedSounds[name] = null; // Will use fallback
        }
    }
}

/**
 * Play a sound effect
 * @param {string} soundName - Name of sound to play
 * @param {number} volume - Volume override (0-1)
 */
function playSound(soundName, volume = masterVolume) {
    if (!soundEnabled) return;
    
    try {
        const sound = loadedSounds[soundName];
        
        if (sound) {
            // Use loaded audio file
            sound.currentTime = 0;
            sound.volume = volume;
            const playPromise = sound.play();
            
            if (playPromise) {
                playPromise.catch(error => {
                    console.warn('Audio play failed:', error);
                    useFallbackSound(soundName);
                });
            }
        } else {
            // Use fallback synthesized sound
            useFallbackSound(soundName);
        }
    } catch (error) {
        console.warn('Sound play error:', error);
    }
}

/**
 * Use Web Audio API to generate fallback sounds
 * @param {string} soundName - Name of sound to generate
 */
function useFallbackSound(soundName) {
    if (!audioContext || !soundEnabled) return;
    
    const fallback = FALLBACK_SOUNDS[soundName];
    if (fallback) {
        fallback();
    }
}

/**
 * Generate a tone using Web Audio API
 * @param {number|Array} frequency - Frequency or array of frequencies
 * @param {number} duration - Duration in seconds
 * @param {string} waveType - Wave type (sine, square, triangle, sawtooth)
 */
function playTone(frequency, duration, waveType = 'sine') {
    if (!audioContext || !soundEnabled) return;
    
    try {
        const frequencies = Array.isArray(frequency) ? frequency : [frequency];
        const noteLength = duration / frequencies.length;
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
                oscillator.type = waveType;
                
                gainNode.gain.setValueAtTime(0, audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(masterVolume * 0.3, audioContext.currentTime + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + noteLength);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + noteLength);
            }, index * noteLength * 1000);
        });
    } catch (error) {
        console.warn('Tone generation failed:', error);
    }
}

/**
 * Toggle sound on/off
 * @returns {boolean} New sound state
 */
function toggleSound() {
    soundEnabled = !soundEnabled;
    
    if (window.GameStorage) {
        window.GameStorage.updateSetting('sound', soundEnabled);
    }
    
    console.log('Sound', soundEnabled ? 'enabled' : 'disabled');
    return soundEnabled;
}

/**
 * Set master volume
 * @param {number} volume - Volume level (0-1)
 */
function setVolume(volume) {
    masterVolume = Math.max(0, Math.min(1, volume));
    
    // Update loaded sounds volume
    Object.values(loadedSounds).forEach(sound => {
        if (sound) {
            sound.volume = masterVolume;
        }
    });
}

/**
 * Check if sound is enabled
 * @returns {boolean} Sound enabled state
 */
function isSoundEnabled() {
    return soundEnabled;
}

/**
 * Resume audio context (required for user interaction)
 */
function resumeAudio() {
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume().then(() => {
            console.log('Audio context resumed');
        });
    }
}

// Export audio functions
window.GameAudio = {
    initAudio,
    playSound,
    toggleSound,
    setVolume,
    isSoundEnabled,
    resumeAudio,
    
    // Convenience methods for specific sounds
    playHit: () => playSound('hit'),
    playMiss: () => playSound('miss'),
    playGameStart: () => playSound('gameStart'),
    playGameOver: () => playSound('gameOver')
};