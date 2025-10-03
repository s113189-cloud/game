document.addEventListener('DOMContentLoaded', () => {
    const grid = document.querySelector('.grid');
    const miniGrid = document.querySelector('.mini-grid');
    const scoreDisplay = document.querySelector('#score');
    const startBtn = document.querySelector('#start-button');

    const width = 10;
    const height = 20;
    let squares = [];
    let miniSquares = [];

    // Create Grids
    for (let i = 0; i < width * height; i++) {
        const square = document.createElement('div');
        grid.appendChild(square);
        squares.push(square);
    }
    for (let i = 0; i < 10; i++) { // Floor
        const square = document.createElement('div');
        square.classList.add('taken');
        square.style.display = 'none'; // Hide floor blocks
        grid.appendChild(square);
        squares.push(square);
    }
    for (let i = 0; i < 16; i++) { // Mini Grid
        const square = document.createElement('div');
        miniGrid.appendChild(square);
        miniSquares.push(square);
    }

    let timerId;
    let score = 0;
    let currentPosition = 4;
    let currentRotation = 0;
    let random = 0;
    let nextRandom = 0;

    const colors = [
        '#FF9900', // L
        '#0066CC', // J
        '#99CC00', // S
        '#FF0000', // Z
        '#9900CC', // T
        '#FFFF00', // O
        '#00CCFF'  // I
    ];

    // Standard Tetromino Definitions
    const lTetromino = [
        [1, width + 1, width * 2 + 1, 2],
        [width, width + 1, width + 2, width * 2],
        [1, width + 1, width * 2 + 1, width * 2 + 2],
        [width, width + 2, width + 1, 2]
    ];

    const jTetromino = [
        [1, width + 1, width * 2 + 1, 0],
        [width, width + 1, width + 2, width * 2 + 2],
        [1, width + 1, width * 2 + 1, 2],
        [width, width * 2, width * 2 + 1, width * 2 + 2]
    ];

    const sTetromino = [
        [width + 1, width + 2, width * 2, width * 2 + 1],
        [0, width, width + 1, width * 2 + 1],
        [width + 1, width + 2, width * 2, width * 2 + 1],
        [0, width, width + 1, width * 2 + 1]
    ];

    const zTetromino = [
        [width, width + 1, width * 2 + 1, width * 2 + 2],
        [1, width, width + 1, width * 2],
        [width, width + 1, width * 2 + 1, width * 2 + 2],
        [1, width, width + 1, width * 2]
    ];

    const tTetromino = [
        [1, width, width + 1, width + 2],
        [1, width + 1, width + 2, width * 2 + 1],
        [width, width + 1, width + 2, width * 2 + 1],
        [1, width, width + 1, width * 2 + 1]
    ];

    const oTetromino = [
        [0, 1, width, width + 1],
        [0, 1, width, width + 1],
        [0, 1, width, width + 1],
        [0, 1, width, width + 1]
    ];

    const iTetromino = [
        [1, width + 1, width * 2 + 1, width * 3 + 1],
        [width, width + 1, width + 2, width + 3],
        [1, width + 1, width * 2 + 1, width * 3 + 1],
        [width, width + 1, width + 2, width + 3]
    ];

    const theTetrominoes = [lTetromino, jTetromino, sTetromino, zTetromino, tTetromino, oTetromino, iTetromino];

    let current = theTetrominoes[random][currentRotation];

    // Draw the tetromino
    function draw() {
        current.forEach(index => {
            squares[currentPosition + index].style.backgroundColor = colors[random];
        });
    }

    // Undraw the tetromino
    function undraw() {
        current.forEach(index => {
            squares[currentPosition + index].style.backgroundColor = '';
        });
    }

    // Move down function
    function moveDown() {
        undraw();
        currentPosition += width;
        draw();
        freeze(); // Check for collision after moving
    }

    // Assign functions to keyCodes
    function control(e) {
        if (e.keyCode === 37) {
            moveLeft();
        } else if (e.keyCode === 38) {
            rotate();
        } else if (e.keyCode === 39) {
            moveRight();
        } else if (e.keyCode === 40) {
            moveDown();
        }
    }

    // --- Game Logic Functions ---

    // Move the tetromino left, unless it is at the edge or there is a blockage
    function moveLeft() {
        undraw();
        const isAtLeftEdge = current.some(index => (currentPosition + index) % width === 0);
        if (!isAtLeftEdge) currentPosition -= 1;
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            currentPosition += 1;
        }
        draw();
    }

    // Move the tetromino right, unless it is at the edge or there is a blockage
    function moveRight() {
        undraw();
        const isAtRightEdge = current.some(index => (currentPosition + index) % width === width - 1);
        if (!isAtRightEdge) currentPosition += 1;
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            currentPosition -= 1;
        }
        draw();
    }

    // Rotate the tetromino
    function rotate() {
        undraw();
        const nextRotation = (currentRotation + 1) % current.length;
        const potentialShape = theTetrominoes[random][nextRotation];

        // A simple, safe rotation that prevents rotating near edges
        const isNearEdge = potentialShape.some(index => {
            const x = (currentPosition + index) % width;
            // Check if any block of the potential rotation is on the very edge
            // This is a very strict rule to prevent any out-of-bounds issues
            if ((x === 0 || x === width - 1) && (currentPosition % width > 1 && currentPosition % width < width - 2)) {
                 // Allow rotation if the piece itself isn't right at the edge
                 return false;
            }
            if (x < 1 || x > width - 2) {
                return true; // It's near an edge
            }
            return false;
        });

        if (isNearEdge) {
            draw();
            return;
        }

        // Check for collision with other pieces
        if (potentialShape.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            draw();
            return;
        }

        currentRotation = nextRotation;
        current = potentialShape;
        draw();
    }

    // Freeze function
    function freeze() {
        if (current.some(index => squares[currentPosition + index + width].classList.contains('taken'))) {
            current.forEach(index => squares[currentPosition + index].classList.add('taken'));
            // Start a new tetromino falling
            startNewTetromino();
        }
    }

    function startNewTetromino() {
        random = nextRandom;
        nextRandom = Math.floor(Math.random() * theTetrominoes.length);
        currentPosition = 4;
        currentRotation = 0;
        current = theTetrominoes[random][currentRotation];
        draw();
        displayShape();
        addScore();
        gameOver();
    }

    // Show up-next tetromino in mini-grid display
    const displaySquares = document.querySelectorAll('.mini-grid div');
    const displayWidth = 4;
    let displayIndex = 0;

    const upNextTetrominoes = [
        [1, displayWidth + 1, displayWidth * 2 + 1, 2], // l
        [1, displayWidth + 1, displayWidth * 2 + 1, 0], // j
        [displayWidth + 1, displayWidth + 2, displayWidth * 2, displayWidth * 2 + 1], // s
        [displayWidth, displayWidth + 1, displayWidth * 2 + 1, displayWidth * 2 + 2], // z
        [1, displayWidth, displayWidth + 1, displayWidth + 2], // t
        [0, 1, displayWidth, displayWidth + 1], // o
        [1, displayWidth + 1, displayWidth * 2 + 1, displayWidth * 3 + 1] // i
    ];

    function displayShape() {
        displaySquares.forEach(square => {
            square.style.backgroundColor = '';
        });
        upNextTetrominoes[nextRandom].forEach(index => {
            displaySquares[displayIndex + index].style.backgroundColor = colors[nextRandom];
        });
    }

    // Add score
    function addScore() {
        for (let i = 0; i < (width * height); i += width) {
            const row = [i, i + 1, i + 2, i + 3, i + 4, i + 5, i + 6, i + 7, i + 8, i + 9];
            if (row.every(index => squares[index].classList.contains('taken'))) {
                score += 10;
                scoreDisplay.innerHTML = score;
                row.forEach(index => {
                    squares[index].classList.remove('taken');
                    squares[index].style.backgroundColor = '';
                });
                const squaresRemoved = squares.splice(i, width);
                squares = squaresRemoved.concat(squares);
                squares.forEach(cell => grid.appendChild(cell));
            }
        }
    }

    // Game Over
    function gameOver() {
        if (current.some(index => squares[currentPosition + index].classList.contains('taken'))) {
            scoreDisplay.innerHTML = 'End';
            clearInterval(timerId);
            document.removeEventListener('keyup', control);
        }
    }

    // Start/Pause Button
    startBtn.addEventListener('click', () => {
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
            document.removeEventListener('keyup', control);
        } else {
            document.addEventListener('keyup', control);
            draw();
            timerId = setInterval(moveDown, 1000);
            if (nextRandom === 0) { // First time starting
                nextRandom = Math.floor(Math.random() * theTetrominoes.length);
            }
            displayShape();
        }
    });

});
