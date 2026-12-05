export class CellState {
    leftClick(cell, game) {}
    rightClick(cell, game) {}
    getClassName() {return '';}
}

export class HiddenState extends CellState {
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

export class FlaggedState extends CellState {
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
export class RevealedState extends CellState {
    leftClick(cell, game) {
    }

    rightClick(cell, game) {
    }
    getClassName() {
        return 'checked';
    }
}

export class Cell {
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
