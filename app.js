// Simple Blackjack Game with Database and User Management

const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db');
const userRoutes = require('./routes');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use('/users', userRoutes);

class Card {
  constructor(suit, value) {
    this.suit = suit;
    this.value = value;
  }
}

class Deck {
  constructor() {
    this.cards = [];
    this.createDeck();
    this.shuffle();
  }

  createDeck() {
    const suits = ['Hearts', 'Diamonds', 'Clubs', 'Spades'];
    const values = [
      'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'
    ];
    for (let suit of suits) {
      for (let value of values) {
        this.cards.push(new Card(suit, value));
      }
    }
  }

  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  deal() {
    return this.cards.pop();
  }
}

class Player {
  constructor(name) {
    this.name = name;
    this.hand = [];
  }

  addCard(card) {
    this.hand.push(card);
  }

  getHandValue() {
    let value = 0;
    let aceCount = 0;
    for (let card of this.hand) {
      if (card.value === 'Ace') {
        aceCount++;
        value += 11;
      } else if (['King', 'Queen', 'Jack'].includes(card.value)) {
        value += 10;
      } else {
        value += parseInt(card.value);
      }
    }
    while (value > 21 && aceCount > 0) {
      value -= 10;
      aceCount--;
    }
    return value;
  }
}

class BlackjackGame {
  constructor() {
    this.deck = new Deck();
    this.player = new Player('Player');
    this.dealer = new Player('Dealer');
    this.startGame();
  }

  async startGame() {
    await db.createTables();
    this.player.addCard(this.deck.deal());
    this.player.addCard(this.deck.deal());
    this.dealer.addCard(this.deck.deal());
    this.dealer.addCard(this.deck.deal());
    this.showHands();
    this.checkWinner();
  }

  showHands() {
    console.log(`${this.player.name}'s hand:`, this.player.hand);
    console.log(`${this.dealer.name}'s hand:`, this.dealer.hand);
  }

  async checkWinner() {
    const playerValue = this.player.getHandValue();
    const dealerValue = this.dealer.getHandValue();
    console.log(`${this.player.name}'s hand value: ${playerValue}`);
    console.log(`${this.dealer.name}'s hand value: ${dealerValue}`);
    let result;
    if (playerValue > 21) {
      result = 'Dealer wins';
    } else if (dealerValue > 21) {
      result = 'Player wins';
    } else if (playerValue > dealerValue) {
      result = 'Player wins';
    } else if (dealerValue > playerValue) {
      result = 'Dealer wins';
    } else {
      result = 'Tie';
    }
    console.log(result);
    await db.query('INSERT INTO games(user_id, result) VALUES($1, $2)', [1, result]);
  }
}

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = BlackjackGame;