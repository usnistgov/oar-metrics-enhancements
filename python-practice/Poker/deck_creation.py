import random
import numpy as np

class Card:
    def __init__(self, suit, rank):
        self.suit = suit
        self.rank = rank
    
    def __repr__(self):
        return f"{self.rank} of {self.suit}"

class Deck:
    def __init__(self):
        self.suits = ["Hearts", "Diamonds", "Clubs", "Spades"]
        self.ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]
        self.deck = self.create_deck()
        
    def create_deck(self):
        self.deck = [[Card(self.suits[suit], self.ranks[rank]) for suit in range(len(self.suits))] for rank in range(len(self.ranks))]
        return self.shuffle()

    def reshape(self, deck):
        padded_array = np.pad(deck, (0, len(self.ranks) * len(self.suits) - len(deck)))
        newArr = padded_array.reshape(len(self.ranks), len(self.suits))
        return newArr
              
    def shuffle(self):
        deck = []
        for row in self.deck:
            for col in row:
                deck.append(col)
        random.shuffle(deck)
        newDeck = np.array(deck)
        return self.reshape(newDeck)
    
    def deal_cards(self, num_cards):
        dealt = []
        self.deck = self.deck.flatten()
        arr = np.array(self.deck)
        for _ in range(num_cards):
            dealt.append(arr[0])
            arr = np.delete(arr, 0)
        self.deck = self.reshape(arr)
        return dealt
            
    
    def __repr__(self):
        display = ""
        for row in self.deck:
            for col in row:
                if col == 0:
                    break
                display += col.__repr__() + "   "
            display = display.rstrip() + "\n"
        return display