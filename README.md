# Whac-A-Mole Game 🎯

A fun and accessible browser-based Whac-A-Mole game built with vanilla JavaScript, HTML, and CSS. Features multiple difficulty levels, combo scoring, keyboard navigation, and responsive design.

## 🎮 Features

- **Three Difficulty Levels**: Easy, Normal, and Hard with different spawn rates
- **Combo System**: Build combos for bonus points (5 consecutive hits = +3 bonus)
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Accessibility**: Full keyboard navigation and screen reader support
- **Sound Effects**: Audio feedback with toggle option (fallback to Web Audio API)
- **Local Storage**: Saves high scores and user preferences
- **Dark/Light Theme**: Automatic theme detection with manual override
- **Touch Support**: Optimized for mobile gameplay

## 🚀 Quick Start

### Option 1: Direct Browser Access
1. Download or clone this repository
2. Open `index.html` in your web browser
3. Click "시작" to start playing!

### Option 2: Local Server (Recommended)
```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js (if installed)
npm run serve-node

# Then visit http://localhost:8000
```

## 🎯 How to Play

### Basic Controls
- **Mouse/Touch**: Click or tap moles to whack them
- **Keyboard**: Use arrow keys to navigate, Space/Enter to whack
- **Game Controls**: Start/Pause with buttons or 'S' key

### Keyboard Shortcuts
- `S` - Start/Pause game
- `R` - Restart game
- `M` - Toggle sound
- `P` - Pause/Resume
- `1/2/3` - Change difficulty (Easy/Normal/Hard)
- `Arrow Keys` - Navigate grid cells
- `Space/Enter` - Whack mole at focused cell

### Scoring
- **Hit**: +1 point per mole
- **Combo Bonus**: +3 points for every 5 consecutive hits
- **Time Limit**: 45 seconds per game
- **High Score**: Automatically saved locally

## 🛠 Development

### File Structure
```
├── index.html              # Main HTML file
├── src/
│   ├── main.js            # Application entry point
│   ├── game.js            # Core game logic
│   ├── grid.js            # UI grid management
│   ├── controls.js        # Input handling
│   ├── audio.js           # Sound effects
│   ├── storage.js         # Local storage management
│   └── utils.js           # Utility functions
├── styles/
│   ├── main.css           # Main styles
│   └── theme.css          # Theme variables
├── assets/
│   ├── sfx/               # Sound effect files (optional)
│   └── img/               # Image assets (optional)
├── tests/
│   ├── game.test.js       # Game logic tests
│   └── utils.test.js      # Utility tests
└── README.md
```

### Running Tests
```bash
# Run all tests
npm test

# Or run individually
node tests/game.test.js
node tests/utils.test.js
```

### Code Style
- **Vanilla JavaScript** (ES2020+)
- **Modular Architecture**: Each file has single responsibility
- **Accessibility First**: WCAG 2.1 AA compliant
- **Progressive Enhancement**: Works without JavaScript (basic structure)

## 🎨 Customization

### Themes
The game supports multiple themes:
- Auto dark/light mode detection
- High contrast mode
- Seasonal themes (Halloween, Winter, Spring)
- Custom theme variables in `styles/theme.css`

### Difficulty Settings
Modify difficulty in `src/utils.js`:
```javascript
const DIFFICULTY_CONFIGS = {
    easy: {
        spawnInterval: 900,   // ms between spawns
        exposeDuration: 800, // ms mole stays visible
        maxMoles: 1         // max simultaneous moles
    }
    // ... other difficulties
};
```

### Sound Effects
Add your own sound files to `assets/sfx/`:
- `hit.mp3` - Successful hit sound
- `miss.mp3` - Miss sound
- `start.mp3` - Game start sound
- `over.mp3` - Game over sound

## 📱 Browser Support

- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari, Chrome Mobile, Samsung Internet
- **Features**: Web Audio API, Local Storage, CSS Grid, ES6 modules

## 🚀 Deployment

### GitHub Pages (Recommended)
1. Fork this repository
2. Enable GitHub Pages in repository settings
3. Choose source: GitHub Actions
4. The included workflow will automatically deploy on push to main

### Manual Deployment
1. Upload all files to your web server
2. Ensure `index.html` is accessible
3. Configure server for SPA routing (optional)

### Performance Optimization
- All assets are optimized for web delivery
- CSS and JavaScript are minified in production
- Images use modern formats (WebP where supported)
- Service Worker ready (can be added for offline support)

## 🧪 Testing

The game includes comprehensive unit tests covering:
- Score calculation and combo system
- Game state management
- Timing and difficulty mechanics
- Local storage functionality
- Utility functions

Tests run in Node.js environment without dependencies.

## ♿ Accessibility Features

- **Keyboard Navigation**: Complete game playable with keyboard
- **Screen Reader Support**: ARIA labels and live regions
- **High Contrast**: Respects system preferences
- **Reduced Motion**: Respects motion sensitivity settings
- **Focus Management**: Clear focus indicators
- **Color Independence**: No color-only information
- **Font Scaling**: Respects user font size preferences

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure accessibility compliance
5. Submit a pull request

## 🐛 Known Issues

- Sound files need to be added manually (fallback audio works)
- Some mobile browsers require user gesture for audio
- High refresh rate displays may affect timing slightly

## 📞 Support

- **Issues**: Use GitHub Issues for bug reports
- **Discussions**: GitHub Discussions for questions
- **Documentation**: All code is commented and documented

---

**Enjoy playing Whac-A-Mole! 🎯**