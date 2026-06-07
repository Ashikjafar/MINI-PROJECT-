import random

SIGNS = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")


class GameEngine:
    def __init__(self):
        self.score = 0
        self.streak = 0
        self.current_target = random.choice(SIGNS)

    def new_round(self) -> str:
        self.current_target = random.choice(SIGNS)
        return self.current_target

    def check_answer(self, detected: str) -> bool:
        if detected and detected.upper() == self.current_target:
            self.score += 10
            self.streak += 1
            if self.streak % 5 == 0:
                self.score += 20  # streak bonus
            return True
        else:
            self.streak = 0
            return False