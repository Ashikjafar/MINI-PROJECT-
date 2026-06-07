from dataclasses import dataclass, field


@dataclass
class User:
    username: str
    score: int = 0
    xp: int = 0

    @property
    def level(self) -> int:
        return max(1, self.xp // 100)

    def update(self, score_delta: int, xp_delta: int):
        self.score += score_delta
        self.xp += xp_delta