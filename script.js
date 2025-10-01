const board = document.getElementById("gameBoard");
const statusText = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const toggleModeBtn = document.getElementById("toggleModeBtn");

const winLine = document.getElementById("winLine");
const winnerOverlay = document.getElementById("winnerOverlay");
const winnerMessage = document.getElementById("winnerMessage");
const closeOverlay = document.getElementById("closeOverlay");

let cells = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let aiMode = false;

// Winning combinations
const winCombos = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

// Create board cells
function createBoard() {
    board.innerHTML = "";
    // board.innerHTML = '<div id="winLine" class="win-line"></div>';
    cells.forEach((val, index) => {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        if (index == 0 || index == 1 || index == 2) {
            cell.classList.add("cell-topBorder");
        }
        if (index == 6 || index == 7 || index == 8) {
            cell.classList.add("cell-bottomBorder");
        }
        if (index == 0 || index == 3 || index == 6) {
            cell.classList.add("cell-leftBorder");
        }
        if (index == 2 || index == 5 || index == 8) {
            cell.classList.add("cell-rightBorder");
        }

        cell.dataset.index = index;
        cell.textContent = val;
        cell.addEventListener("click", handleCellClick);
        board.appendChild(cell);
    });
    // board.appendChild('<div id="winLine" class="win-line"></div>')
}

function handleCellClick(e) {
    const index = e.target.dataset.index;
    if (!gameActive || cells[index] !== "") return;

    cells[index] = currentPlayer;
    e.target.textContent = currentPlayer;

    if (checkWin(currentPlayer)) {
        statusText.textContent = `Player ${currentPlayer} Wins!`;
        gameActive = false;
        return;
    }

    if (!cells.includes("")) {
        statusText.textContent = "It's a Draw!";
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer}'s Turn`;

    if (aiMode && currentPlayer === "O" && gameActive) {
        setTimeout(aiMove, 500);
    }
}

function aiMove() {
    let available = cells
        .map((val, idx) => val === "" ? idx : null)
        .filter(val => val !== null);

    console.log(available);
    // const choice = available[Math.floor(Math.random() * available.length)];
    const difficulty = document.getElementById("myDropdown").value;
    let choice;

    if (difficulty === "easy") {
        // Random move
        choice = available[Math.floor(Math.random() * available.length)];
    }

    else if (difficulty === "medium") {
        // 50% chance random, 50% best move
        if (Math.random() < 0.5) {
            choice = available[Math.floor(Math.random() * available.length)];
        } else {
            choice = findBestMove();
        }
    }

    else if (difficulty === "hard") {
        // Always best move
        choice = findBestMove();
    }

    cells[choice] = "O";
    board.children[choice].textContent = "O";

    if (checkWin("O")) {
        statusText.textContent = "AI Wins!";
        gameActive = false;
        return;
    }

    if (!cells.includes("")) {
        statusText.textContent = "It's a Draw!";
        gameActive = false;
        return;
    }

    currentPlayer = "X";
    statusText.textContent = `Player ${currentPlayer}'s Turn`;
}

function findBestMove() {
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < cells.length; i++) {
        if (cells[i] === "") {
            cells[i] = "O";
            let score = minimax(cells, 0, false);
            cells[i] = "";
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(boardState, depth, isMaximizing) {
    if (checkWin("O")) return 10 - depth;
    if (checkWin("X")) return depth - 10;
    if (!boardState.includes("")) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === "") {
                boardState[i] = "O";
                let score = minimax(boardState, depth + 1, false);
                boardState[i] = "";
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === "") {
                boardState[i] = "X";
                let score = minimax(boardState, depth + 1, true);
                boardState[i] = "";
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function showWinner(player) {
    winnerMessage.textContent = player === "O" && aiMode ? "AI Wins!" : `Player ${player} Wins!`;
    winnerOverlay.style.display = "flex";
}

// Close overlay resets the game
closeOverlay.addEventListener("click", () => {
    winnerOverlay.style.display = "none";
    resetGame();
});


function checkWin(player) {
    for (let combo of winCombos) {
        if (combo.every(index => cells[index] === player)) {
            // drawWinLine(combo);
            showWinner(player); // show center overlay
            return true;
        }
    }
    return false;
}

// // --- Draw strike-through line ---
// function drawWinLine(combo) {
//     const allCells = document.querySelectorAll(".cell");

//     // Get bounding boxes for the first and last cells in the winning combo
//     const cell1 = allCells[combo[0]].getBoundingClientRect();
//     const cell2 = allCells[combo[2]].getBoundingClientRect();

//     // Get the board wrapper's bounding box (to offset the line inside board)
//     const boardRect = board.getBoundingClientRect();

//     // Calculate center points of the two winning cells
//     const centerX1 = cell1.left + cell1.width / 2 - boardRect.left - 165;
//     const centerY1 = cell1.top + cell1.height / 2 - boardRect.top - 160;
//     const centerX2 = cell2.left + cell2.width / 2 - boardRect.left - 135;
//     const centerY2 = cell2.top + cell2.height / 2 - boardRect.top - 160;

//     // Calculate line length and angle
//     const dx = centerX2 - centerX1;
//     const dy = centerY2 - centerY1;
//     const length = Math.sqrt(dx * dx + dy * dy);
//     const angle = Math.atan2(dy, dx) * 180 / Math.PI;

//     // Apply styles to the win line
//     winLine.style.width = `${length}px`;
//     winLine.style.transform = `translate(${centerX1}px, ${centerY1}px) rotate(${angle}deg)`;
// }

resetBtn.addEventListener("click", resetGame);

toggleModeBtn.addEventListener("click", () => {
    aiMode = !aiMode;
    toggleModeBtn.textContent = aiMode ? "Switch to 2-Player Mode" : "Switch to AI Mode";
    if (aiMode) {
        document.getElementsByClassName("dropdown")[0].style.display = "block";
    }
    else {
        document.getElementsByClassName("dropdown")[0].style.display = "none";
    }
    resetGame();
});

function resetGame() {
    cells.fill("");
    currentPlayer = "X";
    gameActive = true;
    statusText.textContent = "Player X's Turn";
    createBoard();

    // reset win line
    // winLine.style.width = "0";
}

// Initialize game
createBoard();
