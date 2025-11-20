// client.js
const serverUrl = "ws://localhost:3000";
const socket = new WebSocket(serverUrl);
let GAME_ID = "";
let playerJoined = false;


const PLAYER_ID = "player-" + Math.floor(Math.random() * 1000);
let PLAYER_SIDE = "bottom";
let selectedCell = null;
let isMyTurn = false;

let wins = 0;
let losses = 0;
let gamesPlayed = 0;

function updateScoreboard() {
  document.getElementById('games-played').textContent = gamesPlayed;
  document.getElementById('wins').textContent = wins;
  document.getElementById('losses').textContent = losses;
}

// Show messages on the page
function showMessage(message) {
  const div = document.getElementById("game-messages");
  const p = document.createElement("p");
  p.textContent = message;
  div.appendChild(p);
}

// Get selected monster
function getSelectedMonster() {
  return document.getElementById("monster-select").value;
}

// Convert monster type to board letter
function getMonsterLetter(type) {
  if (!type) return "?";
  const t = type.toLowerCase();
  switch (t) {
    case "vampire":
    case "v": return "V";
    case "werewolf":
    case "w": return "W";
    case "ghost":
    case "g": return "G";
    default: return "?";
  }
}

// Convert board letter to monster type
function getMonsterType(letter) {
  switch (letter) {
    case "V": return "vampire";
    case "W": return "werewolf";
    case "G": return "ghost";
    default: return "unknown";
  }
}

// Combat rules
function doesBeat(attacker, defender) {
  const rules = {
    vampire: "ghost",
    ghost: "werewolf",
    werewolf: "vampire"
  };
  return rules[attacker] === defender;
}

// Handle clicks on the game board
function handleCellClick(evt) {
  if (!playerJoined || !GAME_ID) {
    showMessage("You must join or create a game first.")
  }
  if (!isMyTurn){
    showMessage("Not your turn yet");
  }
  const cell = evt.target;
  const x = parseInt(cell.dataset.x, 10);
  const y = parseInt(cell.dataset.y, 10);
  const cellMonster = cell.textContent;

  // First Click and Place or Select
  if (!selectedCell) {
    if (
      cellMonster === "" &&
      ((PLAYER_SIDE === "bottom" && y === 9) || (PLAYER_SIDE === "top" && y === 0))
    ) {
      const monster = getSelectedMonster();
      const letter = getMonsterLetter(monster);
      cell.textContent = letter;
      showMessage(`Placed ${monster} (${letter}) at (${x}, ${y})`);

      socket.send(JSON.stringify({
        type: "place",
        gameId: GAME_ID,
        playerId: PLAYER_ID,
        x: x,
        y: y,
        monster
      }));
      return;
    } else if (["V", "W", "G"].includes(cellMonster)) {
      selectedCell = cell;
      cell.style.backgroundColor = "#d3f3d3";
      showMessage(`Selected ${cellMonster} at (${x}, ${y})`);
      return;
    }
  }

  // Second Click and Try to Move 
  const fromX = parseInt(selectedCell.dataset.x, 10);
  const fromY = parseInt(selectedCell.dataset.y, 10);

  // Cancel if same cell
  if (fromX === x && fromY === y) {
    selectedCell.style.backgroundColor = "";
    selectedCell = null;
    showMessage("Cancelled selection");
    return;
  }

  const targetLetter = cell.textContent;

  if (["V", "W", "G"].includes(targetLetter)) {
    const attacker = getMonsterType(selectedCell.textContent);
    const defender = getMonsterType(targetLetter);

    if (attacker === defender) {
      showMessage("Can't move onto your own monster");
      return;
    }

    if (doesBeat(attacker, defender)) {
      showMessage(`${attacker} defeats ${defender} at (${x}, ${y})`);
      wins++;
      updateScoreboard();
    } else {
      showMessage(`${attacker} failed to beat ${defender} — move blocked`);
      losses++;
      updateScoreboard;
      return;
    }
  } else if (targetLetter !== "") {
    showMessage("Destination occupied");
    return;
  }

  // Validate movement
  const dx = Math.abs(fromX - x);
  const dy = Math.abs(fromY - y);
  const isStraight = dx === 0 || dy === 0;
  const isShortDiagonal = dx === dy && dx <= 2;

  if (!isStraight && !isShortDiagonal) {
    showMessage("Invalid move — must be straight or diagonal (max 2)");
    return;
  }

  // Move the monster
  const movingLetter = selectedCell.textContent;
  const monsterType = getMonsterType(movingLetter);

  selectedCell.style.backgroundColor = "";
  selectedCell.textContent = "";
  selectedCell = null;

  cell.textContent = movingLetter;
  showMessage(`Moved ${monsterType} to (${x}, ${y})`);

  socket.send(JSON.stringify({
    type: "move",
    gameId: GAME_ID,
    playerId: PLAYER_ID,
    fromX,
    fromY,
    toX: x,
    toY: y,
    monster: monsterType
  }));
}

