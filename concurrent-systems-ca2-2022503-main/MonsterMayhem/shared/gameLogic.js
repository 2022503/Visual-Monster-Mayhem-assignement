// gameLogic.js
// Core game logic for Monster Mayhem

// Monster types
const MONSTER_TYPES = ["vampire", "werewolf", "ghost"];

// Board size (10x10 grid)
const BOARD_SIZE = 10;

// Determines which monster beats which
const COMBAT_RULES = {
    vampire: "werewolf",   // vampire beats werewolf
    werewolf: "ghost",     // werewolf beats ghost
    ghost: "vampire",      // ghost beats vampire
};
//monster hierarchy to determine which monster is stronger 
const MONSTER_HIERARCHY = {
    vampire: 3,
    werewolf: 2,
    ghost: 1
};

// Initialize a new empty board
function createBoard() {
    const board = [];
    for (let y = 0; y < BOARD_SIZE; y++) {
        const row = new Array(BOARD_SIZE).fill(null);
        board.push(row);
    }
    return board;
}

// Validate if a move is legal
function isValidMove(from, to) {
    const dx = Math.abs(to.x - from.x);
    const dy = Math.abs(to.y - from.y);

    // Allow horizontal/vertical moves any distance
    if ((dx === 0 && dy !== 0) || (dy === 0 && dx !== 0)) return true;

    // Allow diagonal moves up to 2 squares
    if (dx === dy && dx <= 2) return true;

    return false;
}

// Resolve combat when two monsters occupy the same cell
function resolveCombat(monsterA, monsterB) {
    if (!monsterA || !monsterB) return null;

    if (monsterA.type === monsterB.type) {
        // Same type of both monster are removed
        return null;
    }

    if (COMBAT_RULES[monsterA.type] === monsterB.type) {
        return monsterA; // A wins
    }

    if (COMBAT_RULES[monsterB.type] === monsterA.type) {
        return monsterB; // B wins
    }

    // Fallback is use MONSTER_HIERARCHY if combat rule doesn't resolve it
    const rankA = MONSTER_HIERARCHY[monsterA.type] || 0;
    const rankB = MONSTER_HIERARCHY[monsterB.type] || 0;

    if (rankA > rankB) return monsterA;
    if (rankB > rankA) return monsterB;

    
    return null;
}

// Export functions for use in client/server
module.exports = {
    createBoard,
    isValidMove,
    resolveCombat,
    MONSTER_TYPES,
    BOARD_SIZE,
};
