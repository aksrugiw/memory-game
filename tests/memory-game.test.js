import { MemoryGame } from '../scripts/memory-game.js';
import { GameBoard } from '../scripts/game-board.js';
import { main } from '../scripts/main.js';

function createGame(contents = ['foo', 'bar']) {
  document.body.innerHTML = '<main class="main"></main>';
  const container = document.querySelector('.main');
  const board = new GameBoard({ container, cardsContent: contents });
  board.render();
  const cards = container.querySelectorAll('.card');
  const game = new MemoryGame({ cards });
  game.setupClickEvents();
  return { game, cards, container };
}

describe('MemoryGame', () => {
  afterEach(() => {
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  test('stores the configured cards', () => {
    const game = new MemoryGame({ cards: [1] });

    expect(game.config.cards).toHaveLength(1);
  });

  test('turns a card over when clicked', () => {
    const { cards } = createGame();

    cards[0].click();

    expect(cards[0].classList).toContain('card-on');
  });

  test('disables cards while a mismatched pair is visible', () => {
    jest.useFakeTimers();
    const { cards } = createGame(['foo', 'bar']);
    const differentCard = [...cards].find((card) => card !== cards[0] && card.querySelector('img').alt !== cards[0].querySelector('img').alt);

    cards[0].click();
    differentCard.click();

    expect([...cards].every((card) => card.classList.contains('disabled'))).toBe(true);
  });

  test('re-enables cards after a mismatched pair is hidden', () => {
    jest.useFakeTimers();
    const { cards } = createGame(['foo', 'bar']);
    const differentCard = [...cards].find((card) => card !== cards[0] && card.querySelector('img').alt !== cards[0].querySelector('img').alt);

    cards[0].click();
    differentCard.click();
    jest.advanceTimersByTime(1000);

    expect([...cards].every((card) => !card.classList.contains('disabled'))).toBe(true);
  });

  test('keeps matching cards face up', () => {
    const { cards, game } = createGame(['foo']);
    jest.spyOn(game, 'finishGame').mockImplementation(() => {});
    const matchSound = jest.spyOn(game, 'playMatchSound').mockImplementation(() => {});

    cards[0].click();
    cards[1].click();

    expect([...cards].every((card) => card.classList.contains('card-keep'))).toBe(true);
    expect(matchSound).toHaveBeenCalledTimes(1);
  });

  test('plays a different sound when the revealed cards do not match', () => {
    jest.useFakeTimers();
    const { cards, game } = createGame(['foo', 'bar']);
    const mismatchSound = jest.spyOn(game, 'playMismatchSound').mockImplementation(() => {});
    const differentCard = [...cards].find((card) => card.querySelector('img').alt !== cards[0].querySelector('img').alt);

    cards[0].click();
    differentCard.click();

    expect(mismatchSound).toHaveBeenCalledTimes(1);
  });

  test('counts each pair of revealed cards as one move', () => {
    jest.useFakeTimers();
    const { game, cards, container } = createGame(['foo', 'bar']);
    const differentCard = [...cards].find((card) => card.querySelector('img').alt !== cards[0].querySelector('img').alt);

    cards[0].click();
    expect(game.moves).toBe(0);
    differentCard.click();

    expect(game.moves).toBe(1);
    expect(container.querySelector('.move-count').textContent).toBe('1');
  });

  test('shows the image faces during the match celebration, then fades them without removing their grid slots', () => {
    jest.useFakeTimers();
    const { cards, game } = createGame(['foo']);
    jest.spyOn(game, 'finishGame').mockImplementation(() => {});

    cards[0].click();
    cards[1].click();

    expect([...cards].every((card) =>
      card.classList.contains('card-match-celebrate') &&
      card.querySelector('.card-front-face img') &&
      card.querySelector('.card-back-face')
    )).toBe(true);
    expect([...cards].every((card) => card.isConnected)).toBe(true);

    jest.advanceTimersByTime(480);

    expect([...cards].every((card) => card.classList.contains('card-vanishing'))).toBe(true);
    expect([...cards].every((card) => card.isConnected)).toBe(true);
  });

  test('starts the timer on the first card and displays elapsed seconds', () => {
    jest.useFakeTimers();
    const { game, cards, container } = createGame(['foo', 'bar']);

    cards[0].click();
    game.startedAt = Date.now() - 2000;
    jest.advanceTimersByTime(250);

    expect(container.querySelector('.game-time').textContent).toBe('00:02');
  });

  test('formats times longer than a minute as minutes and seconds', () => {
    const { game, container } = createGame();
    game.startedAt = Date.now() - 65000;

    game.updateTimer();

    expect(container.querySelector('.game-time').textContent).toBe('01:05');
  });

  test('does not start the timer when an already revealed card is clicked', () => {
    const { game, cards } = createGame(['foo']);
    cards[0].classList.add('card-on');

    cards[0].click();

    expect(game.startedAt).toBeNull();
  });

  test('allows an earlier rendered card to be clicked after its deal animation ends', () => {
    const { cards } = createGame(['foo', 'bar']);
    const animationEnd = new Event('animationend');
    Object.defineProperty(animationEnd, 'animationName', { value: 'card-deal-in' });

    cards[0].dispatchEvent(animationEnd);
    cards[0].click();

    expect(cards[0].classList.contains('card-deal')).toBe(false);
    expect(cards[0].classList.contains('card-on')).toBe(true);
  });

  test('stops the timer and plays the win tune when the game finishes', () => {
    const { game, container } = createGame([]);
    game.timerInterval = setInterval(() => {}, 1000);
    const timerId = game.timerInterval;
    const playWinMusic = jest.spyOn(game, 'playWinMusic').mockImplementation(() => {});
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');

    game.finishGame();

    expect(playWinMusic).toHaveBeenCalledTimes(1);
    expect(clearIntervalSpy).toHaveBeenCalledWith(timerId);
    expect(game.gameOver).toBe(true);
    expect(container.textContent).toContain('You won the game');
    clearInterval(timerId);
    clearIntervalSpy.mockRestore();
  });

  test('restart resets the timer and renders a fresh board', () => {
    document.body.innerHTML = '<main class="main"></main>';
    main();
    const originalCards = [...document.querySelectorAll('.main .card')];
    originalCards[0].click();
    expect(document.querySelector('.game-time').textContent).toBe('00:00');
    expect(originalCards[0].classList.contains('card-on')).toBe(true);

    document.querySelector('.restart-button').click();
    expect(document.querySelector('.restart-choice-overlay').textContent).toContain('current theme or choose a different theme');
    document.querySelector('.restart-current-button').click();

    const restartedCards = [...document.querySelectorAll('.main .card')];
    expect(document.querySelector('.game-time').textContent).toBe('00:00');
    expect(restartedCards).toHaveLength(originalCards.length);
    expect(restartedCards.some((card) => originalCards.includes(card))).toBe(false);
    expect(restartedCards.every((card) => !card.classList.contains('card-on'))).toBe(true);
  });
});
