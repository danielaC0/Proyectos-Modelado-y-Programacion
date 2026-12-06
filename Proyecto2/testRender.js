const { GameRenderer } = require('./Bridge.js');

class TestRenderer extends GameRenderer {
    constructor() {
        super();
        this.boardSnapshots = [];
        this.flagHistory = [];
        this.messages = [];
    }

    renderBoard(board, square, game) {
        const snapshot = board.grid.map((row) =>
            row.map((cell) => ({
                isMine: cell.isMine,
                adjacentMines: cell.adjacentMines,
                stateType: cell.state ? cell.state.constructor.name : null
            }))
        );
        this.boardSnapshots.push(snapshot);
    }

    updateFlags(flagsLeft) {
        this.flagHistory.push(flagsLeft);
    }

    updateResult(message) {
        this.messages.push(message);
    }

    lastSnapshot() {
        return this.boardSnapshots[this.boardSnapshots.length - 1] ?? null;
    }

    lastMessage() {
        return this.messages[this.messages.length - 1] ?? null;
    }

    lastFlagsLeft() {
        return this.flagHistory[this.flagHistory.length - 1] ?? null;
    }
}

module.exports = { TestRenderer };
