# DJI Nature Scanner

A single-file Python app that watches a live video stream (DJI drone feed,
webcam, RTMP/RTSP URL, or a video file), detects when the camera has
stabilized ("hovering") over a subject using dense optical flow, and calls
the Anthropic API in the background to identify the plant, tree, or animal
centered in frame. Results render as a heads-up display (HUD) over the
video window.

## Project structure

```
dji-nature-scanner/
├── dji_nature_scanner.py   # entire application (single file, modular functions)
├── requirements.txt        # opencv-python, anthropic, pillow, numpy, python-dotenv
├── .env.example             # copy to .env and set ANTHROPIC_API_KEY
└── CLAUDE.md                 # this file
```

There is no package structure — everything lives in `dji_nature_scanner.py`,
organized into clearly separated sections:

- **Config defaults** — tunable constants (`MOVEMENT_THRESHOLD`,
  `HOVER_REQUIRED_SEC`, `COOLDOWN_SEC`, `ROI_SIZE`, `MAX_IMAGE_DIM`,
  `MODEL_NAME`), all overridable via CLI flags.
- **`ReticleState` / `ScannerState`** — the HUD reticle's state machine and
  the mutable state shared between the main thread and background scan
  threads (guarded by `ScannerState.lock`).
- **Optical flow** — `get_center_roi()` crops a `ROI_SIZE`×`ROI_SIZE` (default
  200×200) grayscale square from the center of each frame;
  `average_flow_magnitude()` runs `cv2.calcOpticalFlowFarneback` between
  consecutive ROIs and returns the mean flow magnitude.
- **Anthropic integration** — `encode_frame_b64()` resizes the trigger frame
  to a max dimension of 1024px and JPEG/base64-encodes it;
  `identify_subject()` sends it to Claude with a system prompt that asks for
  a strict 3-line HUD-friendly response; `scan_worker()` is the function run
  on a background `threading.Thread` so the video loop never blocks on the
  API call.
- **HUD rendering** — `draw_reticle()` draws the circular targeting reticle
  (with a progress arc while hovering); `draw_hud_box()` draws the
  semi-transparent status box at the bottom of the frame.
- **CLI / main loop** — `build_arg_parser()`, `resolve_source()`,
  `build_anthropic_client()`, and `main()` tie it all together.

## Setup

```bash
cd dji-nature-scanner
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# edit .env and set ANTHROPIC_API_KEY=sk-ant-...
```

## Run

```bash
# Webcam (default)
python dji_nature_scanner.py

# Explicit webcam index
python dji_nature_scanner.py --source 0

# DJI drone RTMP/RTSP stream
python dji_nature_scanner.py --source rtmp://127.0.0.1:1935/live/stream
python dji_nature_scanner.py --source rtsp://192.168.1.50:8554/live

# A recorded video file
python dji_nature_scanner.py --source /path/to/flight.mp4
```

## CLI options

| Flag | Default | Description |
|---|---|---|
| `--source` | `0` | Webcam index, RTMP/RTSP URL, or video file path. |
| `--movement-threshold` | `2.5` | Avg. optical-flow magnitude (px) below which the drone counts as "still". |
| `--hover-sec` | `2.0` | Seconds of continuous stillness required before a scan auto-triggers. |
| `--cooldown-sec` | `10.0` | Seconds after a scan during which new triggers are ignored. |
| `--roi-size` | `200` | Size (px) of the square center region used for motion detection. |
| `--model` | `claude-sonnet-5` | Anthropic model ID used for identification. |
| `--window-name` | `DJI Nature Scanner` | OpenCV window title. |

## Controls

| Key | Action |
|---|---|
| `SPACE` | Force an immediate scan, bypassing the hover requirement (still respects "one scan in flight at a time"). |
| `q` | Quit cleanly — releases the video capture and destroys the OpenCV window. |

## How it works

1. Every frame, a 200×200 center ROI is converted to grayscale and compared
   against the previous frame's ROI via Farneback dense optical flow.
2. If the average flow magnitude stays below `MOVEMENT_THRESHOLD`
   continuously for `HOVER_REQUIRED_SEC`, a scan triggers automatically.
   `SPACE` triggers one immediately regardless of the hover timer.
3. A triggered scan spawns a daemon `threading.Thread` that resizes the
   frame (max 1024px on the long edge), base64/JPEG-encodes it, and sends
   it to Claude with a vision request. The video loop keeps rendering at
   full frame rate while this is in flight.
4. The model is asked for exactly 3 lines: common name (scientific name),
   key features/health, and a short ecological/fun fact. These populate the
   HUD status box once the call returns.
5. After a scan completes, a `COOLDOWN_SEC` window prevents immediately
   re-triggering on the same subject.

### Reticle color logic

| Color | Meaning |
|---|---|
| Red | Drone in motion / optical flow above threshold. |
| Yellow | Hovering detected — hover timer counting up (progress arc fills in). |
| Green | Scan triggered / API call in flight. |
| Gray | Cooldown active after a recent scan. |

## Notes

- The original spec named `claude-3-5-sonnet-20241022`, which Anthropic
  retired on 2025-10-28. This app uses `claude-sonnet-5` (current, actively
  served, same vision capability) by default — override with `--model` if
  you need a different one.
- API calls always run off the main thread, so a slow or failed request
  never freezes the video window; failures render as `Scan failed: ...` in
  the HUD box instead of crashing the app.
- `ANTHROPIC_API_KEY` is loaded from a `.env` file (via `python-dotenv`) or
  the environment; the app exits with a clear message if neither is set.
