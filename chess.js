const BOARD_SIZE = 8;

// Piece codes: wP, wR, wN, wB, wQ, wK, bP, ...
let board = [];
let sideToMove = "white";
let selectedSquare = null; // {row, col} or null
let legalMovesForSelected = []; // array of {row, col}
let gameOver = false;

const pieceSymbols = {
  wK: "♔",
  wQ: "♕",
  wR: "♖",
  wB: "♗",
  wN: "♘",
  wP: "♙",
  bK: "♚",
  bQ: "♛",
  bR: "♜",
  bB: "♝",
  bN: "♞",
  bP: "♟︎",
};

function initGame() {
  board = createInitialBoard();
  sideToMove = "white";
  selectedSquare = null;
  legalMovesForSelected = [];
  gameOver = false;

  const boardElement = document.getElementById("board");
  setupBoardSquares(boardElement);

  const newGameButton = document.getElementById("newGameButton");
  newGameButton.removeEventListener("click", handleNewGameClick);
  newGameButton.addEventListener("click", handleNewGameClick);

  setStatus("Your move (White).");
  renderBoard();
}

function handleNewGameClick() {
  initGame();
}

function createInitialBoard() {
  const emptyRow = Array(BOARD_SIZE).fill(null);
  const board = [];

  // Black pieces (top, row 0 and 1)
  board[0] = ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"];
  board[1] = Array(BOARD_SIZE).fill("bP");

  // Empty rows
  for (let r = 2; r <= 5; r++) {
    board[r] = [...emptyRow];
  }

  // White pieces (bottom, row 6 and 7)
  board[6] = Array(BOARD_SIZE).fill("wP");
  board[7] = ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"];

  return board;
}

function setupBoardSquares(boardElement) {
  boardElement.innerHTML = "";
  boardElement.classList.remove("game-over");

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const square = document.createElement("div");
      square.classList.add("square");

      // Chessboard coloring: a1 is dark; in our array row 7, col 0 is a1.
      const isDark = (row + col) % 2 === 1;
      square.classList.add(isDark ? "dark" : "light");

      square.dataset.row = String(row);
      square.dataset.col = String(col);

      square.addEventListener("click", handleSquareClick);
      boardElement.appendChild(square);
    }
  }
}

function renderBoard() {
  const boardElement = document.getElementById("board");
  const squares = boardElement.querySelectorAll(".square");

  squares.forEach((sq) => {
    sq.textContent = "";
    sq.classList.remove("selected", "move-target");
  });

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const idx = row * BOARD_SIZE + col;
      const squareEl = squares[idx];
      const piece = board[row][col];

      if (piece) {
        const symbol = pieceSymbols[piece] || "?";
        squareEl.textContent = symbol;
        squareEl.classList.add(piece[0] === "w" ? "piece-white" : "piece-black");
      }
    }
  }

  if (selectedSquare && !gameOver) {
    const selectedIdx = selectedSquare.row * BOARD_SIZE + selectedSquare.col;
    squares[selectedIdx].classList.add("selected");

    for (const move of legalMovesForSelected) {
      const moveIdx = move.row * BOARD_SIZE + move.col;
      squares[moveIdx].classList.add("move-target");
    }
  }

  if (gameOver) {
    boardElement.classList.add("game-over");
  } else {
    boardElement.classList.remove("game-over");
  }
}

function handleSquareClick(event) {
  if (gameOver) return;

  const row = Number(event.currentTarget.dataset.row);
  const col = Number(event.currentTarget.dataset.col);

  if (sideToMove !== "white") {
    return;
  }

  const piece = board[row][col];
  const isWhitePiece = piece && piece[0] === "w";

  if (!selectedSquare) {
    if (isWhitePiece) {
      selectedSquare = { row, col };
      legalMovesForSelected = generateLegalMovesForSquare(row, col);
    }
  } else {
    const isSameSquare =
      selectedSquare.row === row && selectedSquare.col === col;
    const isLegalTarget = legalMovesForSelected.some(
      (m) => m.row === row && m.col === col
    );

    if (isLegalTarget) {
      applyMove(selectedSquare, { row, col });
      selectedSquare = null;
      legalMovesForSelected = [];

      if (!gameOver) {
        sideToMove = "black";
        setStatus("AI thinking...");
        renderBoard();
        window.setTimeout(aiMove, 500);
      }
    } else if (isSameSquare) {
      selectedSquare = null;
      legalMovesForSelected = [];
    } else if (isWhitePiece) {
      selectedSquare = { row, col };
      legalMovesForSelected = generateLegalMovesForSquare(row, col);
    } else {
      selectedSquare = null;
      legalMovesForSelected = [];
    }
  }

  renderBoard();
}

