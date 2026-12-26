// Optional, explicit Codex planning. Never forward keyboard events, files or the task list.
use serde_json::{json, Value};
use std::{
    fs,
    io::Write,
    path::PathBuf,
    process::{Command, Stdio},
    time::{Duration, Instant},
};
use tauri::{Emitter, WebviewWindow};

#[tauri::command]
pub fn neo_preview() -> bool {
    std::env::args().any(|arg| arg == "--neo-preview")
}

/// Restricted to the local checklist. Status is aggregate only, with no key data.
#[tauri::command]
pub fn neo_input(window: WebviewWindow, action: &str) -> Result<Value, String> {
    if window.label() != "neo" {
        return Err("Only the checklist can manage typing".into());
    }
    #[cfg(target_os = "macos")]
    if !neo_preview() {
        use crate::input_hook::macos_hook as mac;
        match action {
            "status" => {}
            "connect" => {
                mac::trigger_macos_reconnect();
                mac::open_macos_privacy_pane("input_monitoring");
            }
            "retry" => mac::neo_reconnect(),
            "locate" => {
                let exe = std::env::current_exe().map_err(|e| e.to_string())?;
                let bundle = exe.ancestors().find(|p| p.extension().is_some_and(|x| x == "app"))
                    .ok_or("No app bundle")?;
                Command::new("/usr/bin/open").arg("-R").arg(bundle)
                    .spawn().map_err(|e| e.to_string())?;
            }
            _ => return Err("Unknown input action".into()),
        }
        return Ok(mac::neo_status());
    }
    Ok(Value::Null)
}

#[tauri::command]
pub async fn neo_glass(window: WebviewWindow, enabled: bool, white_ink: bool) -> bool {
    if !matches!(window.label(), "neo" | "menu") { return false; }
    #[cfg(target_os = "macos")]
    return crate::macos_window::checklist_glass(window, enabled, white_ink);
    #[cfg(not(target_os = "macos"))]
    false
}

fn codex_path() -> Result<PathBuf, String> {
    [
        "/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex",
        "/Applications/Codex.app/Contents/Resources/codex",
        "/opt/homebrew/bin/codex",
        "/usr/local/bin/codex",
    ]
    .iter()
    .map(PathBuf::from)
    .find(|p| p.is_file())
    .ok_or_else(|| "未找到 Codex CLI".into())
}

fn run_planner(task: String) -> Result<Value, String> {
    let binary = codex_path()?;
    let dir = std::env::temp_dir().join(format!(
        "citrus-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos()
    ));
    fs::create_dir(&dir).map_err(|_| "无法创建临时目录")?;
    let result = (|| -> Result<Value, String> {
        let schema = json!({"type":"object","additionalProperties":false,
        "required":["title","size","steps","priority"],"properties":{
            "title":{"type":"string"},
            "size":{"type":"string","enum":["big","small"]},
            "priority":{"type":"boolean"},"steps":{"type":"array","items":{"type":"string"}}
        }});
        fs::write(dir.join("schema.json"), schema.to_string()).map_err(|_| "无法写入格式")?;
        let mut child = Command::new(binary)
            .current_dir(&dir)
            .args([
                "exec",
                "--ephemeral",
                "--ignore-user-config",
                "--no-subagents",
                "--skip-git-repo-check",
                "--sandbox",
                "read-only",
                "-c",
                "features.shell_tool=false",
                "-c",
                "model_reasoning_effort=\"low\"",
                "--output-schema",
                "schema.json",
                "-o",
                "result.json",
                "-",
            ])
            .stdin(Stdio::piped())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|_| "无法启动 Codex")?;
        let prompt = format!("{}\n任务数据：{}", crate::neo_ai::INSTRUCTION, json!(task));
        let start = Instant::now();
        let sent = child
            .stdin
            .take()
            .is_some_and(|mut p| p.write_all(prompt.as_bytes()).is_ok());
        loop {
            match child.try_wait() {
                Ok(Some(status)) if status.success() => break,
                Ok(Some(_)) => return Err("请检查 Codex 登录状态".into()),
                Ok(None) if sent && start.elapsed() < Duration::from_secs(60) => {
                    std::thread::sleep(Duration::from_millis(100))
                }
                _ => {
                    let _ = child.kill();
                    let _ = child.wait();
                    return Err("Codex 暂时不可用".into());
                }
            }
        }
        let bytes = fs::read(dir.join("result.json")).map_err(|_| "没有收到计划")?;
        serde_json::from_slice(&bytes).map_err(|_| "格式无效".into())
    })();
    let _ = fs::remove_dir_all(dir);
    result
}

#[tauri::command]
pub async fn plan_neo_task(window: WebviewWindow, task: String, provider: Option<String>) -> Result<Value, String> {
    if window.label() != "neo" || task.trim().is_empty() || task.chars().count() > 4000 {
        return Err("无效的任务".into());
    }
    if provider.as_deref() == Some("deepseek") {
        return crate::neo_ai::deepseek(task).await;
    }
    let notify = |status: &str| {
        let _ = window.emit(
            "kuro-agent-event",
            json!({"kind":"status","status":status,
            "source":"Codex","session":"neo-plan","text":match status {
                "thinking"=>"正在拆解任务", "done"=>"清单排好了", _=>"已切回本地整理"
            }}),
        );
    };
    notify("thinking");
    let result = tauri::async_runtime::spawn_blocking(move || run_planner(task))
        .await
        .unwrap_or_else(|_| Err("无法整理".into()));
    notify(if result.is_ok() { "done" } else { "error" });
    result
}

