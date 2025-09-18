document.addEventListener('DOMContentLoaded', () => {
    // Game state object
    const gameState = {
        board: Array(8).fill().map(() => Array(8).fill(null)),
        turn: 'white',
        selectedPiece: null,
        legalMoves: [],
        moveHistory: [],
        check: false,
        gameOver: false
    };

    // Initialize the game
    function initGame() {
        createBoard();
        setupPieces();
        renderBoard();
        setupEventListeners();
    }

    // Create the chess board DOM elements
    function createBoard() {
        const chessboard = document.getElementById('chessboard');
        chessboard.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                square.id = `square-${row}-${col}`;
                chessboard.appendChild(square);
            }
        }
    }

    // Set up the initial piece positions
    function setupPieces() {
        // Clear the board
        gameState.board = Array(8).fill().map(() => Array(8).fill(null));
        
        // Set up pawns
        for (let col = 0; col < 8; col++) {
            gameState.board[1][col] = { type: 'pawn', color: 'black', hasMoved: false };
            gameState.board[6][col] = { type: 'pawn', color: 'white', hasMoved: false };
        }
        
        // Set up rooks
        gameState.board[0][0] = { type: 'rook', color: 'black', hasMoved: false };
        gameState.board[0][7] = { type: 'rook', color: 'black', hasMoved: false };
        gameState.board[7][0] = { type: 'rook', color: 'white', hasMoved: false };
        gameState.board[7][7] = { type: 'rook', color: 'white', hasMoved: false };
        
        // Set up knights
        gameState.board[0][1] = { type: 'knight', color: 'black' };
        gameState.board[0][6] = { type: 'knight', color: 'black' };
        gameState.board[7][1] = { type: 'knight', color: 'white' };
        gameState.board[7][6] = { type: 'knight', color: 'white' };
        
        // Set up bishops
        gameState.board[0][2] = { type: 'bishop', color: 'black' };
        gameState.board[0][5] = { type: 'bishop', color: 'black' };
        gameState.board[7][2] = { type: 'bishop', color: 'white' };
        gameState.board[7][5] = { type: 'bishop', color: 'white' };
        
        // Set up queens
        gameState.board[0][3] = { type: 'queen', color: 'black' };
        gameState.board[7][3] = { type: 'queen', color: 'white' };
        
        // Set up kings
        gameState.board[0][4] = { type: 'king', color: 'black', hasMoved: false };
        gameState.board[7][4] = { type: 'king', color: 'white', hasMoved: false };
    }

    // Render the board with pieces
    function renderBoard() {
        // Clear all pieces from the board
        document.querySelectorAll('.piece').forEach(el => el.remove());
        
        // Update turn indicator
        document.getElementById('turn-indicator').textContent = 
            `${gameState.turn.charAt(0).toUpperCase() + gameState.turn.slice(1)}'s Turn`;
        
        // Update game status
        document.getElementById('game-status').textContent = gameState.gameOver ? 
            'Game Over' : gameState.check ? 'Check!' : 'Game in progress';
        
        // Render each piece
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = gameState.board[row][col];
                if (piece) {
                    const square = document.getElementById(`square-${row}-${col}`);
                    const pieceElement = document.createElement('div');
                    pieceElement.className = `piece ${piece.color}`;
                    pieceElement.dataset.type = piece.type;
                    pieceElement.dataset.color = piece.color;
                    
                    // Use Unicode characters as fallback
                    const symbols = {
                        white: { king: '♔', queen: '♕', rook: '♖', bishop: '♗', knight: '♘', pawn: '♙' },
                        black: { king: '♚', queen: '♛', rook: '♜', bishop: '♝', knight: '♞', pawn: '♟' }
                    };
                    
                    pieceElement.textContent = symbols[piece.color][piece.type];
                    pieceElement.style.fontSize = '40px';
                    pieceElement.style.lineHeight = '60px';
                    
                    square.appendChild(pieceElement);
                }
            }
        }
        
        // Highlight selected piece and legal moves
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('highlight', 'legal-move', 'check');
        });
        
        if (gameState.selectedPiece) {
            const { row, col } = gameState.selectedPiece;
            document.getElementById(`square-${row}-${col}`).classList.add('highlight');
            
            gameState.legalMoves.forEach(move => {
                document.getElementById(`square-${move.row}-${move.col}`).classList.add('legal-move');
            });
        }
        
        // Highlight king in check
        const kingPos = findKing(gameState.turn);
        if (isSquareUnderAttack(kingPos.row, kingPos.col, gameState.turn)) {
            document.getElementById(`square-${kingPos.row}-${kingPos.col}`).classList.add('check');
            gameState.check = true;
        } else {
            gameState.check = false;
        }
    }

    // Find the king of a given color
    function findKing(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = gameState.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return { row, col };
                }
            }
        }
        throw new Error(`${color} king not found!`);
    }

    // Initialize the game
    initGame();
});
    // Set up event listeners
    function setupEventListeners() {
        // Square click events
        document.querySelectorAll('.square').forEach(square => {
            square.addEventListener('click', handleSquareClick);
        });
        
        // Control buttons
        document.getElementById('new-game').addEventListener('click', resetGame);
        document.getElementById('undo-move').addEventListener('click', undoMove);
    }

    // Handle square clicks
    function handleSquareClick(e) {
        if (gameState.gameOver) return;
        
        const square = e.currentTarget;
        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        
        // If no piece is selected, select this one if it's the current player's piece
        if (!gameState.selectedPiece) {
            const piece = gameState.board[row][col];
            if (piece && piece.color === gameState.turn) {
                gameState.selectedPiece = { row, col };
                gameState.legalMoves = calculateLegalMoves(row, col);
                renderBoard();
            }
        } 
        // If a piece is already selected
        else {
            const selectedRow = gameState.selectedPiece.row;
            const selectedCol = gameState.selectedPiece.col;
            
            // Check if the clicked square is a legal move
            const isLegalMove = gameState.legalMoves.some(move => 
                move.row === row && move.col === col
            );
            
            if (isLegalMove) {
                // Make the move
                makeMove(selectedRow, selectedCol, row, col);
            } 
            // If clicking on another piece of the same color, select that piece instead
            else {
                const piece = gameState.board[row][col];
                if (piece && piece.color === gameState.turn) {
                    gameState.selectedPiece = { row, col };
                    gameState.legalMoves = calculateLegalMoves(row, col);
                    renderBoard();
                } else {
                    // Deselect if clicking on an illegal square
                    gameState.selectedPiece = null;
                    gameState.legalMoves = [];
                    renderBoard();
                }
            }
        }
    }

    // Make a move on the board
    function makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = gameState.board[fromRow][fromCol];
        const targetPiece = gameState.board[toRow][toCol];
        
        // Create a move record
        const moveRecord = {
            piece: { ...piece },
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            captured: targetPiece ? { ...targetPiece } : null,
            promotion: null,
            isCastle: false,
            previousState: JSON.parse(JSON.stringify(gameState.board))
        };
        
        // Move the piece
        gameState.board[toRow][toCol] = piece;
        gameState.board[fromRow][fromCol] = null;
        
        // Mark the piece as moved
        if (piece.type === 'pawn' || piece.type === 'rook' || piece.type === 'king') {
            piece.hasMoved = true;
        }
        
        // Handle pawn promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            // For simplicity, we'll always promote to queen
            gameState.board[toRow][toCol].type = 'queen';
            moveRecord.promotion = 'queen';
        }
        
        // Add to move history
        gameState.moveHistory.push(moveRecord);
        updateMoveHistory();
        
        // Switch turns
        gameState.turn = gameState.turn === 'white' ? 'black' : 'white';
        
        // Check for checkmate or stalemate
        checkGameEnd();
        
        // Clear selection and render the board
        gameState.selectedPiece = null;
        gameState.legalMoves = [];
        renderBoard();
    }

    // Update the move history display
    function updateMoveHistory() {
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';
        
        // Group moves into pairs (white and black)
        for (let i = 0; i < gameState.moveHistory.length; i += 2) {
            const movePair = document.createElement('div');
            movePair.className = 'move-pair';
            
            const whiteMove = document.createElement('div');
            whiteMove.className = 'move-entry';
            whiteMove.textContent = `${i/2 + 1}. ${formatMove(gameState.moveHistory[i])}`;
            
            movePair.appendChild(whiteMove);
            
            if (i + 1 < gameState.moveHistory.length) {
                const blackMove = document.createElement('div');
                blackMove.className = 'move-entry';
                blackMove.textContent = formatMove(gameState.moveHistory[i + 1]);
                movePair.appendChild(blackMove);
            }
            
            historyList.appendChild(movePair);
        }
        
        // Scroll to bottom
        historyList.scrollTop = historyList.scrollHeight;
    }

    // Format a move for display
    function formatMove(move) {
        const pieceSymbol = getPieceSymbol(move.piece.type);
        const fromSquare = `${String.fromCharCode(97 + move.from.col)}${8 - move.from.row}`;
        const toSquare = `${String.fromCharCode(97 + move.to.col)}${8 - move.to.row}`;
        
        let moveText = pieceSymbol;
        
        // For pawn captures, include the file
        if (move.piece.type === 'pawn' && move.captured) {
            moveText += fromSquare[0];
        }
        
        // Add capture symbol
        if (move.captured) {
            moveText += 'x';
        }
        
        moveText += toSquare;
        
        // Add promotion notation
        if (move.promotion) {
            moveText += `=${move.promotion.toUpperCase()}`;
        }
        
        return moveText;
    }

    // Get symbol for a piece
    function getPieceSymbol(type) {
        const symbols = {
            king: 'K',
            queen: 'Q',
            rook: 'R',
            bishop: 'B',
            knight: 'N',
            pawn: ''
        };
        return symbols[type] || '';
    }

    // Reset the game
    function resetGame() {
        gameState.turn = 'white';
        gameState.selectedPiece = null;
        gameState.legalMoves = [];
        gameState.moveHistory = [];
        gameState.check = false;
        gameState.gameOver = false;
        
        setupPieces();
        renderBoard();
        document.getElementById('history-list').innerHTML = '';
    }

    // Undo the last move
    function undoMove() {
        if (gameState.moveHistory.length === 0) return;
        
        const lastMove = gameState.moveHistory.pop();
        
        // Restore the board to its previous state
        gameState.board = lastMove.previousState;
        
        // Switch turns back
        gameState.turn = gameState.turn === 'white' ? 'black' : 'white';
        
        // Reset game over status
        gameState.gameOver = false;
        
        // Update the display
        updateMoveHistory();
        renderBoard();
    }
        // Calculate legal moves for a piece
        function calculateLegalMoves(row, col) {
            const piece = gameState.board[row][col];
            if (!piece) return [];
            
            const moves = [];
            
            switch (piece.type) {
                case 'pawn':
                    calculatePawnMoves(row, col, piece, moves);
                    break;
                case 'rook':
                    calculateRookMoves(row, col, piece, moves);
                    break;
                case 'knight':
                    calculateKnightMoves(row, col, piece, moves);
                    break;
                case 'bishop':
                    calculateBishopMoves(row, col, piece, moves);
                    break;
                case 'queen':
                    calculateQueenMoves(row, col, piece, moves);
                    break;
                case 'king':
                    calculateKingMoves(row, col, piece, moves);
                    break;
            }
            
            // Filter out moves that would leave the king in check
            return moves.filter(move => {
                // Simulate the move
                const originalPiece = gameState.board[move.row][move.col];
                gameState.board[move.row][move.col] = piece;
                gameState.board[row][col] = null;
                
                // Find the king's position
                const kingPos = findKing(piece.color);
                
                // Check if the king is under attack
                const inCheck = isSquareUnderAttack(kingPos.row, kingPos.col, piece.color);
                
                // Undo the simulated move
                gameState.board[row][col] = piece;
                gameState.board[move.row][move.col] = originalPiece;
                
                return !inCheck;
            });
        }
    
        // Calculate pawn moves
        function calculatePawnMoves(row, col, piece, moves) {
            const direction = piece.color === 'white' ? -1 : 1;
            
            // Forward move
            if (isInBounds(row + direction, col) && !gameState.board[row + direction][col]) {
                moves.push({ row: row + direction, col });
                
                // Double move from starting position
                if (!piece.hasMoved && isInBounds(row + 2 * direction, col) && 
                    !gameState.board[row + 2 * direction][col] && !gameState.board[row + direction][col]) {
                    moves.push({ row: row + 2 * direction, col });
                }
            }
            
            // Capture moves
            for (const colOffset of [-1, 1]) {
                const newCol = col + colOffset;
                if (isInBounds(row + direction, newCol)) {
                    const targetPiece = gameState.board[row + direction][newCol];
                    if (targetPiece && targetPiece.color !== piece.color) {
                        moves.push({ row: row + direction, col: newCol });
                    }
                }
            }
        }
    
        // Calculate rook moves
        function calculateRookMoves(row, col, piece, moves) {
            const directions = [
                { dr: -1, dc: 0 }, // up
                { dr: 1, dc: 0 },  // down
                { dr: 0, dc: -1 }, // left
                { dr: 0, dc: 1 }    // right
            ];
            
            calculateSlidingMoves(row, col, piece, directions, moves);
        }
    
        // Calculate knight moves
        function calculateKnightMoves(row, col, piece, moves) {
            const knightMoves = [
                { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
                { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
                { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
                { dr: 2, dc: -1 },   { dr: 2, dc: 1 }
            ];
            
            for (const move of knightMoves) {
                const newRow = row + move.dr;
                const newCol = col + move.dc;
                
                if (isInBounds(newRow, newCol)) {
                    const targetPiece = gameState.board[newRow][newCol];
                    if (!targetPiece || targetPiece.color !== piece.color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                }
            }
        }
    
        // Calculate bishop moves
        function calculateBishopMoves(row, col, piece, moves) {
            const directions = [
                { dr: -1, dc: -1 }, // up-left
                { dr: -1, dc: 1 },  // up-right
                { dr: 1, dc: -1 },   // down-left
                { dr: 1, dc: 1 }    // down-right
            ];
            
            calculateSlidingMoves(row, col, piece, directions, moves);
        }
    
        // Calculate queen moves
        function calculateQueenMoves(row, col, piece, moves) {
            calculateRookMoves(row, col, piece, moves);
            calculateBishopMoves(row, col, piece, moves);
        }
    
        // Calculate king moves
        function calculateKingMoves(row, col, piece, moves) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    
                    const newRow = row + dr;
                    const newCol = col + dc;
                    
                    if (isInBounds(newRow, newCol)) {
                        const targetPiece = gameState.board[newRow][newCol];
                        if (!targetPiece || targetPiece.color !== piece.color) {
                            if (!isSquareUnderAttack(newRow, newCol, piece.color)) {
                                moves.push({ row: newRow, col: newCol });
                            }
                        }
                    }
                }
            }
        }
    
        // Helper function for sliding pieces
        function calculateSlidingMoves(row, col, piece, directions, moves) {
            for (const dir of directions) {
                for (let i = 1; i < 8; i++) {
                    const newRow = row + dir.dr * i;
                    const newCol = col + dir.dc * i;
                    
                    if (!isInBounds(newRow, newCol)) break;
                    
                    const targetPiece = gameState.board[newRow][newCol];
                    
                    if (!targetPiece) {
                        moves.push({ row: newRow, col: newCol });
                    } else {
                        if (targetPiece.color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                        break;
                    }
                }
            }
        }
    
        // Check if coordinates are within bounds
        function isInBounds(row, col) {
            return row >= 0 && row < 8 && col >= 0 && col < 8;
        }
    
        // Check if a square is under attack
        function isSquareUnderAttack(row, col, color) {
            const opponentColor = color === 'white' ? 'black' : 'white';
            
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const piece = gameState.board[r][c];
                    if (piece && piece.color === opponentColor) {
                        const temp = gameState.board[row][col];
                        gameState.board[row][col] = { type: 'pawn', color };
                        
                        const moves = calculateLegalMoves(r, c);
                        
                        gameState.board[row][col] = temp;
                        
                        if (moves.some(move => move.row === row && move.col === col)) {
                            return true;
                        }
                    }
                }
            }
            
            return false;
        }
    
        // Check if the game has ended
        function checkGameEnd() {
            const currentColor = gameState.turn;
            let hasLegalMoves = false;
            
            // Check all pieces of the current color for any legal moves
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = gameState.board[row][col];
                    if (piece && piece.color === currentColor) {
                        const moves = calculateLegalMoves(row, col);
                        if (moves.length > 0) {
                            hasLegalMoves = true;
                            break;
                        }
                    }
                }
                if (hasLegalMoves) break;
            }
            
            if (!hasLegalMoves) {
                const kingPos = findKing(currentColor);
                if (isSquareUnderAttack(kingPos.row, kingPos.col, currentColor)) {
                    // Checkmate
                    document.getElementById('game-status').textContent = 
                        `Checkmate! ${currentColor === 'white' ? 'Black' : 'White'} wins!`;
                } else {
                    // Stalemate
                    document.getElementById('game-status').textContent = 'Stalemate! Game drawn.';
                }
                gameState.gameOver = true;
            }
        }
        document.addEventListener('DOMContentLoaded', () => {
            // Game state
            const gameState = {
                board: Array(8).fill().map(() => Array(8).fill(null)),
                turn: 'white',
                selectedPiece: null,
                legalMoves: [],
                moveHistory: [],
                check: false,
                gameOver: false
            };
        
            // Initialize the game
            function initGame() {
                createBoard();
                setupPieces();
                renderBoard();
                setupEventListeners();
            }
        
            // Create the chess board
            function createBoard() {
                const chessboard = document.getElementById('chessboard');
                chessboard.innerHTML = '';
                
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        const square = document.createElement('div');
                        square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                        square.dataset.row = row;
                        square.dataset.col = col;
                        square.id = `square-${row}-${col}`;
                        chessboard.appendChild(square);
                    }
                }
            }
        
            // Set up the initial piece positions
            function setupPieces() {
                // Clear the board
                gameState.board = Array(8).fill().map(() => Array(8).fill(null));
                
                // Set up pawns
                for (let col = 0; col < 8; col++) {
                    gameState.board[1][col] = { type: 'pawn', color: 'black', hasMoved: false };
                    gameState.board[6][col] = { type: 'pawn', color: 'white', hasMoved: false };
                }
                
                // Set up rooks
                gameState.board[0][0] = { type: 'rook', color: 'black', hasMoved: false };
                gameState.board[0][7] = { type: 'rook', color: 'black', hasMoved: false };
                gameState.board[7][0] = { type: 'rook', color: 'white', hasMoved: false };
                gameState.board[7][7] = { type: 'rook', color: 'white', hasMoved: false };
                
                // Set up knights
                gameState.board[0][1] = { type: 'knight', color: 'black' };
                gameState.board[0][6] = { type: 'knight', color: 'black' };
                gameState.board[7][1] = { type: 'knight', color: 'white' };
                gameState.board[7][6] = { type: 'knight', color: 'white' };
                
                // Set up bishops
                gameState.board[0][2] = { type: 'bishop', color: 'black' };
                gameState.board[0][5] = { type: 'bishop', color: 'black' };
                gameState.board[7][2] = { type: 'bishop', color: 'white' };
                gameState.board[7][5] = { type: 'bishop', color: 'white' };
                
                // Set up queens
                gameState.board[0][3] = { type: 'queen', color: 'black' };
                gameState.board[7][3] = { type: 'queen', color: 'white' };
                
                // Set up kings
                gameState.board[0][4] = { type: 'king', color: 'black', hasMoved: false };
                gameState.board[7][4] = { type: 'king', color: 'white', hasMoved: false };
            }
        
            // Render the board with pieces
            function renderBoard() {
                // Clear all pieces from the board
                document.querySelectorAll('.piece').forEach(el => el.remove());
                
                // Update turn indicator
                document.getElementById('turn-indicator').textContent = 
                    `${gameState.turn.charAt(0).toUpperCase() + gameState.turn.slice(1)}'s Turn`;
                
                // Update game status
                document.getElementById('game-status').textContent = gameState.gameOver ? 
                    'Game Over' : gameState.check ? 'Check!' : 'Game in progress';
                
                // Render each piece
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        const piece = gameState.board[row][col];
                        if (piece) {
                            const square = document.getElementById(`square-${row}-${col}`);
                            const pieceElement = document.createElement('div');
                            pieceElement.className = `piece ${piece.color}`;
                            pieceElement.dataset.type = piece.type;
                            pieceElement.dataset.color = piece.color;
                            
                            // Use Unicode characters
                            const symbols = {
                                white: { king: '♔', queen: '♕', rook: '♖', bishop: '♗', knight: '♘', pawn: '♙' },
                                black: { king: '♚', queen: '♛', rook: '♜', bishop: '♝', knight: '♞', pawn: '♟' }
                            };
                            
                            pieceElement.textContent = symbols[piece.color][piece.type];
                            square.appendChild(pieceElement);
                        }
                    }
                }
                
                // Highlight selected piece and legal moves
                document.querySelectorAll('.square').forEach(square => {
                    square.classList.remove('highlight', 'legal-move', 'check');
                });
                
                if (gameState.selectedPiece) {
                    const { row, col } = gameState.selectedPiece;
                    document.getElementById(`square-${row}-${col}`).classList.add('highlight');
                    
                    gameState.legalMoves.forEach(move => {
                        document.getElementById(`square-${move.row}-${move.col}`).classList.add('legal-move');
                    });
                }
                
                // Highlight king in check
                const kingPos = findKing(gameState.turn);
                if (isSquareUnderAttack(kingPos.row, kingPos.col, gameState.turn)) {
                    document.getElementById(`square-${kingPos.row}-${kingPos.col}`).classList.add('check');
                    gameState.check = true;
                } else {
                    gameState.check = false;
                }
            }
        
            // Set up event listeners
            function setupEventListeners() {
                // Square click events
                document.querySelectorAll('.square').forEach(square => {
                    square.addEventListener('click', handleSquareClick);
                });
                
                // Control buttons
                document.getElementById('new-game').addEventListener('click', resetGame);
                document.getElementById('undo-move').addEventListener('click', undoMove);
            }
        
            // Handle square clicks
            function handleSquareClick(e) {
                if (gameState.gameOver) return;
                
                const square = e.currentTarget;
                const row = parseInt(square.dataset.row);
                const col = parseInt(square.dataset.col);
                
                // If no piece is selected, select this one if it's the current player's piece
                if (!gameState.selectedPiece) {
                    const piece = gameState.board[row][col];
                    if (piece && piece.color === gameState.turn) {
                        gameState.selectedPiece = { row, col };
                        gameState.legalMoves = calculateLegalMoves(row, col);
                        renderBoard();
                    }
                } 
                // If a piece is already selected
                else {
                    const selectedRow = gameState.selectedPiece.row;
                    const selectedCol = gameState.selectedPiece.col;
                    
                    // Check if the clicked square is a legal move
                    const isLegalMove = gameState.legalMoves.some(move => 
                        move.row === row && move.col === col
                    );
                    
                    if (isLegalMove) {
                        // Make the move
                        makeMove(selectedRow, selectedCol, row, col);
                    } 
                    // If clicking on another piece of the same color, select that piece instead
                    else {
                        const piece = gameState.board[row][col];
                        if (piece && piece.color === gameState.turn) {
                            gameState.selectedPiece = { row, col };
                            gameState.legalMoves = calculateLegalMoves(row, col);
                            renderBoard();
                        } else {
                            // Deselect if clicking on an illegal square
                            gameState.selectedPiece = null;
                            gameState.legalMoves = [];
                            renderBoard();
                        }
                    }
                }
            }
        
            // Make a move on the board
            function makeMove(fromRow, fromCol, toRow, toCol) {
                const piece = gameState.board[fromRow][fromCol];
                const targetPiece = gameState.board[toRow][toCol];
                
                // Create a move record
                const moveRecord = {
                    piece: { ...piece },
                    from: { row: fromRow, col: fromCol },
                    to: { row: toRow, col: toCol },
                    captured: targetPiece ? { ...targetPiece } : null,
                    promotion: null,
                    previousState: JSON.parse(JSON.stringify(gameState.board))
                };
                
                // Move the piece
                gameState.board[toRow][toCol] = piece;
                gameState.board[fromRow][fromCol] = null;
                
                // Mark the piece as moved
                if (piece.type === 'pawn' || piece.type === 'rook' || piece.type === 'king') {
                    piece.hasMoved = true;
                }
                
                // Handle pawn promotion
                if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
                    // For simplicity, we'll always promote to queen
                    gameState.board[toRow][toCol].type = 'queen';
                    moveRecord.promotion = 'queen';
                }
                
                // Add to move history
                gameState.moveHistory.push(moveRecord);
                updateMoveHistory();
                
                // Switch turns
                gameState.turn = gameState.turn === 'white' ? 'black' : 'white';
                
                // Check for checkmate or stalemate
                checkGameEnd();
                
                // Clear selection and render the board
                gameState.selectedPiece = null;
                gameState.legalMoves = [];
                renderBoard();
            }
        
            // Update the move history display
            function updateMoveHistory() {
                const historyList = document.getElementById('history-list');
                historyList.innerHTML = '';
                
                // Group moves into pairs (white and black)
                for (let i = 0; i < gameState.moveHistory.length; i += 2) {
                    const movePair = document.createElement('div');
                    movePair.className = 'move-pair';
                    
                    const whiteMove = document.createElement('div');
                    whiteMove.className = 'move-entry';
                    whiteMove.textContent = `${i/2 + 1}. ${formatMove(gameState.moveHistory[i])}`;
                    
                    movePair.appendChild(whiteMove);
                    
                    if (i + 1 < gameState.moveHistory.length) {
                        const blackMove = document.createElement('div');
                        blackMove.className = 'move-entry';
                        blackMove.textContent = formatMove(gameState.moveHistory[i + 1]);
                        movePair.appendChild(blackMove);
                    }
                    
                    historyList.appendChild(movePair);
                }
                
                // Scroll to bottom
                historyList.scrollTop = historyList.scrollHeight;
            }
        
            // Format a move for display
            function formatMove(move) {
                const pieceSymbol = getPieceSymbol(move.piece.type);
                const fromSquare = `${String.fromCharCode(97 + move.from.col)}${8 - move.from.row}`;
                const toSquare = `${String.fromCharCode(97 + move.to.col)}${8 - move.to.row}`;
                
                let moveText = pieceSymbol;
                
                // For pawn captures, include the file
                if (move.piece.type === 'pawn' && move.captured) {
                    moveText += fromSquare[0];
                }
                
                // Add capture symbol
                if (move.captured) {
                    moveText += 'x';
                }
                
                moveText += toSquare;
                
                // Add promotion notation
                if (move.promotion) {
                    moveText += `=${move.promotion.toUpperCase()}`;
                }
                
                return moveText;
            }
        
            // Get symbol for a piece
            function getPieceSymbol(type) {
                const symbols = {
                    king: 'K',
                    queen: 'Q',
                    rook: 'R',
                    bishop: 'B',
                    knight: 'N',
                    pawn: ''
                };
                return symbols[type] || '';
            }
        
            // Reset the game
            function resetGame() {
                gameState.turn = 'white';
                gameState.selectedPiece = null;
                gameState.legalMoves = [];
                gameState.moveHistory = [];
                gameState.check = false;
                gameState.gameOver = false;
                
                setupPieces();
                renderBoard();
                document.getElementById('history-list').innerHTML = '';
            }
        
            // Undo the last move
            function undoMove() {
                if (gameState.moveHistory.length === 0) return;
                
                const lastMove = gameState.moveHistory.pop();
                
                // Restore the board to its previous state
                gameState.board = lastMove.previousState;
                
                // Switch turns back
                gameState.turn = gameState.turn === 'white' ? 'black' : 'white';
                
                // Reset game over status
                gameState.gameOver = false;
                
                // Update the display
                updateMoveHistory();
                renderBoard();
            }
        
            // Calculate legal moves for a piece
            function calculateLegalMoves(row, col) {
                const piece = gameState.board[row][col];
                if (!piece) return [];
                
                const moves = [];
                
                switch (piece.type) {
                    case 'pawn':
                        calculatePawnMoves(row, col, piece, moves);
                        break;
                    case 'rook':
                        calculateRookMoves(row, col, piece, moves);
                        break;
                    case 'knight':
                        calculateKnightMoves(row, col, piece, moves);
                        break;
                    case 'bishop':
                        calculateBishopMoves(row, col, piece, moves);
                        break;
                    case 'queen':
                        calculateQueenMoves(row, col, piece, moves);
                        break;
                    case 'king':
                        calculateKingMoves(row, col, piece, moves);
                        break;
                }
                
                // Filter out moves that would leave the king in check
                return moves.filter(move => {
                    // Simulate the move
                    const originalPiece = gameState.board[move.row][move.col];
                    gameState.board[move.row][move.col] = piece;
                    gameState.board[row][col] = null;
                    
                    // Find the king's position
                    const kingPos = findKing(piece.color);
                    
                    // Check if the king is under attack
                    const inCheck = isSquareUnderAttack(kingPos.row, kingPos.col, piece.color);
                    
                    // Undo the simulated move
                    gameState.board[row][col] = piece;
                    gameState.board[move.row][move.col] = originalPiece;
                    
                    return !inCheck;
                });
            }
        
            // Calculate pawn moves
            function calculatePawnMoves(row, col, piece, moves) {
                const direction = piece.color === 'white' ? -1 : 1;
                
                // Forward move
                if (isInBounds(row + direction, col) && !gameState.board[row + direction][col]) {
                    moves.push({ row: row + direction, col });
                    
                    // Double move from starting position
                    if (!piece.hasMoved && isInBounds(row + 2 * direction, col) && 
                        !gameState.board[row + 2 * direction][col] && !gameState.board[row + direction][col]) {
                        moves.push({ row: row + 2 * direction, col });
                    }
                }
                
                // Capture moves
                for (const colOffset of [-1, 1]) {
                    const newCol = col + colOffset;
                    if (isInBounds(row + direction, newCol)) {
                        const targetPiece = gameState.board[row + direction][newCol];
                        if (targetPiece && targetPiece.color !== piece.color) {
                            moves.push({ row: row + direction, col: newCol });
                        }
                    }
                }
            }
        
            // Calculate rook moves
            function calculateRookMoves(row, col, piece, moves) {
                const directions = [
                    { dr: -1, dc: 0 }, // up
                    { dr: 1, dc: 0 },  // down
                    { dr: 0, dc: -1 }, // left
                    { dr: 0, dc: 1 }    // right
                ];
                
                calculateSlidingMoves(row, col, piece, directions, moves);
            }
        
            // Calculate knight moves
            function calculateKnightMoves(row, col, piece, moves) {
                const knightMoves = [
                    { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
                    { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
                    { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
                    { dr: 2, dc: -1 },   { dr: 2, dc: 1 }
                ];
                
                for (const move of knightMoves) {
                    const newRow = row + move.dr;
                    const newCol = col + move.dc;
                    
                    if (isInBounds(newRow, newCol)) {
                        const targetPiece = gameState.board[newRow][newCol];
                        if (!targetPiece || targetPiece.color !== piece.color) {
                            moves.push({ row: newRow, col: newCol });
                        }
                    }
                }
            }
        
            // Calculate bishop moves
            function calculateBishopMoves(row, col, piece, moves) {
                const directions = [
                    { dr: -1, dc: -1 }, // up-left
                    { dr: -1, dc: 1 },  // up-right
                    { dr: 1, dc: -1 },   // down-left
                    { dr: 1, dc: 1 }    // down-right
                ];
                
                calculateSlidingMoves(row, col, piece, directions, moves);
            }
        
            // Calculate queen moves
            function calculateQueenMoves(row, col, piece, moves) {
                calculateRookMoves(row, col, piece, moves);
                calculateBishopMoves(row, col, piece, moves);
            }
        
            // Calculate king moves
            function calculateKingMoves(row, col, piece, moves) {
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        
                        const newRow = row + dr;
                        const newCol = col + dc;
                        
                        if (isInBounds(newRow, newCol)) {
                            const targetPiece = gameState.board[newRow][newCol];
                            if (!targetPiece || targetPiece.color !== piece.color) {
                                if (!isSquareUnderAttack(newRow, newCol, piece.color)) {
                                    moves.push({ row: newRow, col: newCol });
                                }
                            }
                        }
                    }
                }
            }
        
            // Helper function for sliding pieces
            function calculateSlidingMoves(row, col, piece, directions, moves) {
                for (const dir of directions) {
                    for (let i = 1; i < 8; i++) {
                        const newRow = row + dir.dr * i;
                        const newCol = col + dir.dc * i;
                        
                        if (!isInBounds(newRow, newCol)) break;
                        
                        const targetPiece = gameState.board[newRow][newCol];
                        
                        if (!targetPiece) {
                            moves.push({ row: newRow, col: newCol });
                        } else {
                            if (targetPiece.color !== piece.color) {
                                moves.push({ row: newRow, col: newCol });
                            }
                            break;
                        }
                    }
                }
            }
        
            // Check if coordinates are within bounds
            function isInBounds(row, col) {
                return row >= 0 && row < 8 && col >= 0 && col < 8;
            }
        
            // Check if a square is under attack
            function isSquareUnderAttack(row, col, color) {
                const opponentColor = color === 'white' ? 'black' : 'white';
                
                for (let r = 0; r < 8; r++) {
                    for (let c = 0; c < 8; c++) {
                        const piece = gameState.board[r][c];
                        if (piece && piece.color === opponentColor) {
                            const temp = gameState.board[row][col];
                            gameState.board[row][col] = { type: 'pawn', color };
                            
                            const moves = calculateLegalMoves(r, c);
                            
                            gameState.board[row][col] = temp;
                            
                            if (moves.some(move => move.row === row && move.col === col)) {
                                return true;
                            }
                        }
                    }
                }
                
                return false;
            }
        
            // Check if the game has ended
            function checkGameEnd() {
                const currentColor = gameState.turn;
                let hasLegalMoves = false;
                
                // Check all pieces of the current color for any legal moves
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        const piece = gameState.board[row][col];
                        if (piece && piece.color === currentColor) {
                            const moves = calculateLegalMoves(row, col);
                            if (moves.length > 0) {
                                hasLegalMoves = true;
                                break;
                            }
                        }
                    }
                    if (hasLegalMoves) break;
                }
                
                if (!hasLegalMoves) {
                    const kingPos = findKing(currentColor);
                    if (isSquareUnderAttack(kingPos.row, kingPos.col, currentColor)) {
                        // Checkmate
                        document.getElementById('game-status').textContent = 
                            `Checkmate! ${currentColor === 'white' ? 'Black' : 'White'} wins!`;
                    } else {
                        // Stalemate
                        document.getElementById('game-status').textContent = 'Stalemate! Game drawn.';
                    }
                    gameState.gameOver = true;
                }
            }
        
            // Find the king of a given color
            function findKing(color) {
                for (let row = 0; row < 8; row++) {
                    for (let col = 0; col < 8; col++) {
                        const piece = gameState.board[row][col];
                        if (piece && piece.type === 'king' && piece.color === color) {
                            return { row, col };
                        }
                    }
                }
                throw new Error(`${color} king not found!`);
            }
        
            // Initialize the game
            initGame();
        });