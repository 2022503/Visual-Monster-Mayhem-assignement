// server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

// In-memory storage for multiple games
const games = {}; // { gameId: { board, clients  players, currentTurn, processingMove} }

// Serve static files from /client
const server = http.createServer((req, res) => {
    const filePath = './client' + (req.url === '/' ? '/index.html' : req.url);
    const ext = path.extname(filePath).toLowerCase();

    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg'
    };

    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            res.end('404 - Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

      // setting up WebSocket server
   const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (message) => {
        let data;
        try {
            data = JSON.parse(message);
        } catch (err) {
            console.error("Invalid JSON received:", message);
            return;
        }

        const { type, gameId, playerId, monster, x, y, fromX, fromY, toX, toY } = data;

        // create new game state if it does not exists
        if (!games[gameId]) {
            games[gameId] = {
                board: Array.from({ length: 10 }, () => Array(10).fill("")),
                clients: new Set(),
                players: new Set(),
                currentTurn: null,
                processingMove: false
            };
        }

        const game = games[gameId];
        game.clients.add(ws);
        game.players.add(playerId);
        //this handles the monster placement
        if (type === "place") {
            console.log(`Player ${playerId} placed ${monster} at (${x}, ${y})`);
            game.board[y][x] = monster;
            //setting the first play's turn
            if (!game.currentTurn) {
                game.currentTurn = playerId;
            }

            broadcast(game.clients, {
                type: "update",
                gameId,
                playerId,
                x,
                y,
                monster
            });
        
           
        }
            //this handles the monster movements
        if (type === "move") {
            if (game.currentTurn !== playerId){
                ws.send(JSON.stringify({type: "error", massage: "Not your turn"}))
            }
            if (game.processingMove) return;
            console.log(`Player ${playerId} moved ${monster} from (${fromX}, ${fromY}) to (${toX}, ${toY})`);
            //this is to update the board 
            game.board[fromY][fromX] = "";
            game.board[toY][toX] = monster;
                //this is to notify all the clients about the moves 
           broadcast(game.clients, {
                type: "move",
                gameId,
                playerId,
                fromX,
                fromY,
                toX,
                toY,
                monster
            });
            //switching turns to the next player
           const players = Array.from(game.players);
           const currentIndex = players.indexOf(playerId);
           const nextPlayer = players[(currentIndex + 1) % players.length];
           game.currentTurn = nextPlayer;
           game.processingMove = false;
            //this is to notify all the clients whose turn it is
           broadcast(game.clients, {
           type: "turn",
           nextPlayer
        });
        }
    });
    //this part is to clean up when disconnect 
    ws.on('close', () => {
        console.log("Client disconnected");
        for (const gameId in games){
            game[gameId].client.delete(ws);
        }
        
    });
});
     //this sends a message to all the clients connected
    function broadcast(clients, message) {
        const data = JSON.stringify(message);
        clients.forEach(client => {
            if (client.readyState == WebSocket.OPEN){
                client.send(data);
            }
        });
    }

  // Start HTTP and the WebSocket server
  const PORT = 3000;
  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
