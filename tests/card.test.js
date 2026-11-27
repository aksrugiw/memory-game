import { Card } from '../scripts/card.js';

describe('Card', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  test('create object', () => {
    const card = new Card({ container: document.body });

    expect(card.config.container).toBe(document.body);
  });

  test('render card', () => {
    const card = new Card({
      container: document.body,
    });

    card.render();

    expect(document.querySelector('.card')).toBeDefined();
  });

  test('render card with content', () => {
    const card = new Card({
      container: document.body,
      content: 'test',
    });

    card.render();

    expect(document.querySelector('.content').src).toContain('test');
  });

  test('keeps each card animation listener when more cards are rendered', () => {
    new Card({ container: document.body, content: 'first' }).render();
    new Card({ container: document.body, content: 'second' }).render();
    const firstCard = document.querySelector('.card');
    const animationEnd = new Event('animationend');
    Object.defineProperty(animationEnd, 'animationName', { value: 'card-deal-in' });

    firstCard.dispatchEvent(animationEnd);

    expect(firstCard.classList.contains('card-deal')).toBe(false);
  });
});
