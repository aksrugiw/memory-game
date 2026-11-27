export class Card {
  constructor(settings) {
    this.config = {};

    Object.assign(this.config, settings);
  }

  render() {
    this.config.container.insertAdjacentHTML("beforeend", `
      <div class="card card-back">
          <div class="card-face card-back-face" aria-hidden="true"></div>
          <div class="card-face card-front-face">
            <img class="content" src="../assets/images/${this.config.content}.png" alt="${this.config.content}">
          </div>
      </div>
    `);
    const renderedCard = this.config.container.lastElementChild;
    renderedCard.classList.add("card-deal");
    renderedCard.style.setProperty("--deal-delay", `${this.config.dealDelay || 0}ms`);
    renderedCard.addEventListener("animationend", (event) => {
      if (event.animationName === "card-deal-in") renderedCard.classList.remove("card-deal");
    });
  }
}
