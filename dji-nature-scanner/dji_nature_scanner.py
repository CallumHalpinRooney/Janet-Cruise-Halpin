#!/usr/bin/env python3
"""
dji_nature_scanner.py

Live nature-identification HUD for a DJI drone (or any video source).

Watches a video stream, detects when the camera has stabilized (hovering)
over a subject using Farnebeck dense optical flow on a small center ROI,
and — once stable long enough — fires a background call to the Anthropic
API to identify the plant / tree / animal centered in frame. Results are
rendered as a heads-up display over the live video.

Run:
    python dji_nature_scanner.py --source 0
    python dji_nature_scanner.py --source rtmp://127.0.0.1:1935/live/stream
    python dji_nature_scanner.py --source /path/to/video.mp4

Controls:
    SPACE  Force an immediate scan, bypassing the hover requirement.
    q      Quit cleanly (releases the capture device, closes windows).

See CLAUDE.md for the full option list and architecture notes.
"""

from __future__ import annotations

import argparse
import base64
import io
import os
import sys
import threading
import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Optional

import cv2
import numpy as np
from dotenv import load_dotenv
from PIL import Image

try:
    import anthropic
except ImportError:  # pragma: no cover - surfaced to the user at startup instead
    anthropic = None


# --------------------------------------------------------------------------
# Configuration defaults (all overridable via CLI flags — see build_arg_parser)
# --------------------------------------------------------------------------

MOVEMENT_THRESHOLD = 2.5        # px — avg optical-flow magnitude below this counts as "still"
HOVER_REQUIRED_SEC = 2.0        # seconds of continuous stillness before a scan fires
COOLDOWN_SEC = 10.0             # seconds to ignore new triggers after a scan
ROI_SIZE = 200                  # center region (px, square) used for motion detection
MAX_IMAGE_DIM = 1024            # longest edge, in px, sent to the API
JPEG_QUALITY = 85

# claude-3-5-sonnet-20241022 (named in the original spec) was retired on
# 2025-10-28. claude-sonnet-5 is the current, actively-served replacement
# with the same vision capabilities.
MODEL_NAME = "claude-sonnet-5"

SYSTEM_PROMPT = (
    "You are the vision system of a nature-scanning drone HUD. You are shown "
    "a single frame from a drone camera that has just stabilized over a "
    "subject centered in the frame. Identify the single most prominent "
    "natural item at the center of the image — a plant, tree, or animal. "
    "Respond in EXACTLY three short lines, nothing else, no markdown, no "
    "numbering:\n"
    "Line 1: Common Name (Scientific Name)\n"
    "Line 2: Key visible features and apparent health/condition\n"
    "Line 3: One concise, interesting ecological or fun fact\n"
    "Keep every line under 70 characters so it fits on a HUD overlay. If "
    "nothing identifiable is centered in frame, say so on line 1 and leave "
    "lines 2-3 brief."
)


# --------------------------------------------------------------------------
# Scan state
# --------------------------------------------------------------------------

class ReticleState(Enum):
    MOVING = "moving"        # RED — high optical flow, drone in motion
    HOVERING = "hovering"    # YELLOW — stabilizing, hover timer counting up
    SCANNING = "scanning"    # GREEN — scan triggered / API call in flight
    COOLDOWN = "cooldown"    # GRAY — recently scanned, ignoring new triggers


RETICLE_COLORS = {
    ReticleState.MOVING: (0, 0, 255),      # BGR red
    ReticleState.HOVERING: (0, 220, 255),  # BGR yellow
    ReticleState.SCANNING: (0, 200, 0),    # BGR green
    ReticleState.COOLDOWN: (140, 140, 140),  # BGR gray
}


@dataclass
class ScannerState:
    """Shared mutable state, guarded by `lock` for anything the worker thread touches."""

    lock: threading.Lock = field(default_factory=threading.Lock)
    hover_start: Optional[float] = None
    last_scan_time: float = 0.0
    scanning: bool = False
    hud_lines: list[str] = field(default_factory=lambda: ["Awaiting stable hover..."])


# --------------------------------------------------------------------------
# Optical flow / hover detection
# --------------------------------------------------------------------------

def get_center_roi(frame: np.ndarray, size: int = ROI_SIZE) -> np.ndarray:
    """Return a `size`x`size` grayscale crop from the center of `frame`."""
    h, w = frame.shape[:2]
    half = size // 2
    cx, cy = w // 2, h // 2
    x1, y1 = max(cx - half, 0), max(cy - half, 0)
    x2, y2 = min(cx + half, w), min(cy + half, h)
    roi = frame[y1:y2, x1:x2]
    return cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)


