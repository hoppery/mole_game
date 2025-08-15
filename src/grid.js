/**
 * Grid UI management for the Whac-A-Mole game
 * Handles grid rendering, mole animations, and visual feedback
 */

class GameGrid {
    constructor(gridContainer) {
        this.container = gridContainer;
        this.cells = [];
        this.gridSize = 3; // 3x3 grid
        this.activeMoles = new Set();
        
        this.initializeGrid();
    }
    
    /**
     * Initialize the game grid with cells
     */
    initializeGrid() {
        this.container.innerHTML = '';
        this.cells = [];
        
        // Set grid size dynamically
        this.container.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        this.container.style.gridTemplateRows = `repeat(${this.gridSize}, 1fr)`;
        
        // Create cells
        const totalCells = this.gridSize * this.gridSize;
        
        for (let i = 0; i < totalCells; i++) {
            const cell = this.createCell(i);
            this.cells.push(cell);
            this.container.appendChild(cell);
        }
    }
    
    /**
     * Create a single grid cell
     * @param {number} index - Cell index
     * @returns {HTMLElement} Cell element
     */
    createCell(index) {
        const cell = document.createElement('div');
        cell.className = 'game-cell';
        cell.dataset.cellId = index;
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('tabindex', '-1');
        cell.setAttribute('aria-label', `칸 ${index + 1}`);
        
        // Create hole element
        const hole = document.createElement('div');
        hole.className = 'hole';
        
        // Create mole element
        const mole = document.createElement('div');
        mole.className = 'mole';
        mole.setAttribute('aria-hidden', 'true');
        
        // Add mole face/eyes for visual appeal
        const moleEyes = document.createElement('div');
        moleEyes.className = 'mole-eyes';
        mole.appendChild(moleEyes);
        
        cell.appendChild(hole);
        cell.appendChild(mole);
        
        return cell;
    }
    
    /**
     * Show mole in specified cell
     * @param {number} cellId - Cell index
     */
    showMole(cellId) {
        const cell = this.cells[cellId];
        if (!cell) return;
        
        const mole = cell.querySelector('.mole');
        if (!mole) return;
        
        // Add active state
        cell.classList.add('has-mole');
        mole.classList.add('visible');
        mole.setAttribute('aria-hidden', 'false');
        
        // Update accessibility label
        cell.setAttribute('aria-label', `칸 ${cellId + 1} - 두더지 있음`);
        
        this.activeMoles.add(cellId);
        
        // Add spawn animation
        mole.style.animation = 'mole-emerge 0.2s ease-out';
    }
    
    /**
     * Hide mole in specified cell
     * @param {number} cellId - Cell index
     * @param {boolean} wasHit - Whether mole was hit or missed
     */
    hideMole(cellId, wasHit = false) {
        const cell = this.cells[cellId];
        if (!cell) return;
        
        const mole = cell.querySelector('.mole');
        if (!mole) return;
        
        // Add hit/miss animation
        if (wasHit) {
            cell.classList.add('hit');
            mole.style.animation = 'mole-hit 0.3s ease-out';
        } else {
            mole.style.animation = 'mole-hide 0.2s ease-in';
        }
        
        // Remove after animation
        setTimeout(() => {
            cell.classList.remove('has-mole', 'hit');
            mole.classList.remove('visible');
            mole.setAttribute('aria-hidden', 'true');
            mole.style.animation = '';
            
            // Reset accessibility label
            cell.setAttribute('aria-label', `칸 ${cellId + 1}`);
            
            this.activeMoles.delete(cellId);
        }, wasHit ? 300 : 200);
    }
    
    /**
     * Handle cell click
     * @param {number} cellId - Cell index
     * @returns {boolean} True if cell had a mole
     */
    handleCellClick(cellId) {
        const cell = this.cells[cellId];
        if (!cell) return false;
        
        // Add click feedback
        cell.classList.add('clicked');
        setTimeout(() => {
            cell.classList.remove('clicked');
        }, 150);
        
        return this.activeMoles.has(cellId);
    }
    