static APART: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
pub fn is_apart() -> bool {
    APART.load(std::sync::atomic::Ordering::Acquire)
}

static SPLIT: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

pub fn split_enabled() -> bool {
    SPLIT.load(std::sync::atomic::Ordering::Acquire)
}

#[tauri::command]
pub fn neo_detach_enabled(enabled: bool) {
    SPLIT.store(
        enabled && cfg!(any(windows, target_os = "macos")),
        std::sync::atomic::Ordering::Release,
    );
}

#[tauri::command]
pub fn neo_order_desk(app: tauri::AppHandle, visible: bool) {
    APART.store(visible, std::sync::atomic::Ordering::Release);
    if !visible {
        return;
    }
    #[cfg(target_os = "macos")]
    {
        use tauri::Manager;
        if let (Some(desk), Some(pet)) = (
            app.get_webview_window("desk"),
            app.get_webview_window("main"),
        ) {
            crate::macos_window::order_window_relative(&desk, &pet, false);
        }
    }
}

// Both inputs are logical points. CoreGraphics counts y from the top of the
// primary screen, whereas NSWindow.frame counts from the bottom.
#[cfg(target_os = "macos")]
pub fn mac_drag_hit(cursor: (f64, f64), snap: &crate::macos_window::DragSnapshot) -> (f64, f64) {
    let top = snap.primary_height - snap.origin_y - snap.height;
    (
        (cursor.0 - snap.origin_x) / snap.width,
        (cursor.1 - top) / snap.height,
    )
}

// Send absolute displacements in Cocoa points so a slow frame never loses deltas.
// Use the existing mouse state polling only for the duration of a left drag.
#[cfg(target_os = "macos")]
pub fn track_drag(app: &tauri::AppHandle, start: (f64, f64), hit: Option<(f64, f64)>) {
    use crate::input_hook::macos_hook::{cursor_pos_points, is_left_mouse_down};
    let send = |step: u8, x: f64, y: f64| app.emit_to("main", "neo-drag", (step, x, y));
    // A press on the already detached notebook bypasses hit testing.
    let (kind, x, y) = hit.map(|(x, y)| (0, x, y)).unwrap_or((3, 0., 0.));
    if send(kind, x, y).is_err() {
        return;
    }
    let mut last = start;
    while is_left_mouse_down() {
        if let Some(pos) = cursor_pos_points() {
            if last != pos && send(1, pos.0 - start.0, pos.1 - start.1).is_err() {
                break;
            }
            last = pos;
        }
        std::thread::sleep(Duration::from_millis(10));
    }
    let end = cursor_pos_points().unwrap_or(last);
    let _ = send(2, end.0 - start.0, end.1 - start.1);
}

#[tauri::command]
pub async fn neo_drag_desk(app: tauri::AppHandle) {
    #[cfg(windows)]
    if split_enabled() {
        let _ = tauri::async_runtime::spawn_blocking(move || {
            if let Some(start) = windows_cursor() {
                track_windows_drag(&app, start, None);
            }
        }).await;
    }
    #[cfg(target_os = "macos")]
    if split_enabled() {
        let _ = tauri::async_runtime::spawn_blocking(move || {
            if let Some(start) = crate::input_hook::macos_hook::cursor_pos_points() {
                track_drag(&app, start, None);
            }
        })
        .await;
    }
}

#[cfg(windows)]
fn windows_cursor() -> Option<(i32, i32)> {
    use windows_sys::Win32::{Foundation::POINT, UI::WindowsAndMessaging::GetCursorPos};
    let mut p = POINT { x: 0, y: 0 };
    (unsafe { GetCursorPos(&mut p) } != 0).then_some((p.x,p.y))
}

// Dock expects logical deltas and applies the starting monitor scale itself.
#[cfg(windows)]
pub fn track_windows_drag(app: &tauri::AppHandle, start: (i32,i32), hit: Option<(f64,f64)>) {
    use tauri::Manager;
    let Some(win) = app.get_webview_window("main") else { return; };
    let scale = win.scale_factor().unwrap_or(1.0).max(0.5);
    let send = |step: u8, x: f64, y: f64| app.emit_to("main", "neo-drag", (step, x, y));
    let (kind,x,y) = hit.map(|(x,y)| (0,x,y)).unwrap_or((3,0.,0.));
    if send(kind,x,y).is_err() { return; }
    let mut last = start;
    let offset = |step, p:(i32,i32)| send(step, (p.0-start.0) as f64/scale, (p.1-start.1) as f64/scale);
    while crate::input_hook::win_async_primary_button_down() {
        let Some(p) = windows_cursor() else { break; };
        if last != p && offset(1,p).is_err() { break; }
        last = p;
        std::thread::sleep(Duration::from_millis(10));
    }
    let _ = offset(2,windows_cursor().unwrap_or(last));
}
