"""Load the app once in headless Chrome, then run a JSON plan of steps.
usage: python tools/multishot.py plan.json [width height]
plan: {"url": "...", "w":1280,"h":800,"steps":[{"name":"hero","js":"...","wait":2500,"canvas":true}, ...]}
Saves <name>.png and <name>_canvas.png in the out directory of each step (default temp opencode).
"""
import asyncio, sys, json, time, base64, os
from playwright.async_api import async_playwright

DEFAULT_OUT = r"C:\Users\dwada\AppData\Local\Temp\opencode"

async def main():
    plan = json.load(open(sys.argv[1], encoding="utf-8"))
    url = plan.get("url", "http://localhost:5173/")
    w = int(sys.argv[2]) if len(sys.argv) > 2 else plan.get("w", 1280)
    h = int(sys.argv[3]) if len(sys.argv) > 3 else plan.get("h", 800)
    outdir = plan.get("out", DEFAULT_OUT)
    os.makedirs(outdir, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, channel="chrome", args=[
            "--force_high_performance_gpu", "--enable-gpu", "--ignore-gpu-blocklist",
            "--use-angle=d3d11", "--disable-gpu-sandbox", "--hide-scrollbars",
        ])
        pg = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg.on("console", lambda m: print("[console]", m.type, m.text[:300], flush=True) if m.type == "error" else None)
        pg.on("pageerror", lambda e: print("[pageerror]", str(e)[:500], flush=True))
        pg.on("crash", lambda: print("[CRASH]", flush=True))
        await pg.goto(url, wait_until="load")
        t0 = time.time(); ready = False
        while time.time() - t0 < plan.get("boot_wait", 100):
            try:
                ready = await pg.evaluate("!!(window.__app && window.__app.ready)")
            except Exception:
                ready = False
            if ready: break
            await asyncio.sleep(0.3)
        print("ready:", ready, "after", round(time.time() - t0, 1), "s", flush=True)
        await asyncio.sleep(1.5)
        for st in plan["steps"]:
            name = st["name"]
            js = st.get("js", "")
            if js:
                try:
                    code = ("(() => {" + js + "})()") if "return " in js else js
                    r = await pg.evaluate(code)
                    print(f"[{name}] js ->", json.dumps(r)[:300] if r is not None else "ok", flush=True)
                except Exception as e:
                    print(f"[{name}] js error", str(e)[:400], flush=True)
            await asyncio.sleep(st.get("wait", 2000) / 1000)
            if st.get("eval", ""):
                try:
                    r = await pg.evaluate(st["eval"])
                    print(f"[{name}] eval ->", json.dumps(r)[:600] if r is not None else "ok", flush=True)
                except Exception as e:
                    print(f"[{name}] eval error", str(e)[:300], flush=True)
            out = os.path.join(outdir, name + ".png")
            if st.get("canvas", True):
                try:
                    data = await pg.evaluate("(() => { try { return document.getElementById('gl').toDataURL('image/png'); } catch(e) { return 'ERR ' + e; } })()")
                    if data and data.startswith("data:image"):
                        open(out.replace(".png", "_canvas.png"), "wb").write(base64.b64decode(data.split(",")[1]))
                except Exception as e:
                    print(f"[{name}] canvas err", str(e)[:200], flush=True)
            if st.get("page", True):
                try:
                    await pg.screenshot(path=out, timeout=60000)
                    print(f"[{name}] saved {out}", flush=True)
                except Exception as e:
                    print(f"[{name}] shot err", str(e)[:200], flush=True)
        await b.close()

asyncio.run(main())