function setStatus(text) {
  const statusEl = document.getElementById("status");
  if (statusEl) {
    statusEl.textContent = text;
  }
}

function isInsideBoard(row, col) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function getPieceColor(piece) {
  if (!piece) return null;
  return piece[0] === "w" ? "white" : "black";
}

function generateLegalMovesForSquare(row, col) {
  const piece = board[row][col];
  if (!piece) return [];

  const color = getPieceColor(piece);
  if (!color) return [];

  const type = piece[1];
  switch (type) {
    case "P":
      return generatePawnMoves(row, col, color);
    case "N":
      return generateKnightMoves(row, col, color);
    case "B":
      return generateSlidingMoves(row, col, color, [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]);
    case "R":
      return generateSlidingMoves(row, col, color, [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]);
    case "Q":
      return generateSlidingMoves(row, col, color, [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]);
    case "K":
      return generateKingMoves(row, col, color);
    default:
      return [];
  }
}

function generatePawnMoves(row, col, color) {
  const moves = [];
  const direction = color === "white" ? -1 : 1;
  const startRow = color === "white" ? 6 : 1;

  const oneStepRow = row + direction;
  if (isInsideBoard(oneStepRow, col) && !board[oneStepRow][col]) {
    moves.push({ row: oneStepRow, col });

    const twoStepRow = row + 2 * direction;
    if (row === startRow && !board[twoStepRow][col]) {
      moves.push({ row: twoStepRow, col });
    }
  }

  for (const dc of [-1, 1]) {
    const captureRow = row + direction;
    const captureCol = col + dc;
    if (!isInsideBoard(captureRow, captureCol)) continue;
    const target = board[captureRow][captureCol];
    if (target && getPieceColor(target) !== color) {
      moves.push({ row: captureRow, col: captureCol });
    }
  }

  return moves;
}

function generateKnightMoves(row, col, color) {
  const moves = [];
  const deltas = [
    [2, 1],
    [2, -1],
    [-2, 1],
    [-2, -1],
    [1, 2],
    [1, -2],
    [-1, 2],
    [-1, -2],
  ];

  for (const [dr, dc] of deltas) {
    const nr = row + dr;
    const nc = col + dc;
    if (!isInsideBoard(nr, nc)) continue;
    const target = board[nr][nc];
    if (!target || getPieceColor(target) !== color) {
      moves.push({ row: nr, col: nc });
    }
  }

  return moves;
}

function generateSlidingMoves(row, col, color, directions) {
  const moves = [];

  for (const [dr, dc] of directions) {
    let nr = row + dr;
    let nc = col + dc;

    while (isInsideBoard(nr, nc)) {
      const target = board[nr][nc];
      if (!target) {
        moves.push({ row: nr, col: nc });
      } else {
        if (getPieceColor(target) !== color) {
          moves.push({ row: nr, col: nc });
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return moves;
}

function generateKingMoves(row, col, color) {
  const moves = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (!isInsideBoard(nr, nc)) continue;
      const target = board[nr][nc];
      if (!target || getPieceColor(target) !== color) {
        moves.push({ row: nr, col: nc });
      }
    }
  }
  return moves;
}

function applyMove(from, to) {
  const movingPiece = board[from.row][from.col];
  const targetPiece = board[to.row][to.col];

  if (targetPiece && targetPiece[1] === "K") {
    gameOver = true;
  }

  board[to.row][to.col] = movingPiece;
  board[from.row][from.col] = null;

  const color = getPieceColor(movingPiece);
  if (movingPiece[1] === "P") {
    if (color === "white" && to.row === 0) {
      board[to.row][to.col] = "wQ";
    } else if (color === "black" && to.row === BOARD_SIZE - 1) {
      board[to.row][to.col] = "bQ";
    }
  }

  if (gameOver) {
    const winner = color === "white" ? "White" : "Black (AI)";
    setStatus(`Game over: ${winner} wins.`);
  }
}

function getAllLegalMoves(color) {
  const result = [];

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];
      if (!piece || getPieceColor(piece) !== color) continue;
      const moves = generateLegalMovesForSquare(row, col);
      for (const move of moves) {
        result.push({
          from: { row, col },
          to: { row: move.row, col: move.col },
        });
      }
    }
  }

  return result;
}

function aiMove() {
  if (gameOver) return;

  const moves = getAllLegalMoves("black");
  if (moves.length === 0) {
    gameOver = true;
    setStatus("Game over: White has no opposition (AI has no moves).");
    renderBoard();
    return;
  }

  const choice = moves[Math.floor(Math.random() * moves.length)];
  applyMove(choice.from, choice.to);

  sideToMove = "white";

  if (!gameOver) {
    setStatus("Your move (White).");
  }

  renderBoard();
}

window.addEventListener("DOMContentLoaded", () => {
  initGame();
});

