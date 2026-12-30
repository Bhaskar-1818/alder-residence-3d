"""Download Poly Haven glTF models (CC0) into public/assets/models/<id>/ (1k textures)."""
import json, os, sys, requests

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "assets", "models")
S = requests.Session(); S.headers["User-Agent"] = "alder-residence-3d/1.0"

def fetch(url, path, timeout=120):
    for i in range(3):
        try:
            r = S.get(url, timeout=timeout)
            r.raise_for_status()
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "wb") as f: f.write(r.content)
            return len(r.content)
        except Exception as e:
            err = e
    print("  FAIL", url[:120], err); return 0

def get_model(mid, max_bytes=40_000_000):
    try:
        files = S.get(f"https://api.polyhaven.com/files/{mid}", timeout=60).json()
    except Exception as e:
        print("meta fail", mid, e); return 0
    g = files.get("gltf", {})
    res = "1k" if "1k" in g else (next(iter(g.keys())) if g else None)
    if not res: print("no gltf", mid, list(files.keys())); return 0
    entry = g[res].get("gltf", {})
    url = entry.get("url")
    if not url: print("no url", mid); return 0
    base = os.path.join(ROOT, mid)
    total = fetch(url, os.path.join(base, url.split("/")[-1]))
    inc = entry.get("include", {})
    for rel, meta in inc.items():
        u = meta.get("url") if isinstance(meta, dict) else None
        if not u: continue
        total += fetch(u, os.path.join(base, rel.replace("/", os.sep)))
    # thumbnail
    try:
        r = S.get(f"https://cdn.polyhaven.com/asset_img/thumbs/{mid}.png?width=320", timeout=60)
        os.makedirs(os.path.join(ROOT, "thumbs"), exist_ok=True)
        open(os.path.join(ROOT, "thumbs", mid + ".png"), "wb").write(r.content)
    except Exception: pass
    print(f"{mid}: {res} {total/1e6:.1f} MB ({len(inc)} includes)")
    return total

if __name__ == "__main__":
    ids = sys.argv[1:]
    for mid in ids: get_model(mid)
