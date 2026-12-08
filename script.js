
const games = [
  {
    name: "2048",
    category: "Puzzle",
    emoji: "🔢",
    color: "purple",
    description: "Combine numbers to reach 2048.",
    url: "https://play2048.co/"
  },
  {
    name: "Tetris",
    category: "Arcade",
    emoji: "🧱",
    color: "blue",
    description: "Stack blocks and clear lines.",
    url: "https://tetris.com/play-tetris"
  },
  {
    name: "Chess",
    category: "Strategy",
    emoji: "♟️",
    color: "orange",
    description: "Challenge your strategy skills.",
    url: "https://www.chess.com/play"
  },
  {
    name: "Wordle",
    category: "Puzzle",
    emoji: "🔤",
    color: "green",
    description: "Guess the five-letter word.",
    url: "https://www.nytimes.com/games/wordle/index.html"
  }
];

const gameList = document.getElementById("game-list");

function displayGames(filter = "") {
  gameList.innerHTML = "";

  const matching = games.filter(game =>
    (game.name + game.category + game.description)
      .toLowerCase().includes(filter.toLowerCase())
  );

  matching.forEach(game => {
    const card = document.createElement("article");
    card.className = "game-card";

    const art = document.createElement("div");
    art.className = "game-art " + game.color;
    art.textContent = game.emoji;

    const title = document.createElement("h3");
    title.textContent = game.name;

    const category = document.createElement("p");
    category.textContent = game.category + " · " + game.description;

    const link = document.createElement("a");
    link.href = game.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.className = "play-button";
    link.textContent = "Visit Game ↗";

    card.append(art, title, category, link);
    gameList.appendChild(card);
  });

  if (!matching.length) {
    gameList.textContent = "No games found. Try another search!";
  }
}

document.getElementById("search").addEventListener("input", e => {
  displayGames(e.target.value);
});

displayGames();

const area = document.getElementById("game-area");
const content = document.getElementById("game-content");
const gameTitle = document.getElementById("game-title");

function openGame() {
  area.hidden = false;
  area.scrollIntoView({ behavior: "smooth" });
}

function closeGame() {
  content.innerHTML = "";
  area.hidden = true;
  document.onkeydown = null;
  clearInterval(snakeTimer);
}

let snakeTimer = null;

function openSnake() {
  openGame();
  gameTitle.textContent = "🐍 Snake";

  content.innerHTML = `
    <p>Use the arrow keys to move. Eat the food!</p>
    <canvas id="snake" width="400" height="400"></canvas>
    <p id="score">Score: 0</p>
    <button onclick="startSnake()">Restart</button>
  `;

  startSnake();
}

function startSnake() {
  clearInterval(snakeTimer);

  const canvas = document.getElementById("snake");
  const ctx = canvas.getContext("2d");
  const size = 20;
  let snake = [{x: 200, y: 200}];
  let direction = {x: size, y: 0};
  let nextDirection = direction;
  let food = {x: 100, y: 100};
  let score = 0;
  let alive = true;

  function placeFood() {
    food = {
      x: Math.floor(Math.random() * 20) * size,
      y: Math.floor(Math.random() * 20) * size
    };
  }

  document.onkeydown = e => {
    const keys = {
      ArrowUp: {x: 0, y: -size},
      ArrowDown: {x: 0, y: size},
      ArrowLeft: {x: -size, y: 0},
      ArrowRight: {x: size, y: 0}
    };

    const proposed = keys[e.key];
    if (!proposed) return;
    e.preventDefault();

    if (proposed.x !== -direction.x ||
        proposed.y !== -direction.y) {
      nextDirection = proposed;
    }
  };

  snakeTimer = setInterval(() => {
    if (!alive) return;

    direction = nextDirection;

    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y
    };

    if (head.x < 0 || head.x >= 400 ||
        head.y < 0 || head.y >= 400 ||
        snake.some((part, i) =>
          i > 0 && part.x === head.x && part.y === head.y
        )) {
      alive = false;
      clearInterval(snakeTimer);
      ctx.fillStyle = "white";
      ctx.font = "28px Arial";
      ctx.fillText("GAME OVER", 125, 190);
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      document.getElementById("score").textContent =
        "Score: " + score;
      placeFood();
    } else {
      snake.pop();
    }

    ctx.fillStyle = "#080e19";
    ctx.fillRect(0, 0, 400, 400);

    ctx.fillStyle = "#f87171";
    ctx.fillRect(food.x, food.y, size, size);

    ctx.fillStyle = "#34d399";
    snake.forEach(part =>
      ctx.fillRect(part.x, part.y, size - 2, size - 2)
    );
  }, 120);
}

function openMemory() {
  openGame();
  gameTitle.textContent = "🧠 Memory Match";

  const symbols = ["🍎","🍎","🚀","🚀","🐱","🐱","⭐","⭐",
                   "🎮","🎮","🌈","🌈","🍕","🍕","⚽","⚽"]
                   .sort(() => Math.random() - 0.5);

  let first = null;
  let locked = false;
  let matched = 0;

  content.innerHTML = `
    <p>Find all eight matching pairs!</p>
    <div class="memory-grid" id="memory-grid"></div>
    <p id="memory-score">Matches: 0 / 8</p>
    <button onclick="openMemory()">Restart</button>
  `;

  const grid = document.getElementById("memory-grid");

  symbols.forEach(symbol => {
    const card = document.createElement("button");
    card.className = "memory-card";
    card.textContent = "❔";
    card.dataset.symbol = symbol;

    card.addEventListener("click", () => {
      if (locked || card.dataset.done || card === first) return;

      card.textContent = symbol;

      if (!first) {
        first = card;
        return;
      }

      if (first.dataset.symbol === symbol) {
        first.dataset.done = "yes";
        card.dataset.done = "yes";
        matched++;
        first = null;

        document.getElementById("memory-score").textContent =
          "Matches: " + matched + " / 8";
        return;
      }

      locked = true;
      const previous = first;
      first = null;

      setTimeout(() => {
        previous.textContent = "❔";
        card.textContent = "❔";
        locked = false;
      }, 800);
    });

    grid.appendChild(card);
  });
}
