use game_core::GameCore;

#[test]
fn snapshot_json_returns_valid_payload() {
    let mut core = GameCore::init(20, 12, "snake".to_string());
    core.update("{\"direction\":\"right\"}".to_string(), 160.0);
    let snapshot = core.snapshot_json();
    assert!(snapshot.contains("\"score\""));
    assert!(snapshot.contains("\"snake\""));
}

#[test]
fn set_game_resets_runtime_state() {
    let mut core = GameCore::init(20, 12, "snake".to_string());
    core.update("{\"direction\":\"right\"}".to_string(), 300.0);
    core.set_game("tetris".to_string());
    let snapshot = core.snapshot_json();
    assert!(snapshot.contains("\"score\":0"));
}

