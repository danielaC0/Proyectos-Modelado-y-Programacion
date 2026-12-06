if (typeof require !== 'undefined') {
    globalThis.Cell = require('./CellState.js').Cell;
}

class Board {
    constructor() {
        this.rows = 0;
        this.cols = 0;
        this.mines = 0;
        this.cellSize = 40;
        this.grid = [];
    }
}

class BoardBuilder {
    constructor() {
        this.board = new Board();
    }

    buildDimensions() {}
    buildCells() {
        this.board.grid = [];
        for (let row = 0; row < this.board.rows; row++) {
            const rowArray = [];
            for (let col = 0; col < this.board.cols; col++) {
                rowArray.push(new Cell(row, col));
            }
            this.board.grid.push(rowArray);
        }
    }

    buildMines() {
        let minesPlaced = 0;
        while (minesPlaced < this.board.mines) {
            const row = Math.floor(Math.random() * this.board.rows);
            const col = Math.floor(Math.random() * this.board.cols);
            if (!this.board.grid[row][col].isMine) {
                this.board.grid[row][col].isMine = true;
                minesPlaced++;
            }
        }
    }
    

    buildCounts() {
        const directions = [ [-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
        for (let row = 0; row < this.board.rows; row++) {
            for (let col = 0; col < this.board.cols; col++) {
                if(this.board.grid[row][col].isMine) continue;
                let count = 0;
                for (let i = 0; i < directions.length; i++) {
                    const newRow = row + directions[i][0];
                    const newCol = col + directions[i][1];
                    if (newRow >= 0 && newCol >= 0 && newRow < this.board.rows && newCol < this.board.cols) {
                        if (this.board.grid[newRow][newCol].isMine) {
                            count++;
                        }
                    }
                }
                this.board.grid[row][col].adjacentMines = count;
            }
        }
    }

    getBoard() {
        return this.board;
    }
}

class EasyBoardBuilder extends BoardBuilder {
    buildDimensions() {
        this.board.rows = 9;
        this.board.cols = 9;
        this.board.mines = 10;
        this.board.cellSize = 40;
    }
}

class IntermediateBoardBuilder extends BoardBuilder {
    buildDimensions() {
        this.board.rows = 16;
        this.board.cols = 16;
        this.board.mines = 40;
        this.board.cellSize = 34;
    }
}

class HardBoardBuilder extends BoardBuilder {
    buildDimensions() {
        this.board.rows = 16;
        this.board.cols = 30;
        this.board.mines = 99;
        this.board.cellSize = 30;
    }
}

class BoardDirector {
    constructor(builder) {
        this.builder = builder;
    }
    
    constructBoard() {
        this.builder.buildDimensions();
        this.builder.buildCells();
        this.builder.buildMines();
        this.builder.buildCounts();
    }

    getBoard() {
        return this.builder.getBoard();
    }
}

if (typeof module !== 'undefined') {
    module.exports = { Board, BoardBuilder, EasyBoardBuilder, IntermediateBoardBuilder, HardBoardBuilder, BoardDirector };
}

