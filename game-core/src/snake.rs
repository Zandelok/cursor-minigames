use std::collections::VecDeque;

use crate::types::{Direction, GameStatus, InputState, Position, SnakeSnapshot};

const INITIAL_LENGTH: u32 = 3;
const DEFAULT_TICK_MS: f32 = 120.0;

pub struct SnakeGame {
    width: u32,
    height: u32,
    snake: VecDeque<Position>,
    direction: Direction,
    pending_direction: Direction,
    food: Position,
    score: u32,
    status: GameStatus,
    tick_accumulator_ms: f32,
    spawn_cursor: u32,
}

impl SnakeGame {
    pub fn new(width: u32, height: u32) -> Self {
        let safe_width = width.max(8);
        let safe_height = height.max(8);
        let mut snake = VecDeque::new();
        let center_x = safe_width / 2;
        let center_y = safe_height / 2;
        for offset in 0..INITIAL_LENGTH {
            snake.push_back(Position {
                x: center_x.saturating_sub(offset),
                y: center_y,
            });
        }
        let mut game = Self {
            width: safe_width,
            height: safe_height,
            snake,
            direction: Direction::Right,
            pending_direction: Direction::Right,
            food: Position { x: 0, y: 0 },
            score: 0,
            status: GameStatus::Ready,
            tick_accumulator_ms: 0.0,
            spawn_cursor: 0,
        };
        game.food = game.find_next_food_position();
        game
    }

    pub fn reset(&mut self) {
        *self = Self::new(self.width, self.height);
    }

    pub fn pause(&mut self) {
        if self.status == GameStatus::Running || self.status == GameStatus::Ready {
            self.status = GameStatus::Paused;
        }
    }

    pub fn resume(&mut self) {
        if self.status == GameStatus::Paused || self.status == GameStatus::Ready {
            self.status = GameStatus::Running;
        }
    }

    pub fn set_direction(&mut self, direction: Direction) {
        if !is_reverse(self.direction, direction) {
            self.pending_direction = direction;
        }
    }

    pub fn update(&mut self, input: Option<InputState>, dt_ms: f32) {
        if let Some(input_state) = input {
            if let Some(direction) = input_state.direction {
                self.set_direction(direction);
            }
        }

        if self.status == GameStatus::Paused || self.status == GameStatus::GameOver {
            return;
        }

        if self.status == GameStatus::Ready {
            self.status = GameStatus::Running;
        }

        self.tick_accumulator_ms += dt_ms.max(0.0);
        while self.tick_accumulator_ms >= DEFAULT_TICK_MS {
            self.tick_accumulator_ms -= DEFAULT_TICK_MS;
            if !self.step() {
                self.status = GameStatus::GameOver;
                break;
            }
        }
    }

    pub fn snapshot(&self) -> SnakeSnapshot {
        SnakeSnapshot {
            game_type: crate::types::GameType::Snake,
            status: self.status,
            width: self.width,
            height: self.height,
            snake: self.snake.iter().copied().collect(),
            food: self.food,
            score: self.score,
        }
    }

    fn step(&mut self) -> bool {
        self.direction = self.pending_direction;
        let Some(head) = self.snake.front().copied() else {
            return false;
        };
        let next_head = next_position(head, self.direction, self.width, self.height);

        if self.snake.iter().any(|segment| *segment == next_head) {
            return false;
        }

        self.snake.push_front(next_head);
        if next_head == self.food {
            self.score = self.score.saturating_add(1);
            self.food = self.find_next_food_position();
        } else {
            let _ = self.snake.pop_back();
        }
        true
    }

    fn find_next_food_position(&mut self) -> Position {
        let cells = self.width * self.height;
        for _ in 0..cells {
            self.spawn_cursor = (self.spawn_cursor + 1) % cells;
            let candidate = Position {
                x: self.spawn_cursor % self.width,
                y: self.spawn_cursor / self.width,
            };
            if self.snake.iter().all(|segment| *segment != candidate) {
                return candidate;
            }
        }
        Position { x: 0, y: 0 }
    }
}

fn next_position(head: Position, direction: Direction, width: u32, height: u32) -> Position {
    match direction {
        Direction::Up => Position {
            x: head.x,
            y: if head.y == 0 { height - 1 } else { head.y - 1 },
        },
        Direction::Down => Position {
            x: head.x,
            y: (head.y + 1) % height,
        },
        Direction::Left => Position {
            x: if head.x == 0 { width - 1 } else { head.x - 1 },
            y: head.y,
        },
        Direction::Right => Position {
            x: (head.x + 1) % width,
            y: head.y,
        },
    }
}

fn is_reverse(current: Direction, next: Direction) -> bool {
    matches!(
        (current, next),
        (Direction::Up, Direction::Down)
            | (Direction::Down, Direction::Up)
            | (Direction::Left, Direction::Right)
            | (Direction::Right, Direction::Left)
    )
}

#[cfg(test)]
mod tests {
    use super::SnakeGame;
    use crate::types::{Direction, GameStatus};

    #[test]
    fn direction_reversal_is_ignored() {
        let mut game = SnakeGame::new(12, 12);
        game.set_direction(Direction::Left);
        game.update(None, 200.0);
        let snapshot = game.snapshot();
        assert_eq!(snapshot.status, GameStatus::Running);
    }

    #[test]
    fn update_uses_tick_interval() {
        let mut game = SnakeGame::new(12, 12);
        let first = game.snapshot().snake[0];
        game.update(None, 30.0);
        let after_short = game.snapshot().snake[0];
        assert_eq!(first, after_short);
        game.update(None, 200.0);
        let after_long = game.snapshot().snake[0];
        assert_ne!(first, after_long);
    }
}

