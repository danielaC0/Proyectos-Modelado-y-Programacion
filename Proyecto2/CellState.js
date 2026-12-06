class CellState {
    leftClick(cell, game) {}
    rightClick(cell, game) {}
    getClassName() {return '';}
}

class HiddenState extends CellState {
    leftClick(cell, game){
        game.revealCell(cell.row, cell.col);
    }

    rightClick(cell, game){
        if(game.flagsUsed < game.totalMines){
            cell.setState(new FlaggedState());
            game.flagsUsed++;
        }
    }
    
    getClassName() {
        return '';
    }
}

class FlaggedState extends CellState {
    leftClick(cell, game){
    }

    rightClick(cell, game){
        cell.setState(new HiddenState());
        game.flagsUsed--;
    }
    getClassName() {
        return 'flag';
    }
}
class RevealedState extends CellState {
    leftClick(cell, game) {
    }

    rightClick(cell, game) {
    }
    getClassName() {
        return 'checked';
    }
}

class Cell {
    constructor(row, col) {
        this.row = row;
        this.col = col;
        this.isMine = false;
        this.adjacentMines = 0;
        this.state = new HiddenState();
    }

    setState(newState) {
        this.state = newState;
    }

    onLeftClick(game) {
        this.state.leftClick(this, game);
    }
    
    onRightClick(game) {
        this.state.rightClick(this, game);
    }
    
}

if (typeof module !== 'undefined') {
    module.exports = { CellState, HiddenState, FlaggedState, RevealedState, Cell };
}
