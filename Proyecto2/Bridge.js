if (typeof require !== 'undefined') {
    const stateMod = require('./CellState.js');
    globalThis.HiddenState = stateMod.HiddenState;
    globalThis.FlaggedState = stateMod.FlaggedState;
    globalThis.RevealedState = stateMod.RevealedState;
}

class GameRenderer {
    renderBoard(board, square, game) {}
    updateFlags(flagsLeft) {}
    updateMessage(message) {}
}

class DomSquaresRenderer extends GameRenderer {
    constructor(){
        super();
        this.flagsLeftElement = document.querySelector('#flags-left');
        this.resultGameElement = document.querySelector('#resultGame') || document.querySelector('#result-game');
    }

    renderBoard(board, square, game) {
        for (let row = 0; row < board.rows; row++) {
            for (let col = 0; col < board.cols; col++) {
                const cell = board.grid[row][col];
                const index = row * board.cols + col;
                const squareElement = square[index];

                if (!squareElement) continue;

                squareElement.className = 'square';
                squareElement.textContent = '';
                squareElement.dataset.mines = String(cell.adjacentMines);

                if (cell.state instanceof FlaggedState) {
                    squareElement.classList.add('flag');
                    squareElement.textContent = '🚩';
                } else if (cell.state instanceof RevealedState) {
                    squareElement.classList.add('checked');
                    if (cell.isMine) {
                        squareElement.classList.add('mines');
                        squareElement.textContent = '💣';
                    } else if (cell.adjacentMines > 0) {
                        squareElement.textContent = String(cell.adjacentMines);
                    }
                }
            }
        }
    }
    
    updateFlags(flagsLeft) {
        if (this.flagsLeftElement) {
            this.flagsLeftElement.textContent = String(flagsLeft);
        }
    }

    updateResult(message) {
        if (this.resultGameElement) {
            this.resultGameElement.textContent = message;
        }
    }
}

class MinesweeperGame {
    constructor(renderer) {
        this.board = null;
        this.renderer = renderer;
        this.square = [];
        this.totalMines = 0;
        this.flagsUsed = 0;
        this.isGameOver = false;
    }

    setupGame(board, square) {
        this.board = board;
        this.square = square;
        this.totalMines = board.mines;
        this.flagsUsed = 0;
        this.isGameOver = false;
        this.renderer.updateResult('');
        this.sync();
    }

    clickIndex(index) {
        if (this.isGameOver) return;
        const row = Math.floor(index / this.board.cols);
        const col = index % this.board.cols;
        const cell = this.board.grid[row][col];

        cell.onLeftClick(this);
        this.sync();
    }

    flagIndex(index) {
        if (this.isGameOver) return;
        const row = Math.floor(index / this.board.cols);
        const col = index % this.board.cols;
        const cell = this.board.grid[row][col];

        cell.onRightClick(this);
        this.sync();
    }

    revealCell(row, col) {
        const cell = this.board.grid[row][col];
        if(cell.state instanceof RevealedState || cell.state instanceof FlaggedState){
            return;
        }

        cell.setState(new RevealedState());
        if (cell.isMine) {
            this.gameOver();
            return;
        }

        if (cell.adjacentMines === 0) {
            const directions =[
                [-1, -1], [-1, 0], [-1, 1],
                [0, -1],           [0, 1],
                [1, -1], [1, 0], [1, 1]
            ];
        
            for(let i = 0; i < directions.length; i++) {
                const newRow = row + directions[i][0];
                const newCol = col + directions[i][1];
                if (newRow >= 0 && newCol >= 0 && newRow < this.board.rows && newCol < this.board.cols) {
                    this.revealCell(newRow, newCol);
                }
            }
        }
        this.checkWin();
    }

    gameOver() {
        this.isGameOver = true;
        for (let row = 0; row < this.board.rows; row++) {
            for (let col = 0; col < this.board.cols; col++) {
                if (this.board.grid[row][col].isMine) {
                    this.board.grid[row][col].setState(new RevealedState());
                }
            }
        }
        this.renderer.updateResult('¡Perdiste!');
    }

    checkWin(){
        let revealedCount = 0;
        const totalCells = (this.board.rows * this.board.cols) - this.totalMines;
        for (let row = 0; row < this.board.rows; row++) {
            for (let col = 0; col < this.board.cols; col++) {
                const cell = this.board.grid[row][col];
                if (!cell.isMine && cell.state instanceof RevealedState) {
                    revealedCount++;
                }
            }
        }
        if (revealedCount === totalCells) {
            this.isGameOver = true;
            this.renderer.updateResult('¡Ganaste!');
        }
    }
    sync() {
        this.renderer.renderBoard(this.board, this.square, this);
        this.renderer.updateFlags(this.totalMines - this.flagsUsed);
    }
}

if (typeof module !== 'undefined') {
    module.exports = { GameRenderer, DomSquaresRenderer, MinesweeperGame };
}
