use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GameType {
    Snake,
    Tetris,
    Flappy,
}

impl GameType {
    pub fn from_input(value: &str) -> Self {
        match value {
            "tetris" => Self::Tetris,
            "flappy" => Self::Flappy,
            _ => Self::Snake,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GameStatus {
    Ready,
    Running,
    Paused,
    GameOver,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Direction {
    Up,
    Down,
    Left,
    Right,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Position {
    pub x: u32,
    pub y: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SnakeSnapshot {
    pub game_type: GameType,
    pub status: GameStatus,
    pub width: u32,
    pub height: u32,
    pub snake: Vec<Position>,
    pub food: Position,
    pub score: u32,
}

#[derive(Debug, Clone, Deserialize)]
pub struct InputState {
    pub direction: Option<Direction>,
}

