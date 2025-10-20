document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const puzzleBoard = document.getElementById('puzzle-board');
    const moveCountElement = document.getElementById('move-count');
    const timerElement = document.getElementById('timer');
    const difficultyElement = document.getElementById('difficulty');
    const shuffleBtn = document.getElementById('shuffle-btn');
    const solveBtn = document.getElementById('solve-btn');
    const resetBtn = document.getElementById('reset-btn');
    const messageElement = document.getElementById('message');
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    
    // Переменные игры
    let boardSize = 4; // 4x4 по умолчанию
    let tiles = [];
    let emptyTile = { row: 0, col: 0 };
    let moveCount = 0;
    let timer = 0;
    let timerInterval;
    let isSolved = false;
    
    // Инициализация игры
    function initGame() {
        clearInterval(timerInterval);
        timer = 0;
        moveCount = 0;
        isSolved = false;
        updateMoveCount();
        updateTimer();
        
        createBoard();
        shuffleTiles();
        startTimer();
        
        messageElement.textContent = '';
        messageElement.className = 'message';
    }
    
    // Создание игрового поля
    function createBoard() {
        puzzleBoard.innerHTML = '';
        puzzleBoard.style.gridTemplateColumns = `repeat(${boardSize}, 1fr)`;
        
        tiles = [];
        const totalTiles = boardSize * boardSize;
        
        for (let i = 0; i < totalTiles; i++) {
            const tileValue = i + 1;
            const isLastTile = tileValue === totalTiles;
            
            const tile = document.createElement('div');
            tile.className = isLastTile ? 'tile empty' : 'tile';
            tile.textContent = isLastTile ? '' : tileValue;
            tile.dataset.value = isLastTile ? '' : tileValue;
            
            if (!isLastTile) {
                tile.addEventListener('click', handleTileClick);
            }
            
            puzzleBoard.appendChild(tile);
            tiles.push(tile);
            
            if (isLastTile) {
                emptyTile = {
                    row: Math.floor((totalTiles - 1) / boardSize),
                    col: (totalTiles - 1) % boardSize
                };
            }
        }
    }
    
    // Обработка клика по плитке
    function handleTileClick(event) {
        if (isSolved) return;
        
        const clickedTile = event.target;
        const clickedIndex = tiles.indexOf(clickedTile);
        const clickedRow = Math.floor(clickedIndex / boardSize);
        const clickedCol = clickedIndex % boardSize;
        
        // Проверяем, можно ли переместить плитку
        if (canMoveTile(clickedRow, clickedCol)) {
            moveTile(clickedRow, clickedCol);
            moveCount++;
            updateMoveCount();
            
            // Проверяем, решена ли головоломка
            if (checkSolution()) {
                solvePuzzle();
            }
        }
    }
    
    // Проверка, можно ли переместить плитку
    function canMoveTile(row, col) {
        return (
            (row === emptyTile.row && Math.abs(col - emptyTile.col) === 1) ||
            (col === emptyTile.col && Math.abs(row - emptyTile.row) === 1)
        );
    }
    
    // Перемещение плитки
    function moveTile(row, col) {
        const tileIndex = row * boardSize + col;
        const emptyIndex = emptyTile.row * boardSize + emptyTile.col;
        
        // Меняем местами плитку и пустую ячейку
        const tempValue = tiles[tileIndex].textContent;
        const tempClass = tiles[tileIndex].className;
        
        tiles[tileIndex].textContent = '';
        tiles[tileIndex].className = 'tile empty';
        tiles[tileIndex].removeEventListener('click', handleTileClick);
        
        tiles[emptyIndex].textContent = tempValue;
        tiles[emptyIndex].className = 'tile';
        tiles[emptyIndex].addEventListener('click', handleTileClick);
        tiles[emptyIndex].classList.add('moving');
        
        setTimeout(() => {
            tiles[emptyIndex].classList.remove('moving');
        }, 300);
        
        // Обновляем позицию пустой плитки
        emptyTile = { row, col };
    }
    
    // Перемешивание плиток
    function shuffleTiles() {
        // Делаем много случайных ходов для перемешивания
        const shuffleMoves = boardSize * 50;
        
        for (let i = 0; i < shuffleMoves; i++) {
            const possibleMoves = [];
            
            // Вверх
            if (emptyTile.row < boardSize - 1) {
                possibleMoves.push({ row: emptyTile.row + 1, col: emptyTile.col });
            }
            // Вниз
            if (emptyTile.row > 0) {
                possibleMoves.push({ row: emptyTile.row - 1, col: emptyTile.col });
            }
            // Влево
            if (emptyTile.col < boardSize - 1) {
                possibleMoves.push({ row: emptyTile.row, col: emptyTile.col + 1 });
            }
            // Вправо
            if (emptyTile.col > 0) {
                possibleMoves.push({ row: emptyTile.row, col: emptyTile.col - 1 });
            }
            
            if (possibleMoves.length > 0) {
                const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
                moveTile(randomMove.row, randomMove.col);
            }
        }
        
        moveCount = 0;
        updateMoveCount();
        isSolved = false;
    }
    
    // Проверка решения
    function checkSolution() {
        for (let i = 0; i < tiles.length - 1; i++) {
            if (tiles[i].textContent !== (i + 1).toString()) {
                return false;
            }
        }
        return true;
    }
    
    // Решение головоломки
    function solvePuzzle() {
        isSolved = true;
        clearInterval(timerInterval);
        
        messageElement.textContent = `Поздравляем! Вы решили головоломку за ${moveCount} ходов и ${formatTime(timer)}!`;
        messageElement.className = 'message success';
    }
    
    // Обновление счетчика ходов
    function updateMoveCount() {
        moveCountElement.textContent = moveCount;
    }
    
    // Форматирование времени
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    // Обновление таймера
    function updateTimer() {
        timerElement.textContent = formatTime(timer);
    }
    
    // Запуск таймера
    function startTimer() {
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            timer++;
            updateTimer();
        }, 1000);
    }
    
    // Изменение сложности
    function changeDifficulty(size) {
        boardSize = size;
        difficultyElement.textContent = `${size}x${size}`;
        
        // Обновляем активную кнопку
        difficultyButtons.forEach(btn => {
            if (parseInt(btn.dataset.size) === size) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        initGame();
    }
    
    // Обработчики событий
    shuffleBtn.addEventListener('click', shuffleTiles);
    //solveBtn.addEventListener('click', autoSolve);
    resetBtn.addEventListener('click', initGame);
    
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            changeDifficulty(parseInt(btn.dataset.size));
        });
    });
    
    // Запуск игры
    initGame();
});