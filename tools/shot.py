import asyncio, sys, time, json
from playwright.async_api import async_playwright

# usage: shot.py <url> <out.png> <w> <h> [wait_ms] [js_to_eval_after_ready] [extra_wait_ms]
async def main():
    url = sys.argv[1]; out = sys.argv[2]; w = int(sys.argv[3]); h = int(sys.argv[4])
    wait = int(sys.argv[5]) if len(sys.argv) > 5 else 6000
    js = sys.argv[6] if len(sys.argv) > 6 else ""
    extra = int(sys.argv[7]) if len(sys.argv) > 7 else 1500
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, channel="chrome", args=[
            "--force_high_performance_gpu", "--enable-gpu", "--ignore-gpu-blocklist",
            "--use-angle=d3d11", "--disable-gpu-sandbox", "--hide-scrollbars",
        ])
        pg = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg.on("console", lambda m: print("[console]", m.type, m.text[:400], flush=True) if m.type in ("error", "warning") else None)
        pg.on("pageerror", lambda e: print("[pageerror]", str(e)[:600], flush=True))
        pg.on("crash", lambda: print("[CRASH] page crashed", flush=True))
        pg.on("console", lambda m: print("[log]", m.text[:500], flush=True) if m.type == "log" else None)
        pg.on("requestfailed", lambda r: print("[reqfail]", r.url[:200], flush=True))
        await pg.goto(url, wait_until="load")
        t0 = time.time(); ready = False
        while time.time() - t0 < wait:
            try:
                ready = await pg.evaluate("!!(window.__app && window.__app.ready)")
            except Exception:
                ready = False
            if ready: break
            await asyncio.sleep(0.3)
        print("ready:", ready, "after", round(time.time() - t0, 1), "s", flush=True)
        await asyncio.sleep(1.2)
        if js:
            try:
                r = await pg.evaluate(js)
                print("js:", json.dumps(r)[:300] if r is not None else "ok", flush=True)
            except Exception as e:
                print("[js error]", str(e)[:500], flush=True)
            await asyncio.sleep(extra / 1000)
        try:
            data = await pg.evaluate("(() => { try { window.__actions && window.__actions.render(); return document.getElementById('gl').toDataURL('image/png'); } catch(e) { return 'ERR ' + e; } })()")
            if data and data.startswith('data:image'):
                import base64
                open(out.replace('.png', '_canvas.png'), 'wb').write(base64.b64decode(data.split(',')[1]))
                print("saved canvas", out.replace('.png', '_canvas.png'), flush=True)
            else:
                print("canvas data:", str(data)[:200], flush=True)
        except Exception as e:
            print("canvas err", str(e)[:200], flush=True)
        try:
            await pg.screenshot(path=out, timeout=60000)
            print("saved", out, flush=True)
        except Exception as e:
            print("screenshot err", str(e)[:200], flush=True)
        await b.close()

asyncio.run(main())