    /**
     * Set focus to specific cell (for keyboard navigation)
     * @param {number} cellId - Cell index
     */
    focusCell(cellId) {
        this.clearFocus();
        
        const cell = this.cells[cellId];
        if (!cell) return;
        
        cell.classList.add('focused');
        cell.setAttribute('tabindex', '0');
        cell.focus();
    }
    
    /**
     * Clear focus from all cells
     */
    clearFocus() {
        this.cells.forEach(cell => {
            cell.classList.remove('focused');
            cell.setAttribute('tabindex', '-1');
        });
    }
    
    /**
     * Get currently focused cell index
     * @returns {number|null} Focused cell index or null
     */
    getFocusedCell() {
        const focusedCell = this.container.querySelector('.focused');
        if (!focusedCell) return null;
        
        return parseInt(focusedCell.dataset.cellId);
    }
    
    /**
     * Navigate focus in grid
     * @param {string} direction - 'up', 'down', 'left', 'right'
     * @returns {boolean} True if navigation was successful
     */
    navigateFocus(direction) {
        let currentCell = this.getFocusedCell();
        
        // If no cell focused, focus first cell
        if (currentCell === null) {
            this.focusCell(0);
            return true;
        }
        
        const row = Math.floor(currentCell / this.gridSize);
        const col = currentCell % this.gridSize;
        let newRow = row;
        let newCol = col;
        
        switch (direction) {
            case 'up':
                newRow = Math.max(0, row - 1);
                break;
            case 'down':
                newRow = Math.min(this.gridSize - 1, row + 1);
                break;
            case 'left':
                newCol = Math.max(0, col - 1);
                break;
            case 'right':
                newCol = Math.min(this.gridSize - 1, col + 1);
                break;
            default:
                return false;
        }
        
        const newCellId = newRow * this.gridSize + newCol;
        
        if (newCellId !== currentCell) {
            this.focusCell(newCellId);
            return true;
        }
        
        return false;
    }
    
    /**
     * Reset grid to initial state
     */
    reset() {
        this.activeMoles.clear();
        
        this.cells.forEach(cell => {
            const mole = cell.querySelector('.mole');
            cell.classList.remove('has-mole', 'hit', 'clicked', 'focused');
            cell.setAttribute('tabindex', '-1');
            cell.setAttribute('aria-label', `칸 ${parseInt(cell.dataset.cellId) + 1}`);
            
            if (mole) {
                mole.classList.remove('visible');
                mole.setAttribute('aria-hidden', 'true');
                mole.style.animation = '';
            }
        });
    }
    
    /**
     * Update grid size (for future enhancement)
     * @param {number} size - New grid size (3 or 4)
     */
    updateGridSize(size) {
        if (size !== 3 && size !== 4) return false;
        
        this.gridSize = size;
        this.initializeGrid();
        return true;
    }
    
    /**
     * Get all active mole positions
     * @returns {Array} Array of cell IDs with active moles
     */
    getActiveMoles() {
        return Array.from(this.activeMoles);
    }
    
    /**
     * Add visual effect for score/combo feedback
     * @param {string} type - 'score' or 'combo'
     * @param {number} value - Score or combo value
     */
    showScoreEffect(type, value) {
        const effect = document.createElement('div');
        effect.className = `score-effect ${type}`;
        effect.textContent = type === 'combo' ? `${value}x 콤보!` : `+${value}`;
        
        // Position at center of grid
        effect.style.position = 'absolute';
        effect.style.left = '50%';
        effect.style.top = '50%';
        effect.style.transform = 'translate(-50%, -50%)';
        effect.style.zIndex = '10';
        
        this.container.appendChild(effect);
        
        // Remove after animation
        setTimeout(() => {
            if (effect.parentNode) {
                effect.parentNode.removeChild(effect);
            }
        }, 1000);
    }
}

// Export GameGrid class
window.GameGrid = GameGrid;