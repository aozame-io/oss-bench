//! Tauri で、Okeru の窓と同じことだけをする: 渡されたファイル 1 つを読み書きする。
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::fs;
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use tauri::ipc::{InvokeBody, Request, Response};

struct Given(PathBuf);

#[tauri::command]
fn launched(given: tauri::State<'_, Given>) -> String {
    let name = given.0.file_name().unwrap_or_default();
    name.to_string_lossy().into_owned()
}
#[tauri::command(async)]
fn read(given: tauri::State<'_, Given>) -> Result<Response, String> {
    let bytes = fs::read(&given.0).map_err(|error| error.to_string())?;
    Ok(Response::new(bytes))
}
#[tauri::command(async)]
fn write(request: Request<'_>, given: tauri::State<'_, Given>) -> Result<(), String> {
    let InvokeBody::Raw(bytes) = request.body() else {
        return Err("the bytes came as JSON".into());
    };
    write_beside(&given.0, bytes).map_err(|error| error.to_string())
}
/// okeru の窓と同じ書き方: 隣に書いてから置き換える
fn write_beside(path: &Path, bytes: &[u8]) -> io::Result<()> {
    let mut name = path.file_name().unwrap_or_default().to_owned();
    name.push(format!(".{}.part", std::process::id()));
    let beside = path.with_file_name(name);
    let mut file = fs::File::create(&beside)?;
    file.write_all(bytes)?;
    file.sync_all()?;
    if let Ok(before) = fs::metadata(path) {
        fs::set_permissions(&beside, before.permissions())?;
    }
    fs::rename(&beside, path)
}

#[cfg(not(feature = "plugins"))]
fn with_plugins(builder: tauri::Builder<tauri::Wry>) -> tauri::Builder<tauri::Wry> {
    builder
}
#[cfg(feature = "plugins")]
fn with_plugins(builder: tauri::Builder<tauri::Wry>) -> tauri::Builder<tauri::Wry> {
    builder
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_single_instance::init(|_, _, _| {}))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_opener::init())
}

fn main() {
    let path = std::env::args_os().nth(1).unwrap_or_default();
    with_plugins(tauri::Builder::default())
        .manage(Given(path.into()))
        .invoke_handler(tauri::generate_handler![launched, read, write])
        .run(tauri::generate_context!())
        .expect("the window did not open");
}
