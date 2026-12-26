"use strict";

/**
 * Gameboard module (IIFE / Module Pattern).
 * Encapsulates the 3x3 board state as a private 9-element array.
 */
const Gameboard = (() => {
  const BOARD_SIZE = 9;
  let board = Array(BOARD_SIZE).fill(null);

  const isValidIndex = (index) =>
    Number.isInteger(index) && index >= 0 && index < BOARD_SIZE;

  const getBoard = () => [...board];

  const getCell = (index) => (isValidIndex(index) ? board[index] : undefined);

  const placeMarker = (index, marker) => {
    if (!isValidIndex(index)) return false;
    if (marker !== "X" && marker !== "O") return false;
    if (board[index] !== null) return false;

    board[index] = marker;
    return true;
  };

  const isFull = () => board.every((cell) => cell !== null);

  const reset = () => {
    board = Array(BOARD_SIZE).fill(null);
  };

  return {
    getBoard,
    getCell,
    placeMarker,
    isFull,
    reset,
  };
})();

/**
 * Player factory function.
 * Encapsulates player name and marker ("X" or "O") via closure.
 */
const Player = (initialName, marker) => {
  const defaultName = marker === "X" ? "Player 1" : "Player 2";
  let name =
    typeof initialName === "string" && initialName.trim()
      ? initialName.trim()
      : defaultName;

  const getName = () => name;

  const setName = (newName) => {
    name =
      typeof newName === "string" && newName.trim()
        ? newName.trim()
        : defaultName;
  };

  const getMarker = () => marker;

  return {
    getName,
    setName,
    getMarker,
  };
};

/**
 * GameController factory function.
 * Manages game state, turn switching, win/tie detection, and round flow.
 */
const GameController = (
  playerOneName = "Player 1",
  playerTwoName = "Player 2",
  { autoStart = true } = {}
) => {
  const WINNING_COMBINATIONS = [
    [0, 1, 2], // Top row
    [3, 4, 5], // Middle row
    [6, 7, 8], // Bottom row
    [0, 3, 6], // Left column
    [1, 4, 7], // Middle column
    [2, 5, 8], // Right column
    [0, 4, 8], // Main diagonal
    [2, 4, 6], // Anti-diagonal
  ];

  const playerOne = Player(playerOneName, "X");
  const playerTwo = Player(playerTwoName, "O");

  let activePlayer = playerOne;
  let status = autoStart ? "playing" : "idle"; // "idle" | "playing" | "won" | "draw"
  let winner = null;
  let winningLine = null;
  let lastMoveIndex = null;

  const findWinningLine = (board) => {
    for (const combo of WINNING_COMBINATIONS) {
      const [a, b, c] = combo;
      if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
        return combo;
      }
    }
    return null;
  };

  const switchTurn = () => {
    activePlayer = activePlayer === playerOne ? playerTwo : playerOne;
  };

  const getState = () => ({
    board: Gameboard.getBoard(),
    status,
    activePlayer: {
      name: activePlayer.getName(),
      marker: activePlayer.getMarker(),
    },
    players: [
      { name: playerOne.getName(), marker: playerOne.getMarker() },
      { name: playerTwo.getName(), marker: playerTwo.getMarker() },
    ],
    winner: winner
      ? { name: winner.getName(), marker: winner.getMarker() }
      : null,
    winningLine: winningLine ? [...winningLine] : null,
    lastMoveIndex,
  });

  const startGame = (newPlayerOneName, newPlayerTwoName) => {
    if (newPlayerOneName !== undefined) playerOne.setName(newPlayerOneName);
    if (newPlayerTwoName !== undefined) playerTwo.setName(newPlayerTwoName);

    Gameboard.reset();
    activePlayer = playerOne;
    status = "playing";
    winner = null;
    winningLine = null;
    lastMoveIndex = null;

    return getState();
  };

  const restartGame = () => startGame();

  const playRound = (index) => {
    if (status !== "playing") {
      return {
        valid: false,
        reason:
          status === "idle"
            ? "Game has not started yet."
            : "Game has already ended.",
        ...getState(),
      };
    }

    const marker = activePlayer.getMarker();
    const placed = Gameboard.placeMarker(index, marker);

    if (!placed) {
      return {
        valid: false,
        reason: "Cell is occupied or out of bounds.",
        ...getState(),
      };
    }

    lastMoveIndex = index;
    const currentBoard = Gameboard.getBoard();
    const matchedLine = findWinningLine(currentBoard);

    if (matchedLine) {
      status = "won";
      winner = activePlayer;
      winningLine = matchedLine;
      return { valid: true, ...getState() };
    }

    if (Gameboard.isFull()) {
      status = "draw";
      winner = null;
      winningLine = null;
      return { valid: true, ...getState() };
    }

    switchTurn();
    return { valid: true, ...getState() };
  };

  const updatePlayerNames = (newPlayerOneName, newPlayerTwoName) => {
    if (newPlayerOneName !== undefined) playerOne.setName(newPlayerOneName);
    if (newPlayerTwoName !== undefined) playerTwo.setName(newPlayerTwoName);
    return getState();
  };

  const printBoard = () => {
    const b = Gameboard.getBoard().map((cell) => cell ?? " ");
    const formatted = [
      ` ${b[0]} | ${b[1]} | ${b[2]} `,
      "---+---+---",
      ` ${b[3]} | ${b[4]} | ${b[5]} `,
      "---+---+---",
      ` ${b[6]} | ${b[7]} | ${b[8]} `,
    ].join("\n");
    console.log(formatted);
  };

  if (autoStart) {
    Gameboard.reset();
  }

  return {
    startGame,
    restartGame,
    playRound,
    updatePlayerNames,
    getState,
    printBoard,
  };
};

