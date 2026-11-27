import { Modal } from "./modal.js";

export class MemoryGame {
  constructor(settings) {
    this.config = {};
    this.clickedCards = [];
    this.startedAt = null;
    this.timerInterval = null;
    this.gameOver = false;
    this.pendingTimeouts = [];
    this.moves = 0;

    Object.assign(this.config, settings);
  }

  setupClickEvents() {
    const self = this;
    this.config.cards.forEach((card) => {
      card.addEventListener("click", (e) => self.turnOverCard(e));
    });
  }

  turnOverCard(e) {
    if (this.gameOver) return;
    const card = e.currentTarget || e.target;
    if (card.classList.contains("disabled") || card.classList.contains("card-on") || card.classList.contains("card-keep")) return;
    if (!this.startedAt) this.startTimer();
    card.classList.add("card-on");
    this.clickedCards.push(card);

    if (this.clickedCards.length < 2) {
      return;
    }

    if (this.clickedCards.length === 2) {
      this.moves += 1;
      this.updateMoveCount();
      this.disableCards();

      if (this.compareCards()) {
        this.playMatchSound();
        this.keepCards();
        this.enableCards();
      } else {
        this.playMismatchSound();
        this.hideCardsAfterTime();
      }
    }

    this.clickedCards = [];
  }

  compareCards() {
    return this.clickedCards[0].querySelector("img").alt === this.clickedCards[1].querySelector("img").alt;
  }

  keepCards() {
    const matchedCards = [...this.clickedCards];
    matchedCards.forEach((card) => {
      card.classList.remove("card-on", "card-back");
      card.classList.add("card-keep", "card-match-celebrate");
    });

    const celebrateTimeout = setTimeout(() => {
      matchedCards.forEach((card) => {
        card.classList.remove("card-match-celebrate");
        card.classList.add("card-vanishing");
      });
      const finishTimeout = setTimeout(() => {
        if (document.querySelectorAll(".card-back").length === 0) this.finishGame();
      }, 360);
      this.pendingTimeouts.push(finishTimeout);
    }, 480);
    this.pendingTimeouts.push(celebrateTimeout);
  }

  hideCardsAfterTime() {
    setTimeout(this.hideCards.bind(this), 1000);
  }

  disableCards() {
    this.config.cards.forEach((card) => {
      card.classList.add("disabled");
    });
  }

  enableCards() {
    this.config.cards.forEach((card) => {
      card.classList.remove("disabled");
    });
  }

  hideCards() {
    const flippedCards = document.querySelectorAll(".card-on");

    flippedCards.forEach((flippedCard) => {
      flippedCard.classList.remove("card-on");
    });
    this.enableCards();
  }

  finishGame() {
    this.gameOver = true;
    this.stopTimer();
    this.playWinMusic();
    const modal = new Modal({
      container: document.querySelector(".main"),
      header: "Congratulation!",
      body: `<p>You won the game in <strong>${this.getFormattedTime()}</strong> after <strong>${this.moves} moves</strong>!</p>`,
      buttonText: "Play again",
      actionAfterClose: document.location.reload.bind(document.location),
    });

    modal.open();
  }

  startTimer() {
    this.startedAt = Date.now();
    this.timerInterval = setInterval(() => this.updateTimer(), 250);
    this.updateTimer();
  }

  stopTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = null;
    this.pendingTimeouts.forEach((timeout) => clearTimeout(timeout));
    this.pendingTimeouts = [];
  }

  getElapsedTime() {
    return this.startedAt ? Math.floor((Date.now() - this.startedAt) / 1000) : 0;
  }

  getFormattedTime() {
    const elapsed = this.getElapsedTime();
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  updateTimer() {
    const display = document.querySelector(".game-time");
    if (display) display.textContent = this.getFormattedTime();
  }

  updateMoveCount() {
    const display = document.querySelector(".move-count");
    if (display) display.textContent = String(this.moves);
  }

  playMatchSound() {
    this.playToneSequence([659.25, 830.61, 987.77], "triangle", 0.12, 0.1, 0.13);
  }

  playMismatchSound() {
    this.playToneSequence([440, 349.23], "sine", 0.08, 0.13, 0.18);
  }

  playToneSequence(frequencies, waveform, volume, spacing, duration) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      const context = new AudioContext();
      frequencies.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * spacing;
        oscillator.type = waveform;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
      });
      setTimeout(() => context.close(), (frequencies.length * spacing + duration) * 1000);
    } catch (error) {
      // Sound is optional; gameplay remains available if audio is blocked.
    }
  }

  playWinMusic() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      const context = new AudioContext();
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * 0.16;
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.16);
      });
      setTimeout(() => context.close(), 1000);
    } catch (error) {
      // Sound is optional; the win screen remains available if audio is blocked.
    }
  }
}