// Draw the 10x10 board
function drawBoard() {
  const board = document.getElementById("game-board");
  board.innerHTML = "";
  for (let y = 0; y < 10; y++) {
    const row = document.createElement("tr");
    for (let x = 0; x < 10; x++) {
      const cell = document.createElement("td");
      cell.dataset.x = x;
      cell.dataset.y = y;
      cell.addEventListener("click", handleCellClick);
      row.appendChild(cell);
    }
    board.appendChild(row);
  }
}

 // Run on page load
window.onload = () => {
  drawBoard();
  //setting the player side from the dropdown
  const sideSelect = document.getElementById("side-select");
  PLAYER_SIDE = sideSelect.value;
  sideSelect.addEventListener("change", () => {
    PLAYER_SIDE = sideSelect.value;
    showMessage(`Player side set to ${PLAYER_SIDE}`);
  });
  // this is to create the game
  const createBtn = document.getElementById("create-btn");
  createBtn.addEventListener("click", () => {
    const gameId = document.getElementById("game-id-input").value.trim();
    if (gameId === "") {
      showMessage("Please enter a Game ID.");
      return;
    }
    showMessage(`Creating game: ${gameId}`);
    socket.send(JSON.stringify({ type: "create", gameId, playerId: PLAYER_ID }));
  });

  //  to Join the Game
  const joinBtn = document.getElementById("join-btn");
  joinBtn.addEventListener("click", () => {
    const gameId = document.getElementById("game-id-input").value.trim();
    if (gameId === "") {
      showMessage("Please enter a Game ID.");
      return;
    }
    showMessage(`Joining game: ${gameId}`);
    socket.send(JSON.stringify({ type: "join", gameId, playerId: PLAYER_ID }));
  });

  showMessage("Game board rendered");
};

 document.getElementById("create-btn").addEventListener("click", () => {
  const gameId = document.getElementById("game-id-input").value.trim();
  if (!gameId) {
    showMessage("Please enter a Game ID.");
    return;
  }
  GAME_ID = gameId;
  playerJoined = true;
  showMessage(`Creating game: ${GAME_ID}`);
  socket.send(JSON.stringify({ type: "create", gameId: GAME_ID, playerId: PLAYER_ID }));
});

document.getElementById("join-btn").addEventListener("click", () => {
  const gameId = document.getElementById("game-id-input").value.trim();
  if (!gameId) {
    showMessage("Please enter a Game ID.");
    return;
  }
  GAME_ID = gameId;
  playerJoined = true;
  showMessage(`Joining game: ${GAME_ID}`);
  socket.send(JSON.stringify({ type: "join", gameId: GAME_ID, playerId: PLAYER_ID }));
});


// WebSocket Events
 
 socket.addEventListener("open", () => {
  showMessage(`Connected to server as ${PLAYER_ID}`);
});

  socket.addEventListener("message", ({ data }) => {
  const d = JSON.parse(data);

  if (d.type === "update") {
    const cell = document.querySelector(`td[data-x="${d.x}"][data-y="${d.y}"]`);
    if (cell && cell.textContent === "") {
      cell.textContent = getMonsterLetter(d.monster);
      showMessage(`Player ${d.playerId} placed ${d.monster} at (${d.x}, ${d.y})`);
    }
  }

  else if (d.type === "move") {
    const fromCell = document.querySelector(`td[data-x="${d.fromX}"][data-y="${d.fromY}"]`);
    const toCell = document.querySelector(`td[data-x="${d.toX}"][data-y="${d.toY}"]`);
    if (fromCell && toCell) {
      fromCell.textContent = "";
      toCell.textContent = getMonsterLetter(d.monster);
      showMessage(`Player ${d.playerId} moved ${d.monster} to (${d.toX}, ${d.toY})`);
    }
  }

  else if (d.type === "turn") {
  isMyTurn = (d.nextPlayer === PLAYER_ID);
  const turnEl = document.getElementById("turn-indicator");
  if (turnEl) {
    turnEl.textContent = isMyTurn ? "Your turn!" : `Waiting for ${d.nextPlayer}'s turn...`;
  }
  showMessage(isMyTurn ? "Your turn!" : "Waiting for opponent...");
}
  else if (d.type === "error") {
    showMessage('Error: ${d.message}');
  }
});

socket.addEventListener("close", () => {
  showMessage("Disconnected from server");
});