def average_flow_magnitude(prev_gray: np.ndarray, curr_gray: np.ndarray) -> float:
    """Compute average Farneback dense-optical-flow magnitude between two grayscale ROIs."""
    if prev_gray.shape != curr_gray.shape:
        return 0.0
    flow = cv2.calcOpticalFlowFarneback(
        prev_gray, curr_gray, None,
        pyr_scale=0.5, levels=3, winsize=15,
        iterations=3, poly_n=5, poly_sigma=1.2, flags=0,
    )
    magnitude, _ = cv2.cartToPolar(flow[..., 0], flow[..., 1])
    return float(np.mean(magnitude))


# --------------------------------------------------------------------------
# Anthropic API integration
# --------------------------------------------------------------------------

def encode_frame_b64(frame: np.ndarray, max_dim: int = MAX_IMAGE_DIM) -> str:
    """Resize `frame` so its longest edge is <= max_dim, then JPEG+base64 encode it."""
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    image = Image.fromarray(rgb)

    w, h = image.size
    longest = max(w, h)
    if longest > max_dim:
        scale = max_dim / float(longest)
        image = image.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)

    buf = io.BytesIO()
    image.save(buf, format="JPEG", quality=JPEG_QUALITY)
    return base64.standard_b64encode(buf.getvalue()).decode("utf-8")


def identify_subject(client: "anthropic.Anthropic", frame: np.ndarray) -> str:
    """Send `frame` to Claude and return the raw 3-line HUD text (or an error string)."""
    b64_image = encode_frame_b64(frame)
    try:
        response = client.messages.create(
            model=MODEL_NAME,
            max_tokens=256,
            system=SYSTEM_PROMPT,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": "image/jpeg",
                                "data": b64_image,
                            },
                        },
                        {
                            "type": "text",
                            "text": "Identify the natural subject centered in this frame.",
                        },
                    ],
                }
            ],
        )
        text_blocks = [b.text for b in response.content if getattr(b, "type", None) == "text"]
        text = "\n".join(text_blocks).strip()
        return text or "No identification returned."
    except Exception as exc:  # noqa: BLE001 - surfaced to the HUD, not fatal to the app
        return f"Scan failed: {exc}"


def scan_worker(client: "anthropic.Anthropic", frame: np.ndarray, state: ScannerState) -> None:
    """Background-thread target: run the API call, then publish results to shared state."""
    result_text = identify_subject(client, frame)
    lines = [line for line in result_text.splitlines() if line.strip()][:3]
    if not lines:
        lines = ["No identification returned."]

    with state.lock:
        state.hud_lines = lines
        state.scanning = False
        state.last_scan_time = time.time()


# --------------------------------------------------------------------------
# HUD rendering
# --------------------------------------------------------------------------

def draw_reticle(frame: np.ndarray, reticle_state: ReticleState, hover_progress: float) -> None:
    """Draw the circular targeting reticle at screen center, color-coded by state."""
    h, w = frame.shape[:2]
    cx, cy = w // 2, h // 2
    color = RETICLE_COLORS[reticle_state]
    radius = ROI_SIZE // 2

    cv2.circle(frame, (cx, cy), radius, color, 2)
    cv2.circle(frame, (cx, cy), 4, color, -1)
    # Crosshair ticks
    tick = 14
    cv2.line(frame, (cx - radius - tick, cy), (cx - radius, cy), color, 2)
    cv2.line(frame, (cx + radius, cy), (cx + radius + tick, cy), color, 2)
    cv2.line(frame, (cx, cy - radius - tick), (cx, cy - radius), color, 2)
    cv2.line(frame, (cx, cy + radius), (cx, cy + radius + tick), color, 2)

    # Hover progress arc — fills in as the hover timer counts up toward trigger
    if reticle_state == ReticleState.HOVERING and hover_progress > 0:
        angle = int(360 * min(hover_progress, 1.0))
        cv2.ellipse(frame, (cx, cy), (radius + 8, radius + 8), -90, 0, angle, color, 3)


def draw_hud_box(frame: np.ndarray, header: str, lines: list[str]) -> None:
    """Draw a semi-transparent status box at the bottom of the frame."""
    h, w = frame.shape[:2]
    box_h = 34 + 26 * len(lines)
    box_h = max(box_h, 70)
    y1 = h - box_h - 16
    y2 = h - 16
    x1, x2 = 16, w - 16

    overlay = frame.copy()
    cv2.rectangle(overlay, (x1, y1), (x2, y2), (20, 20, 20), -1)
    cv2.addWeighted(overlay, 0.55, frame, 0.45, 0, frame)
    cv2.rectangle(frame, (x1, y1), (x2, y2), (80, 80, 80), 1)

    cv2.putText(frame, header, (x1 + 14, y1 + 26),
                cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 220, 255), 1, cv2.LINE_AA)

    for i, line in enumerate(lines):
        y = y1 + 58 + i * 26
        cv2.putText(frame, line, (x1 + 14, y),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1, cv2.LINE_AA)


