//! Notices when the user clicks, types or scrolls anywhere, without seeing
//! what: Windows tells when the last input happened and whether a mouse
//! button is down, which is enough to know the screen may be about to change
//! (a click or a key is what moves most slides on). No input hooks, no keys.
//! macOS tells how long ago each kind of input last happened, which says
//! as much.

use tauri::AppHandle;

/// Emits `user-input` on a click (press and release), a key or a wheel turn,
/// but not on plain mouse moves
pub fn watch(app: AppHandle) {
    #[cfg(windows)]
    std::thread::spawn(move || {
        use std::time::Duration;
        use tauri::Emitter;
        use windows::Win32::Foundation::POINT;
        use windows::Win32::UI::Input::KeyboardAndMouse::{
            GetAsyncKeyState, GetLastInputInfo, LASTINPUTINFO, VK_LBUTTON, VK_MBUTTON, VK_RBUTTON,
        };
        use windows::Win32::UI::WindowsAndMessaging::GetCursorPos;

        let mut last_tick = 0u32;
        let mut last_pos = POINT::default();
        let mut buttons = false;
        loop {
            std::thread::sleep(Duration::from_millis(30));
            let mut info = LASTINPUTINFO {
                cbSize: size_of::<LASTINPUTINFO>() as u32,
                dwTime: 0,
            };
            let mut pos = POINT::default();
            let read =
                unsafe { GetLastInputInfo(&mut info).as_bool() && GetCursorPos(&mut pos).is_ok() };
            if !read {
                continue;
            }
            let down = [VK_LBUTTON, VK_RBUTTON, VK_MBUTTON]
                .iter()
                .any(|key| unsafe { GetAsyncKeyState(key.0 as i32) } < 0);
            // New input with the cursor where it was: a key or the wheel
            let still_input = last_tick != 0 && info.dwTime != last_tick && pos == last_pos;
            if down != buttons || still_input {
                let _ = app.emit("user-input", ());
            }
            last_tick = info.dwTime;
            last_pos = pos;
            buttons = down;
        }
    });
    #[cfg(target_os = "macos")]
    std::thread::spawn(move || {
        use std::time::Duration;
        use tauri::Emitter;

        let mut last = mac::seconds_since();
        loop {
            std::thread::sleep(Duration::from_millis(30));
            let now = mac::seconds_since();
            if mac::happened(&last, &now) {
                let _ = app.emit("user-input", ());
            }
            last = now;
        }
    });
    #[cfg(not(any(windows, target_os = "macos")))]
    let _ = app;
}

/// Seconds since each kind of input, as the session's event source counts
/// them: no permission needed, nothing about what was typed
#[cfg(any(target_os = "macos", test))]
mod mac {
    // CGEventType: mouse buttons down and up, keys down, the wheel
    pub const KINDS: [u32; 8] = [1, 2, 3, 4, 25, 26, 10, 22];

    #[cfg(target_os = "macos")]
    pub fn seconds_since() -> [f64; KINDS.len()] {
        #[link(name = "CoreGraphics", kind = "framework")]
        extern "C" {
            fn CGEventSourceSecondsSinceLastEventType(state: i32, kind: u32) -> f64;
        }
        // kCGEventSourceStateCombinedSessionState
        const SESSION: i32 = 0;
        KINDS.map(|kind| unsafe { CGEventSourceSecondsSinceLastEventType(SESSION, kind) })
    }

    /// Some kind of input happened between two readings: its count went
    /// back toward zero instead of growing
    pub fn happened(before: &[f64], now: &[f64]) -> bool {
        before.iter().zip(now).any(|(b, n)| n < b)
    }
}

#[cfg(test)]
mod tests {
    use super::mac::happened;

    #[test]
    fn time_growing_is_no_input() {
        assert!(!happened(&[5.0, 9.0], &[5.03, 9.03]));
    }

    #[test]
    fn a_count_going_back_is_input() {
        assert!(happened(&[5.0, 9.0], &[5.03, 0.01]));
    }

    #[test]
    fn a_reading_unchanged_is_no_input() {
        assert!(!happened(&[5.0, 9.0], &[5.0, 9.0]));
    }
}
