:root {
    --light-square: #f0d9b5;
    --dark-square: #b58863;
    --highlight: rgba(0, 255, 0, 0.5);
    --legal-move: rgba(20, 85, 30, 0.5);
    --check: rgba(255, 0, 0, 0.5);
}

body {
    font-family: 'Roboto', sans-serif;
    background-color: #f5f5f5;
    margin: 0;
    padding: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    color: #333;
}

.chess-container {
    background-color: white;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    padding: 30px;
    max-width: 900px;
    width: 100%;
}

h1 {
    font-family: 'Cinzel', serif;
    text-align: center;
    color: #222;
    margin-bottom: 20px;
    font-size: 2.5rem;
}

.game-info {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20px;
    padding: 10px 15px;
    background-color: #f8f8f8;
    border-radius: 5px;
    font-weight: bold;
}

#chessboard {
    width: 100%;
    max-width: 600px;
    aspect-ratio: 1/1;
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    grid-template-rows: repeat(8, 1fr);
    border: 2px solid #555;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.square {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 0; /* Hide the text for now */
    cursor: pointer;
    user-select: none;
}

.square.light {
    background-color: var(--light-square);
}

.square.dark {
    background-color: var(--dark-square);
}

.square.highlight {
    background-color: var(--highlight);
}

.square.legal-move {
    background-color: var(--legal-move);
}

.square.check {
    background-color: var(--check);
}

.piece {
    width: 80%;
    height: 80%;
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    z-index: 10;
    transition: transform 0.2s;
}

.piece.dragging {
    transform: scale(1.2);
    z-index: 20;
}

.controls {
    display: flex;
    justify-content: center;
    gap: 15px;
    margin: 20px 0;
}

button {
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    background-color: #4a6fa5;
    color: white;
    font-weight: bold;
    cursor: pointer;
    transition: background-color 0.2s;
}

button:hover {
    background-color: #3a5a8a;
}

#move-history {
    background-color: #f8f8f8;
    padding: 15px;
    border-radius: 5px;
    max-height: 200px;
    overflow-y: auto;
}

#move-history h3 {
    margin-top: 0;
    border-bottom: 1px solid #ddd;
    padding-bottom: 5px;
}

#history-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px;
}

.move-entry {
    padding: 3px;
    font-size: 0.9rem;
}

@media (max-width: 768px) {
    .chess-container {
        padding: 15px;
    }
    
    #chessboard {
        max-width: 90vw;
    }
    
    #move-history {
        max-height: 150px;
    }
}