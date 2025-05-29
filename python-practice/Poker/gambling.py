from deck_creation import Deck

class Player:
    def __init__(self, money):
        self.pot = 0
        self.money = money
        self.hand = []

def playersCards(person):
    display = ""
    for card in person.hand:
        display += card.__repr__() + ", "
    return display.rstrip(", ")

def dealersCards(dealer):
    display = ""
    for card in dealer:
        display += card.__repr__() + ", "
    return display.rstrip(", ")

betInProgress = False
raisedInProgress = False
ableToCheck = True
called = False
raisedAmount = 0
betAmount = 0

if __name__ == "__main__":
    print(f"Welcome to Poker!" + """
             _             
            | |            
 _ __   ___ | | _____ _ __ 
| '_ \ / _ \| |/ / _ \ '__|
| |_) | (_) |   <  __/ |   
| .__/ \___/|_|\_\___|_|   
| |                        
|_|  """ + "\nThe dealer has dealt is dealing...\n")
    
    person = Player(200)
    computer = Player(200)
    newDeck = Deck()
    newDeck.shuffle()
    dealer_cards = newDeck.deal_cards(2)
    person.hand = newDeck.deal_cards(2)
    computer.hand = newDeck.deal_cards(2)
    
    print("Dealer's cards are: " + dealersCards(dealer_cards))
    print("\nYour cards are: " + playersCards(person) + "\n")
    
    while True:
        user_input = input(f"1. Check\n2. Call\n3. Bet\n4. Raise\n5. Fold\nWhat would you like to do? ")
        if user_input in ["1", "2", "3", "4", "5"]:
            break
        else:
            print("\nWRONG INPUT, PLEASE ENTER CORRECT INPUT!")
    # if betInProgress or raisedInProgress:
    #     ableToCheck = False
    # if betInProgress and called:
    #     if (person.pot + betAmount) > person.money:
    #         print("can't do that!")
    #     person.pot += betAmount
    # elif raisedInProgress and called:
    #     if (person.pot + raisedAmount) > person.money:
    #         print("can't do that!")
    #     person.pot += raisedAmount