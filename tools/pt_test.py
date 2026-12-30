import asyncio, sys, time, json
from playwright.async_api import async_playwright

async def main():
    url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173/pt.html"
    out = sys.argv[2] if len(sys.argv) > 2 else r"C:\Users\dwada\AppData\Local\Temp\opencode\pt_test.png"
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 960
    h = int(sys.argv[4]) if len(sys.argv) > 4 else 540
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, channel="chrome", args=[
            "--force_high_performance_gpu", "--enable-gpu", "--ignore-gpu-blocklist",
            "--use-angle=d3d11", "--disable-gpu-sandbox",
        ])
        pg = await b.new_page(viewport={"width": w, "height": h})
        pg.on("console", lambda m: print("[console]", m.type, m.text[:300], flush=True))
        pg.on("pageerror", lambda e: print("[pageerror]", str(e)[:500], flush=True))
        await pg.goto(url)
        t0 = time.time()
        last_samples = -1
        while time.time() - t0 < 1500:
            try:
                st = await pg.evaluate("window.__ptState || null")
            except Exception as e:
                st = None
            if st:
                if st.get("bvhMs") is not None and last_samples < 0:
                    print("BVH built in", st.get("bvhMs"), "ms", flush=True)
                if st.get("samples", 0) != last_samples:
                    last_samples = st.get("samples", 0)
                    print("samples", last_samples, "ms", st.get("ms"), "last", (st.get("times") or [])[-1:], flush=True)
                if st.get("done"):
                    print("DONE", json.dumps(st), flush=True)
                    break
            await asyncio.sleep(0.4)
        else:
            print("TIMEOUT", st, flush=True)
        await pg.screenshot(path=out)
        print("saved", out, flush=True)
        await b.close()

asyncio.run(main())