# --------------------------------------------------------------------------
# CLI / main loop
# --------------------------------------------------------------------------

def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="DJI drone nature scanner HUD")
    parser.add_argument(
        "--source", default="0",
        help="Video source: webcam index (default 0), RTMP/RTSP URL, or video file path.",
    )
    parser.add_argument("--movement-threshold", type=float, default=MOVEMENT_THRESHOLD,
                         help=f"Avg optical-flow magnitude below which the drone is 'still' (default {MOVEMENT_THRESHOLD}).")
    parser.add_argument("--hover-sec", type=float, default=HOVER_REQUIRED_SEC,
                         help=f"Seconds of continuous stillness required to trigger a scan (default {HOVER_REQUIRED_SEC}).")
    parser.add_argument("--cooldown-sec", type=float, default=COOLDOWN_SEC,
                         help=f"Seconds to ignore new triggers after a scan (default {COOLDOWN_SEC}).")
    parser.add_argument("--roi-size", type=int, default=ROI_SIZE,
                         help=f"Size (px) of the square center ROI used for motion detection (default {ROI_SIZE}).")
    parser.add_argument("--model", default=MODEL_NAME,
                         help=f"Anthropic model ID to use for identification (default {MODEL_NAME}).")
    parser.add_argument("--window-name", default="DJI Nature Scanner",
                         help="OpenCV window title.")
    return parser


def resolve_source(raw: str):
    """cv2.VideoCapture wants an int for webcam indices, a string for everything else."""
    return int(raw) if raw.isdigit() else raw


def build_anthropic_client() -> "anthropic.Anthropic":
    if anthropic is None:
        print("The 'anthropic' package is not installed. Run: pip install -r requirements.txt",
              file=sys.stderr)
        sys.exit(1)

    load_dotenv()
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        print(
            "ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key, "
            "or export ANTHROPIC_API_KEY in your shell.",
            file=sys.stderr,
        )
        sys.exit(1)
    return anthropic.Anthropic(api_key=api_key)


def main() -> None:
    args = build_arg_parser().parse_args()
    global MODEL_NAME
    MODEL_NAME = args.model

    client = build_anthropic_client()

    source = resolve_source(args.source)
    cap = cv2.VideoCapture(source)
    if not cap.isOpened():
        print(f"Could not open video source: {args.source!r}", file=sys.stderr)
        sys.exit(1)

    state = ScannerState()
    prev_gray_roi: Optional[np.ndarray] = None

    print("DJI Nature Scanner running. Press SPACE to force a scan, 'q' to quit.")

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                print("Video stream ended or read failed.", file=sys.stderr)
                break

            gray_roi = get_center_roi(frame, args.roi_size)
            magnitude = 0.0
            if prev_gray_roi is not None:
                magnitude = average_flow_magnitude(prev_gray_roi, gray_roi)
            prev_gray_roi = gray_roi

            now = time.time()
            with state.lock:
                scanning = state.scanning
                in_cooldown = (not scanning) and (now - state.last_scan_time < args.cooldown_sec)
                hud_lines = list(state.hud_lines)

            hover_progress = 0.0
            if scanning:
                reticle_state = ReticleState.SCANNING
                header = "SCANNING..."
            elif in_cooldown:
                reticle_state = ReticleState.COOLDOWN
                header = "COOLDOWN"
                with state.lock:
                    state.hover_start = None
            elif magnitude < args.movement_threshold:
                with state.lock:
                    if state.hover_start is None:
                        state.hover_start = now
                    hover_elapsed = now - state.hover_start
                hover_progress = hover_elapsed / args.hover_sec if args.hover_sec > 0 else 1.0
                reticle_state = ReticleState.HOVERING
                header = "STABILIZING..."
                if hover_elapsed >= args.hover_sec:
                    with state.lock:
                        state.scanning = True
                        state.hover_start = None
                    threading.Thread(
                        target=scan_worker, args=(client, frame.copy(), state), daemon=True,
                    ).start()
                    reticle_state = ReticleState.SCANNING
                    header = "SCANNING..."
            else:
                with state.lock:
                    state.hover_start = None
                reticle_state = ReticleState.MOVING
                header = "MOVING"

            draw_reticle(frame, reticle_state, hover_progress)
            draw_hud_box(frame, header, hud_lines)
            cv2.imshow(args.window_name, frame)

            key = cv2.waitKey(1) & 0xFF
            if key == ord("q"):
                break
            elif key == ord(" "):
                with state.lock:
                    already_scanning = state.scanning
                    if not already_scanning:
                        state.scanning = True
                        state.hover_start = None
                if not already_scanning:
                    threading.Thread(
                        target=scan_worker, args=(client, frame.copy(), state), daemon=True,
                    ).start()
    finally:
        cap.release()
        cv2.destroyAllWindows()
        print("Capture released, windows closed. Bye.")


if __name__ == "__main__":
    main()
