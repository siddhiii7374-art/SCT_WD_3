let boardState = Array(9).fill('');
let currentPlayer = 'X';
let isGameActive = true;
let gameMode = 'pvp';
let aiDifficulty = 'hard';
let scores = { X: 0, O: 0, ties: 0 };

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

const cells = document.querySelectorAll('.cell');
const statusBanner = document.getElementById('status');
const modePvPBtn = document.getElementById('modePvP');
const modeAIBtn = document.getElementById('modeAI');
const aiDiffContainer = document.getElementById('aiDifficultyContainer');
const difficultySelect = document.getElementById('difficulty');
const restartBtn = document.getElementById('restartBtn');
const resetScoreBtn = document.getElementById('resetScoreBtn');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreTiesEl = document.getElementById('scoreTies');
const labelOEl = document.getElementById('labelO');

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(freq, type = 'sine', duration = 0.1) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
modePvPBtn.addEventListener('click', () => setGameMode('pvp'));
modeAIBtn.addEventListener('click', () => setGameMode('ai'));
difficultySelect.addEventListener('change', (e) => {
  aiDifficulty = e.target.value;
  restartGame();
});
restartBtn.addEventListener('click', restartGame);
resetScoreBtn.addEventListener('click', resetScores);

function setGameMode(mode) {
  gameMode = mode;
  if (mode === 'pvp') {
    modePvPBtn.classList.add('active');
    modeAIBtn.classList.remove('active');
    aiDiffContainer.classList.add('hidden');
    labelOEl.textContent = 'Player O';
  } else {
    modeAIBtn.classList.add('active');
    modePvPBtn.classList.remove('active');
    aiDiffContainer.classList.remove('hidden');
    labelOEl.textContent = 'AI';
  }
  restartGame();
}

function handleCellClick(e) {
  const index = e.target.getAttribute('data-index');
  if (boardState[index] !== '' || !isGameActive) return;

  makeMove(index, currentPlayer);

  if (isGameActive && gameMode === 'ai' && currentPlayer === 'O') {
    setTimeout(triggerAIMove, 250);
  }
}

function makeMove(index, player) {
  boardState[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add(player.toLowerCase());

  playSound(player === 'X' ? 440 : 554);

  const winCombo = checkWin(boardState, player);
  if (winCombo) {
    handleWin(player, winCombo);
  } else if (boardState.every(cell => cell !== '')) {
    handleDraw();
  } else {
    currentPlayer = player === 'X' ? 'O' : 'X';
    updateStatus();
  }
}

function updateStatus() {
  if (gameMode === 'ai' && currentPlayer === 'O') {
    statusBanner.textContent = "AI thinking...";
  } else {
    statusBanner.textContent = `Player ${currentPlayer}'s Turn`;
  }
}

function checkWin(board, player) {
  return WINNING_COMBINATIONS.find(combination => {
    return combination.every(index => board[index] === player);
  });
}

function handleWin(winner, combo) {
  isGameActive = false;
  combo.forEach(index => cells[index].classList.add('winning-cell'));
  const winnerName = gameMode === 'ai' && winner === 'O' ? 'AI' : `Player ${winner}`;
  statusBanner.textContent = `🎉 ${winnerName} Wins!`;
  scores[winner]++;
  updateScoreboard();
  playSound(659, 'triangle', 0.25);
}

function handleDraw() {
  isGameActive = false;
  statusBanner.textContent = "It's a Draw!";
  scores.ties++;
  updateScoreboard();
  playSound(220, 'sawtooth', 0.2);
}

function updateScoreboard() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreTiesEl.textContent = scores.ties;
}

function restartGame() {
  boardState = Array(9).fill('');
  currentPlayer = 'X';
  isGameActive = true;
  statusBanner.textContent = "Player X's Turn";

  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
  });
}

function resetScores() {
  scores = { X: 0, O: 0, ties: 0 };
  updateScoreboard();
  restartGame();
}

function triggerAIMove() {
  if (!isGameActive) return;

  let bestIndex;
  const availableMoves = boardState
    .map((val, idx) => (val === '' ? idx : null))
    .filter(val => val !== null);

  if (aiDifficulty === 'easy') {
    bestIndex = availableMoves[Math.floor(Math.random() * availableMoves.length)];
  } else if (aiDifficulty === 'medium') {
    if (Math.random() > 0.5) {
      bestIndex = minimax(boardState, 'O').index;
    } else {
      bestIndex = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
  } else {
    bestIndex = minimax(boardState, 'O').index;
  }

  if (bestIndex !== undefined) {
    makeMove(bestIndex, 'O');
  }
}

function minimax(newBoard, player) {
  const availSpots = newBoard
    .map((val, idx) => (val === '' ? idx : null))
    .filter(val => val !== null);

  if (checkWin(newBoard, 'X')) return { score: -10 };
  if (checkWin(newBoard, 'O')) return { score: 10 };
  if (availSpots.length === 0) return { score: 0 };

  const moves = [];

  for (let i = 0; i < availSpots.length; i++) {
    const move = {};
    move.index = availSpots[i];
    newBoard[availSpots[i]] = player;

    if (player === 'O') {
      const result = minimax(newBoard, 'X');
      move.score = result.score;
    } else {
      const result = minimax(newBoard, 'O');
      move.score = result.score;
    }

    newBoard[availSpots[i]] = '';
    moves.push(move);
  }

  let bestMove;
  if (player === 'O') {
    let bestScore = -10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = 10000;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }

  return moves[bestMove];
}