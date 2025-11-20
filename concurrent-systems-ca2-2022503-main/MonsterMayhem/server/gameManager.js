// gameManager.js
// Manages game sessions, player states, and game lifecycle

const { createBoard, isValidMove, resolveCombat } = require('../shared/gameLogic');

// Simple in-memory storage for games and players
const games = {};
const players = {}; //Save the individual player info globally
let nextGameId = 1;

// Create a new game session
function createGame(playerId, side) {
    const gameId = `game-${nextGameId++}`;
    games[gameId] = {
        id: gameId,
        board: createBoard(),
        players: {
            [playerId]: {
                id: playerId,
                monsters: [],
                eliminated: false,
                wins: 0,
                losses: 0,
                side: side
            }
        },
        turnOrder: [],
        currentTurnIndex: 0,
        round: 1
    };

    // Also track player globally
    players[playerId] = {
        id: playerId,
        gameId,
        side
    };

    return games[gameId];
}

// Add player to an existing game
function addPlayerToGame(gameId, playerId, side) {
    const game = games[gameId];
    if (game && !game.players[playerId]) {
        game.players[playerId] = {
            id: playerId,
            monsters: [],
            eliminated: false,
            wins: 0,
            losses: 0,
            side
        };

        players[playerId] = {
            id: playerId,
            gameId,
            side
        };
    }
}
// get the current plare's  global information by their ID
function getPlayer(playerId) {
    return players[playerId];
}

// Get a player’s info by ID
function getCurrentPlayerId(gameId) {
    const game = games[gameId];
    return game?.turnOrder[game.currentTurnIndex];
}

// Move to the next player's turn
function nextTurn(gameId) {
    const game = games[gameId];
    if (!game || game.turnOrder.length < 2) return; // No turn logic if only 1 player

    game.currentTurnIndex = (game.currentTurnIndex + 1) % game.turnOrder.length;
}

// Get a game by ID
function getGame(gameId) {
    return games[gameId];
}

// Get a list of all games
function listGames() {
    return Object.values(games);
}

// Track win/loss stats
function updateStats(gameId, winnerId) {
    const game = games[gameId];
    if (!game) return;
    for (const pid in game.players) {
        if (pid === winnerId) {
            game.players[pid].wins++;
        } else {
            game.players[pid].losses++;
        }
    }
}

// Export
module.exports = {
    createGame,
    addPlayerToGame,
    getPlayer,
    getGame,
    listGames,
    updateStats,
    getCurrentPlayerId,  
    nextTurn             
};