/**
 * DisplayController module (IIFE / Module Pattern).
 * Handles all DOM manipulation, event binding, and visual rendering.
 */
const DisplayController = (() => {
  if (typeof document === "undefined") {
    return null;
  }

  const elements = {
    gameboard: document.getElementById("gameboard"),
    cells: Array.from(document.querySelectorAll(".cell")),
    playerXInput: document.getElementById("player-x-name"),
    playerOInput: document.getElementById("player-o-name"),
    playerCardX: document.getElementById("player-card-x"),
    playerCardO: document.getElementById("player-card-o"),
    turnPillX: document.getElementById("turn-pill-x"),
    turnPillO: document.getElementById("turn-pill-o"),
    statusBanner: document.getElementById("status-banner"),
    statusText: document.getElementById("status-text"),
    startBtn: document.getElementById("start-btn"),
    restartBtn: document.getElementById("restart-btn"),
  };

  const game = GameController(
    elements.playerXInput.value,
    elements.playerOInput.value,
    { autoStart: false }
  );

  const createMarkerSvg = (marker) => {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("cell__svg", marker === "X" ? "cell__svg--x" : "cell__svg--o");

    if (marker === "X") {
      const line1 = document.createElementNS(svgNS, "line");
      line1.setAttribute("x1", "16");
      line1.setAttribute("y1", "16");
      line1.setAttribute("x2", "48");
      line1.setAttribute("y2", "48");

      const line2 = document.createElementNS(svgNS, "line");
      line2.setAttribute("x1", "48");
      line2.setAttribute("y1", "16");
      line2.setAttribute("x2", "16");
      line2.setAttribute("y2", "48");

      svg.append(line1, line2);
    } else {
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", "32");
      circle.setAttribute("cy", "32");
      circle.setAttribute("r", "17");
      svg.append(circle);
    }

    return svg;
  };

  const renderBoard = (state, animateIndex = null) => {
    const isPlaying = state.status === "playing";
    const isEnded = state.status === "won" || state.status === "draw";
    const winningSet = new Set(state.winningLine ?? []);

    elements.gameboard.classList.toggle("gameboard--disabled", !isPlaying);
    elements.gameboard.classList.toggle("gameboard--ended", isEnded);
    elements.gameboard.classList.toggle(
      "gameboard--turn-x",
      isPlaying && state.activePlayer.marker === "X"
    );
    elements.gameboard.classList.toggle(
      "gameboard--turn-o",
      isPlaying && state.activePlayer.marker === "O"
    );

    elements.cells.forEach((cell, index) => {
      const value = state.board[index];
      const row = Math.floor(index / 3) + 1;
      const col = (index % 3) + 1;
      const isWinnerCell = winningSet.has(index);

      cell.classList.remove(
        "cell--x",
        "cell--o",
        "cell--just-placed",
        "cell--winner",
        "cell--winner-x",
        "cell--winner-o"
      );

      if (value) {
        cell.classList.add(value === "X" ? "cell--x" : "cell--o");
        if (animateIndex === index) {
          cell.classList.add("cell--just-placed");
        }
        // Only rebuild SVG if cell content changed or marker differs
        const expectedClass = value === "X" ? "cell__svg--x" : "cell__svg--o";
        const currentSvg = cell.firstElementChild;
        if (!currentSvg || !currentSvg.classList.contains(expectedClass)) {
          cell.replaceChildren(createMarkerSvg(value));
        }
      } else {
        cell.replaceChildren();
      }

      if (isWinnerCell && state.winner) {
        cell.classList.add(
          "cell--winner",
          state.winner.marker === "X" ? "cell--winner-x" : "cell--winner-o"
        );
      }

      cell.disabled = !isPlaying || value !== null;
      cell.setAttribute(
        "aria-label",
        `Row ${row}, Column ${col}, ${value ? value : "empty"}`
      );
    });
  };

  const renderPlayerIndicators = (state) => {
    const isPlaying = state.status === "playing";
    const isWon = state.status === "won";

    elements.playerCardX.classList.remove(
      "player-card--active-x",
      "player-card--winner-x"
    );
    elements.playerCardO.classList.remove(
      "player-card--active-o",
      "player-card--winner-o"
    );

    elements.turnPillX.textContent = "Turn";
    elements.turnPillO.textContent = "Turn";

    if (isPlaying) {
      if (state.activePlayer.marker === "X") {
        elements.playerCardX.classList.add("player-card--active-x");
      } else {
        elements.playerCardO.classList.add("player-card--active-o");
      }
    } else if (isWon && state.winner) {
      if (state.winner.marker === "X") {
        elements.playerCardX.classList.add("player-card--winner-x");
        elements.turnPillX.textContent = "Winner";
      } else {
        elements.playerCardO.classList.add("player-card--winner-o");
        elements.turnPillO.textContent = "Winner";
      }
    }
  };

  const renderStatus = (state) => {
    elements.statusBanner.className = "status-banner";

    if (state.status === "idle") {
      elements.statusBanner.classList.add("status-banner--idle");
      elements.statusText.textContent = "Enter player names and press Start Game";
      return;
    }

    if (state.status === "playing") {
      const { name, marker } = state.activePlayer;
      elements.statusBanner.classList.add(
        marker === "X" ? "status-banner--turn-x" : "status-banner--turn-o"
      );
      elements.statusText.textContent = `${name}'s turn (${marker})`;
      return;
    }

    if (state.status === "won" && state.winner) {
      const { name, marker } = state.winner;
      elements.statusBanner.classList.add(
        marker === "X" ? "status-banner--won-x" : "status-banner--won-o"
      );
      elements.statusText.textContent = `${name} wins the game! (${marker})`;
      return;
    }

    if (state.status === "draw") {
      elements.statusBanner.classList.add("status-banner--draw");
      elements.statusText.textContent = "It's a draw! No moves remaining.";
    }
  };

  const renderControls = (state) => {
    const isIdle = state.status === "idle";
    const isEnded = state.status === "won" || state.status === "draw";

    elements.startBtn.disabled = !isIdle;
    elements.restartBtn.disabled = isIdle;
    elements.restartBtn.classList.toggle("btn--highlight", isEnded);
  };

  const render = (state, animateIndex = null) => {
    renderBoard(state, animateIndex);
    renderPlayerIndicators(state);
    renderStatus(state);
    renderControls(state);
  };

  const handleCellClick = (event) => {
    const cell = event.target.closest(".cell");
    if (!cell) return;

    const index = Number(cell.dataset.index);
    const result = game.playRound(index);
    if (result.valid) {
      render(result, index);
    }
  };

  const handleStart = () => {
    const state = game.startGame(
      elements.playerXInput.value,
      elements.playerOInput.value
    );
    render(state);
  };

  const handleRestart = () => {
    const state = game.startGame(
      elements.playerXInput.value,
      elements.playerOInput.value
    );
    render(state);
  };

  const handleNameInput = () => {
    const state = game.updatePlayerNames(
      elements.playerXInput.value,
      elements.playerOInput.value
    );
    renderStatus(state);
  };

  const bindEvents = () => {
    elements.gameboard.addEventListener("click", handleCellClick);
    elements.startBtn.addEventListener("click", handleStart);
    elements.restartBtn.addEventListener("click", handleRestart);
    elements.playerXInput.addEventListener("input", handleNameInput);
    elements.playerOInput.addEventListener("input", handleNameInput);

    [elements.playerXInput, elements.playerOInput].forEach((input) => {
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && game.getState().status === "idle") {
          handleStart();
        }
      });
    });
  };

  const init = () => {
    bindEvents();
    render(game.getState());
  };

  init();

  return {
    render: () => render(game.getState()),
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { Gameboard, Player, GameController };
}
