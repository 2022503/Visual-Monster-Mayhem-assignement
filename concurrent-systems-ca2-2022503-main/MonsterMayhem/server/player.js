// player.js
// Defines the Player class for Monster Mayhem

class Player {
    constructor(id, side = "bottom") {
        this.id = id;               // Unique player ID
        this.side = side;           // "top" or "bottom"
        this.monsters = [];         // Track monsters this player has placed
        this.eliminated = false;    // True if player is out of the game
        this.wins = 0;              // Number of wins
        this.losses = 0;            // Number of losses
    }

    addMonster(monster) {
        this.monsters.push(monster);
    }

    removeMonsterAt(x, y) {
        this.monsters = this.monsters.filter(m => m.x !== x || m.y !== y);
    }

    hasMonsterAt(x, y) {
        return this.monsters.some(m => m.x === x && m.y === y);
    }

    recordWin() {
        this.wins++;
    }

    recordLoss() {
        this.losses++;
    }
}

module.exports = Player;
