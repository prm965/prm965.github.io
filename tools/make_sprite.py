"""
Turn an animated character clip into the hero sprite strip.

    python tools/make_sprite.py clip.mp4 --idle-time 4.0 --blink-times 6.2,6.3

The clip should have a locked camera and the character turning from one side
to the other (for example: look left -> look at camera -> look right).

What it does
  1. Extracts every frame with ffmpeg.
  2. Keeps --start..--end seconds of the turn, then picks --frames frames spaced
     evenly by *amount of motion* (mean squared error), so the turn feels smooth.
  3. Optionally adds blink frames taken at --blink-times.
  4. Removes a plain light background by flood-filling from the frame border
     (a white shirt survives because it never touches the edge).
  5. Crops to the character, resizes to --width, and packs one WebP strip
     (kept under the 16383 px browser limit).
  6. Prints the "character" settings to paste into data.js.

Needs: Python 3, ffmpeg, numpy, opencv-python, pillow.
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np
import cv2
from PIL import Image

MAX_W = 16383

def extract(video, out_dir):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", video, os.path.join(out_dir, "f_%05d.png")], check=True)
    fps = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
                          "-of", "default=nw=1:nk=1", video], capture_output=True, text=True).stdout.strip()
    num, den = (fps.split("/") + ["1"])[:2]
    files = sorted(f for f in os.listdir(out_dir) if f.endswith(".png"))
    return [os.path.join(out_dir, f) for f in files], float(num) / float(den)

def remove_bg(bgr, tol):
    h, w = bgr.shape[:2]
    mask = np.zeros((h + 2, w + 2), np.uint8)
    flags = 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8)
    lo = up = (tol, tol, tol)
    for x in range(0, w, max(1, w // 40)):
        for y in (0, h - 1):
            if mask[y + 1, x + 1] == 0:
                cv2.floodFill(bgr, mask, (x, y), 0, lo, up, flags)
    for y in range(0, h, max(1, h // 40)):
        for x in (0, w - 1):
            if mask[y + 1, x + 1] == 0:
                cv2.floodFill(bgr, mask, (x, y), 0, lo, up, flags)
    alpha = 255 - mask[1:-1, 1:-1]
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)          # soften the cut edge
    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = alpha
    return rgba

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out", default="assets/hero/sprite.webp")
    ap.add_argument("--frames", type=int, default=31, help="turn frames to keep")
    ap.add_argument("--start", type=float, default=0, help="turn starts (s)")
    ap.add_argument("--end", type=float, default=None, help="turn ends (s)")
    ap.add_argument("--idle-time", type=float, default=None, help="moment she looks at the camera (s)")
    ap.add_argument("--blink-times", default="", help="comma-separated times (s) of blink frames")
    ap.add_argument("--width", type=int, default=400, help="width of one frame in the strip")
    ap.add_argument("--tol", type=int, default=18, help="background colour tolerance")
    ap.add_argument("--keep-bg", action="store_true", help="skip background removal")
    a = ap.parse_args()

    tmp = tempfile.mkdtemp()
    files, fps = extract(a.video, tmp)
    s = int(a.start * fps); e = int(a.end * fps) if a.end else len(files) - 1
    turn = files[s:e + 1]
    small = [cv2.resize(cv2.imread(f, cv2.IMREAD_GRAYSCALE), (160, 90)).astype(np.float32) for f in turn]
    motion = np.concatenate([[0], np.cumsum([np.mean((small[i] - small[i - 1]) ** 2) for i in range(1, len(small))])])
    picks = sorted(set(int(np.argmin(np.abs(motion - t))) for t in np.linspace(0, motion[-1], a.frames)))
    chosen = [turn[i] for i in picks]

    idle = len(chosen) // 2
    if a.idle_time is not None:
        want = int(a.idle_time * fps) - s
        idle = int(np.argmin([abs(s_i - want) for s_i in picks]))

    blink_files = [files[min(len(files) - 1, int(float(t) * fps))] for t in a.blink_times.split(",") if t.strip()]
    all_files = chosen + blink_files

    imgs = []
    for f in all_files:
        bgr = cv2.imread(f)
        imgs.append(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGBA) if a.keep_bg else remove_bg(bgr, a.tol))

    # crop to the union of visible pixels (+ padding)
    alpha = np.max([im[:, :, 3] for im in imgs], axis=0)
    ys, xs = np.where(alpha > 10)
    pad = 12
    x0, x1 = max(0, xs.min() - pad), min(alpha.shape[1], xs.max() + pad)
    y0, y1 = max(0, ys.min() - pad), min(alpha.shape[0], ys.max() + pad)

    fw = a.width
    fh = round((y1 - y0) * fw / (x1 - x0))
    if fw * len(imgs) > MAX_W:
        fw = MAX_W // len(imgs); fh = round((y1 - y0) * fw / (x1 - x0))
        print(f"Note: frame width reduced to {fw}px to stay under {MAX_W}px", file=sys.stderr)
    strip = Image.new("RGBA", (fw * len(imgs), fh), (0, 0, 0, 0))
    for i, im in enumerate(imgs):
        strip.paste(Image.fromarray(im[y0:y1, x0:x1]).resize((fw, fh), Image.LANCZOS), (i * fw, 0))
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    strip.save(a.out, quality=86, method=6)

    n = len(imgs)
    cfg = {"src": a.out, "frames": n, "idle": idle, "blink": list(range(len(chosen), n)),
           "frameWidth": fw, "frameHeight": fh}
    print(f"Saved {a.out}: {n} frames, {strip.size[0]}x{fh}px, {os.path.getsize(a.out) // 1024} KB")
    print("Paste into data.js:\n  character: " + json.dumps(cfg).replace('"src"', "src").replace('"frames"', "frames")
          .replace('"idle"', "idle").replace('"blink"', "blink").replace('"frameWidth"', "frameWidth")
          .replace('"frameHeight"', "frameHeight") + ",")

if __name__ == "__main__":
    main()
