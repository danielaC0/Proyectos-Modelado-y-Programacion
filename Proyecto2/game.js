document.addEventListener('DOMContentLoaded', function() {
    const grid = document.querySelector('.grid');
    const levelSelect = document.querySelector('#level-select');
    const resultGame = document.querySelector('#resultGame');
    const restartBtn = document.querySelector('#restart-btn');
    const timer = document.querySelector("#timer");
    
    let actualLevelKey = 'easy';
    let secondsPassed = 0;
    let timeInterval = null;
    let hasStarted = false;

    const renderer = new DomSquaresRenderer();
    const game = new MinesweeperGame(renderer);
    
   function getBuilder(levelKey) {
        if (levelKey === 'intermediate') return new IntermediateBoardBuilder();
        if (levelKey === 'hard') return new HardBoardBuilder();
        return new EasyBoardBuilder();
    }

    function updateTimer() {
        if (timer) {
            timer.textContent = String(secondsPassed);
        }
    }

    function stopTimer() {
        if (timeInterval !== null) {
            clearInterval(timeInterval);
            timeInterval = null;
        }
    }

    function startTimer() {
        stopTimer();
        timeInterval = setInterval(() => {
            if (game.isGameOver) {
                stopTimer();
                return;
            }
            secondsPassed++;
            updateTimer();
        }, 1000);
    }

    /*Inicializacion del juego*/
    function initGame(levelKey){
        
        actualLevelKey = levelKey;
        stopTimer();
        secondsPassed = 0;
        hasStarted = false;
        updateTimer();
        
        if(levelSelect){
            levelSelect.value = levelKey;
        }
        //construimos tablero con Builder
        const director = new BoardDirector(getBuilder(levelKey));
        director.constructBoard();
        const board = director.getBoard();

        /*Reiniciar el tablero y ajustamos el tablero al nivel actual*/
        grid.innerHTML = '';
        grid.style.width = `${board.cols * board.cellSize}px`;
        grid.style.height = `${board.rows * board.cellSize}px`;

        const squares=[];
        const totalSquares = board.rows * board.cols;

       for (let i = 0; i < totalSquares; i++) {
            const square = document.createElement('div')
            square.classList.add('square');
            square.style.width = `${board.cellSize}px`;
            square.style.height = `${board.cellSize}px`;
            square.style.lineHeight = `${board.cellSize - 2}px`;

            /*Usar click derecho para poner o quitar banderas*/
            square.addEventListener('contextmenu', function(e){
                e.preventDefault();
                if (game.isGameOver) return;
                if (!hasStarted) {
                    hasStarted = true;
                    startTimer();
                }
                game.flagIndex(i);
            });
    
            /*Click izquierdo para mostrar las casillas*/
            square.addEventListener('click', function () {
                if (game.isGameOver) return;
        
                if (!hasStarted) {
                    hasStarted = true;
                    startTimer();
                }
                game.clickIndex(i);
        
                if (game.isGameOver) {
                    stopTimer();
                }
            });
            
            grid.appendChild(square);
            squares.push(square);
        }
        //conectamos el tablero y las casillas 
        game.setupGame(board, squares);
    }  
    if(levelSelect){
        levelSelect.addEventListener('change', (e) =>{
            initGame(e.target.value);
        });
    }

    if(restartBtn) {
        restartBtn.addEventListener('click', () => {
            initGame(actualLevelKey);
        });
    }
    
    initGame(actualLevelKey);
});
