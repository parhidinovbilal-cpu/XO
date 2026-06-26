const menu = document.getElementById("menu");
const game = document.getElementById("game");
const twoPlayerBtn = document.getElementById("twoPlayerBtn");
const botBtn = document.getElementById("botBtn");
const difficulty = document.getElementById("difficulty");
const restartBtn = document.getElementById("restartBtn");
const menuBtn = document.getElementById("menuBtn");
const themeBtn = document.getElementById("themeBtn");
const soundBtn = document.getElementById("soundBtn");
const statusText = document.getElementById("status");
const cells = document.querySelectorAll(".cell");
const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");

let board = ["","","","","","","","",""];
let currentPlayer = "X";
let gameActive = true;
let vsBot = false;
let level = "easy";
let xScore = 0;
let oScore = 0;
let isBotThinking = false;
let soundEnabled = true;

// Жеңиш сызыктарынын индекстери (Ката оңдолду!)
const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Горизонталдуу
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Вертикалдуу
    [0, 4, 8], [2, 4, 6]             // Диагоналдуу
];

// Аудио түзүүчү функция
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (!soundEnabled) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'click') {
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    } else if (type === 'win') {
        osc.frequency.setValueAtTime(350, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(700, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
    } else if (type === 'draw') {
        osc.frequency.setValueAtTime(220, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
    }
}

twoPlayerBtn.onclick = () => {
    vsBot = false;
    difficulty.classList.add("hidden");
    menu.classList.add("hidden");
    game.classList.remove("hidden");
    resetGame();
};

botBtn.onclick = () => {
    difficulty.classList.remove("hidden");
};

document.querySelectorAll(".level-btn").forEach(btn => {
    btn.onclick = () => {
        level = btn.dataset.level;
        vsBot = true;
        menu.classList.add("hidden");
        game.classList.remove("hidden");
        resetGame();
    };
});

cells.forEach(cell => {
    cell.addEventListener("click", function() {
        const index = parseInt(this.dataset.index);
        
        if (board[index] !== "" || !gameActive || isBotThinking) return;
        if (vsBot && currentPlayer !== "X") return;

        move(index, currentPlayer);
    });
});

restartBtn.onclick = resetGame;

menuBtn.onclick = () => {
    game.classList.add("hidden");
    menu.classList.remove("hidden");
    difficulty.classList.add("hidden");
    resetGame();
};

themeBtn.onclick = () => {
    document.body.classList.toggle("dark");
    themeBtn.innerHTML = document.body.classList.contains("dark") ? "☀️" : "🌙";
};

soundBtn.onclick = () => {
    soundEnabled = !soundEnabled;
    soundBtn.innerHTML = soundEnabled ? "🔊" : "🔇";
};

function move(index, player) {
    board[index] = player;
    cells[index].innerHTML = player;
    cells[index].classList.add(player === "X" ? "x-text" : "o-text");
    playSound('click');
    
    checkWinner();

    if (gameActive) {
        currentPlayer = (player === "X") ? "O" : "X";
        statusText.innerHTML = currentPlayer + " жүрөт";

        if (vsBot && currentPlayer === "O") {
            isBotThinking = true;
            setTimeout(() => {
                botMove();
                isBotThinking = false;
            }, 600);
        }
    }
}

function checkWinner() {
    let winner = null;

    for (let condition of winConditions) {
        let a = board[condition[0]];
        let b = board[condition[1]];
        let c = board[condition[2]];

        if (a === "" || b === "" || c === "") continue;

        if (a === b && b === c) {
            winner = a;
            condition.forEach(i => cells[i].classList.add("win"));
            break;
        }
    }

    if (winner) {
        statusText.innerHTML = "🏆 " + winner + " жеңди!";
        playSound('win');
        if (winner === "X") {
            xScore++;
            scoreX.innerHTML = xScore;
        } else {
            oScore++;
            scoreO.innerHTML = oScore;
        }
        gameActive = false;
        return;
    }

    if (!board.includes("")) {
        statusText.innerHTML = "🤝 Тең чыкты!";
        playSound('draw');
        gameActive = false;
    }
}

function resetGame() {
    board = ["","","","","","","","",""];
    currentPlayer = "X";
    gameActive = true;
    isBotThinking = false;
    statusText.innerHTML = "X баштайт";
    cells.forEach(cell => {
        cell.innerHTML = "";
        cell.className = "cell";
    });
}

function botMove() {
    if (!gameActive) return;

    if (level === "easy") {
        easyBot();
    } else if (level === "medium") {
        if (Math.random() < 0.4) {
            easyBot();
        } else {
            smartBot();
        }
    } else {
        smartBot();
    }
}

function easyBot() {
    let empty = [];
    board.forEach((v, i) => { if (v === "") empty.push(i); });
    if (empty.length === 0) return;
    let random = empty[Math.floor(Math.random() * empty.length)];
    move(random, "O");
}

function smartBot() {
    // 1. Бот ута турган жер болсо утат
    for (let c of winConditions) {
        let arr = c.map(i => board[i]);
        if (arr.filter(x => x === "O").length === 2 && arr.includes("")) {
            move(c[arr.indexOf("")], "O");
            return;
        }
    }

    // 2. Оюнчунун жолун тосот
    for (let c of winConditions) {
        let arr = c.map(i => board[i]);
        if (arr.filter(x => x === "X").length === 2 && arr.includes("")) {
            move(c[arr.indexOf("")], "O");
            return;
        }
    }

    // 3. Борбор бош болсо алат
    if (board[4] === "") {
        move(4, "O");
        return;
    }

    // 4. Бурчтарды ээлейт (Ката оңдолду!)
    let corners = [0, 2, 6, 8].filter(i => board[i] === "");
    if (corners.length > 0) {
        move(corners[Math.floor(Math.random() * corners.length)], "O");
        return;
    }

    easyBot();
}
