const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { Cell, FlaggedState, HiddenState, RevealedState } = require('./CellState.js');
const { EasyBoardBuilder, IntermediateBoardBuilder, HardBoardBuilder, BoardDirector } = require('./BoardBuilder.js');
const { MinesweeperGame } = require('./Bridge.js');
const { TestRenderer } = require('./testRender.js');

function createBoardFromCells(rows, cols, mineCoords = []) {
    const mineSet = new Set(mineCoords.map(([r, c]) => `${r},${c}`));
    const grid = Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (__, c) => {
            const cell = new Cell(r, c);
            cell.isMine = mineSet.has(`${r},${c}`);
            return cell;
        })
    );

    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1], [0, +1],
        [1, -1],  [1, 0],  [1, 1]
    ];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c].isMine) continue;
            let count = 0;
            for (const [dr, dc] of directions) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc].isMine) {
                    count++;
                }
            }
            grid[r][c].adjacentMines = count;
        }
    }

    return {
        rows,
        cols,
        mines: mineSet.size,
        grid
    };
}

describe('Pruebas unitarias del motor con TestRenderer y patrón State', () => {
        it('construye correctamente los 3 niveles de dificultad con BoardBuilder', () => {
        const easyDirector = new BoardDirector(new EasyBoardBuilder());
        easyDirector.constructBoard();
        const easyBoard = easyDirector.getBoard();
        assert.equal(easyBoard.rows, 9);
        assert.equal(easyBoard.cols, 9);
        assert.equal(easyBoard.mines, 10);

        const medDirector = new BoardDirector(new IntermediateBoardBuilder());
        medDirector.constructBoard();
        const medBoard = medDirector.getBoard();
        assert.equal(medBoard.rows, 16);
        assert.equal(medBoard.cols, 16);
        assert.equal(medBoard.mines, 40);

        const hardDirector = new BoardDirector(new HardBoardBuilder());
        hardDirector.constructBoard();
        const hardBoard = hardDirector.getBoard();
        assert.equal(hardBoard.rows, 16);
        assert.equal(hardBoard.cols, 30);
        assert.equal(hardBoard.mines, 99);
    });
    
    it('expande casillas vacías conectadas sin perder la partida', () => {
        const renderer = new TestRenderer();
        const game = new MinesweeperGame(renderer);
        // Tablero 3x3 con mina solo en (2, 2) -> índice 8
        const board = createBoardFromCells(3, 3, [[2, 2]]);

        game.setupGame(board, []);
        game.clickIndex(0); // Clic en (0, 0)

        const snap = renderer.lastSnapshot();
        assert.equal(snap[0][0].stateType, 'RevealedState');
        assert.equal(snap[0][1].stateType, 'RevealedState');
        assert.equal(snap[1][0].stateType, 'RevealedState');
        assert.equal(snap[2][2].stateType, 'HiddenState');
        assert.equal(game.isGameOver, false);
    });

    it('coloca y quita bandera respetando el total de minas e impide abrir con clic izquierdo', () => {
        const renderer = new TestRenderer();
        const game = new MinesweeperGame(renderer);
        // Tablero 2x2 con 1 mina en (0, 0) -> índice 0
        const board = createBoardFromCells(2, 2, [[0, 0]]);

        game.setupGame(board, []);
        game.flagIndex(0); // Poner bandera en (0, 0)

        assert.equal(board.grid[0][0].state instanceof FlaggedState, true);
        assert.equal(game.flagsUsed, 1);
        assert.equal(renderer.lastFlagsLeft(), 0);

        // No permite poner una segunda bandera si ya se usaron todas (totalMines = 1)
        game.flagIndex(1);
        assert.equal(board.grid[1][0].state instanceof HiddenState, true);
        assert.equal(game.flagsUsed, 1);

        // Clic izquierdo sobre casilla con bandera no la revela ni activa gameOver
        game.clickIndex(0);
        assert.equal(board.grid[0][0].state instanceof FlaggedState, true);
        assert.equal(game.isGameOver, false);

        // Quitar bandera devuelve a HiddenState y resta flagsUsed
        game.flagIndex(0);
        assert.equal(board.grid[0][0].state instanceof HiddenState, true);
        assert.equal(game.flagsUsed, 0);
        assert.equal(renderer.lastFlagsLeft(), 1);
    });

    it('revela todas las minas y muestra "¡Perdiste!" al hacer clic en una mina', () => {
        const renderer = new TestRenderer();
        const game = new MinesweeperGame(renderer);
        const board = createBoardFromCells(2, 2, [[0, 1], [1, 1]]);

        game.setupGame(board, []);
        game.clickIndex(1); // Clic en (0, 1)

        assert.equal(game.isGameOver, true);
        assert.equal(renderer.lastMessage(), '¡Perdiste!');
        assert.equal(board.grid[0][1].state instanceof RevealedState, true);
        assert.equal(board.grid[1][1].state instanceof RevealedState, true);
    });

    it('detecta victoria y muestra "¡Ganaste!" al revelar todas las casillas seguras', () => {
        const renderer = new TestRenderer();
        const game = new MinesweeperGame(renderer);
        // Tablero 2x2 con mina en (1, 1) -> casillas seguras: (0,0)=0, (0,1)=1, (1,0)=2
        const board = createBoardFromCells(2, 2, [[1, 1]]);

        game.setupGame(board, []);
        game.clickIndex(0);
        game.clickIndex(1);
        game.clickIndex(2);

        assert.equal(game.isGameOver, true);
        assert.equal(renderer.lastMessage(), '¡Ganaste!');
    });
});
