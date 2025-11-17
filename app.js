// Multiplayer AI vs AI Blackjack Game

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
  constructor(name, isAI = false) {
    this.name = name;
    this.hand = [];
    this.isAI = isAI;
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

  shouldHit() {
    // Simple AI strategy: hit if hand value is less than 17
    return this.getHandValue() < 17;
  }
}

class BlackjackGame {
  constructor() {
    this.deck = new Deck();
    this.players = [
      new Player('AI Player 1', true),
      new Player('AI Player 2', true)
    ];
    this.startGame();
  }

  async startGame() {
    await db.createTables();
    this.players.forEach(player => {
      player.addCard(this.deck.deal());
      player.addCard(this.deck.deal());
    });
    this.playGame();
  }

  playGame() {
    this.players.forEach(player => {
      console.log(`${player.name}'s initial hand:`, player.hand);
      while (player.isAI && player.shouldHit()) {
        player.addCard(this.deck.deal());
        console.log(`${player.name} hits and gets:`, player.hand[player.hand.length - 1]);
      }
    });
    this.checkWinner();
  }

  checkWinner() {
    const results = this.players.map(player => ({
      name: player.name,
      value: player.getHandValue(),
      bust: player.getHandValue() > 21
    }));

    results.forEach(result => {
      console.log(`${result.name}'s hand value: ${result.value} ${result.bust ? '(Bust)' : ''}`);
    });

    const validResults = results.filter(result => !result.bust);
    if (validResults.length === 0) {
      console.log('All players busted. No winner.');
    } else {
      const winner = validResults.reduce((prev, curr) => (curr.value > prev.value ? curr : prev));
      console.log(`${winner.name} wins with a hand value of ${winner.value}`);
    }
  }
}

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = BlackjackGame;