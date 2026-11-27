import { GameBoard } from "./game-board.js";
import { MemoryGame } from "./memory-game.js";
import { themeArrays } from "../assets/data/themes.js";

let chosenTheme = "animals";
let launchScreenMarkup = null;

export function main() {
  const container = document.querySelector(".main");
  const gameBoard = new GameBoard({ container, cardsContent: themeArrays[chosenTheme] });
  gameBoard.render();
  const cards = document.querySelectorAll(".card");
  const memoryGame = new MemoryGame({ cards });
  memoryGame.setupClickEvents();
  document.querySelector(".restart-button").addEventListener("click", () => {
    showRestartPrompt(memoryGame);
  });
}

function showRestartPrompt(memoryGame) {
  const container = document.querySelector(".main");
  const overlay = document.createElement("div");
  overlay.className = "overlay show restart-choice-overlay";
  overlay.innerHTML = `
    <div class="modal">
      <h2 class="modal-header">Restart game?</h2>
      <div class="modal-body">
        <p class="modal-content">Would you like to restart with the current theme or choose a different theme?</p>
        <div class="restart-choice-actions">
          <button class="modal-button restart-current-button" type="button">Current theme</button>
          <button class="modal-button change-theme-button" type="button">Choose theme</button>
        </div>
      </div>
    </div>`;
  container.appendChild(overlay);

  overlay.querySelector(".restart-current-button").addEventListener("click", () => {
    memoryGame.stopTimer();
    main();
  });
  overlay.querySelector(".change-theme-button").addEventListener("click", () => {
    memoryGame.stopTimer();
    showLaunchScreen();
  });
}

function showLaunchScreen() {
  const container = document.querySelector(".main");
  if (!launchScreenMarkup) {
    window.location.reload();
    return;
  }
  container.innerHTML = launchScreenMarkup;
  setupLaunchScreen();
}

function setupLaunchScreen() {
  const overlay = document.querySelector(".overlay");
  const button = document.querySelector(".modal-button");
  const themes = document.querySelectorAll(".theme");

  themes.forEach((theme) => {
    theme.addEventListener("click", (e) => chooseTheme(e));
  });

  function chooseTheme(e) {
    themes.forEach((theme) => {
      theme.classList.remove("chosen");
    });
    e.target.parentElement.classList.toggle("chosen");
    chosenTheme = e.target.parentElement.dataset.theme;
  }

  button.addEventListener("click", () => {
    overlay.classList.remove("show");
    main();
  });
}

function startGame() {
  const container = document.querySelector(".main");
  if (container && !launchScreenMarkup) launchScreenMarkup = container.innerHTML;
  setupLaunchScreen();
}

window.addEventListener("load", startGame);
