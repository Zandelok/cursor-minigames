mod snake;
mod types;

use snake::SnakeGame;
use types::{GameType, InputState, SnakeSnapshot};
use wasm_bindgen::prelude::wasm_bindgen;

#[wasm_bindgen]
pub struct GameCore {
    game_type: GameType,
    snake: SnakeGame,
}

#[wasm_bindgen]
impl GameCore {
    #[wasm_bindgen(constructor)]
    pub fn init(width: u32, height: u32, game_type: String) -> Self {
        let parsed_game = GameType::from_input(game_type.as_str());
        Self {
            game_type: parsed_game,
            snake: SnakeGame::new(width, height),
        }
    }

    pub fn update(&mut self, input_state_json: String, dt_ms: f32) {
        let parsed_input = if input_state_json.trim().is_empty() {
            None
        } else {
            serde_json::from_str::<InputState>(&input_state_json).ok()
        };
        self.snake.update(parsed_input, dt_ms);
    }

    pub fn pause(&mut self) {
        self.snake.pause();
    }

    pub fn resume(&mut self) {
        self.snake.resume();
    }

    pub fn reset(&mut self) {
        self.snake.reset();
    }

    pub fn set_game(&mut self, game_type: String) {
        self.game_type = GameType::from_input(game_type.as_str());
        self.snake.reset();
    }

    pub fn snapshot_json(&self) -> String {
        let snapshot: SnakeSnapshot = self.snake.snapshot();
        serde_json::to_string(&snapshot).unwrap_or_else(|_| "{}".to_string())
    }
}


