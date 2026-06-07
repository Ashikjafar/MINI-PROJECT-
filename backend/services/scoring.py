def calculate_xp(score: int, streak: int) -> int:
    return score + (streak * 5)


def get_level(xp: int) -> int:
    return max(1, xp // 100)