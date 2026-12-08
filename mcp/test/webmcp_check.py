"""WebMCP check in real Chromium (WebMCP flag on): the built site registers its tools, and the
AI SDK MCP client (Experimental_WebMCPTransport) lists and calls them. Also checks that a browser
WITHOUT WebMCP never downloads /js/webmcp.js.
Usage: python3 mcp/test/webmcp_check.py   (after `sh scripts/build.sh`; needs `pip install playwright`)"""
import functools, http.server, json, pathlib, subprocess, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
DIST = ROOT / "dist"
client_js = subprocess.run(["npx", "esbuild", str(ROOT / "mcp/test/webmcp-client.entry.mjs"), "--bundle", "--format=iife", "--platform=browser"],
                           cwd=ROOT / "mcp", capture_output=True, text=True, check=True).stdout
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(DIST)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://localhost:{srv.server_address[1]}"
fails = 0
def check(ok, what, extra=""):
    global fails
    fails += 0 if ok else 1
    print(("PASS" if ok else "FAIL"), what, extra)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--enable-features=WebMCP"])
    for page_path in ["/index.html", "/standard.html", "/agents.html"]:
        pg = b.new_page()
        pg.goto(base + page_path)
        pg.wait_for_function("() => document.modelContext && document.modelContext.getTools().then(t => t.length >= 3)", timeout=10000)
        pg.add_script_tag(content=client_js)
        r = pg.evaluate("() => window.runWebMCPCheck()")
        names = sorted(t["name"] for t in r["tools"])
        check(names == ["deepsec_finding_packet", "deepsec_opsec_rules", "deepsec_scan_gate"], f"{page_path} tools/list via AI SDK WebMCPTransport", json.dumps(r["tools"]))
        check(r["gate"] and r["gate"]["recommendation"] == "enrich INFO.md first", f"{page_path} scan_gate call", (r["gate"] or {}).get("recommendation", ""))
        check(bool(r["bad"]["isError"] or r["bad"]["threw"]), f"{page_path} bad input rejected", json.dumps(r["bad"])[:120])
        check(r["rules"] == 5, f"{page_path} opsec_rules")
        pg.close()
    b.close()
    b = p.chromium.launch()
    pg = b.new_page(); reqs = []
    pg.on("request", lambda rq: reqs.append(rq.url))
    pg.goto(base + "/"); pg.wait_for_load_state("networkidle")
    check(not any(u.endswith("/js/webmcp.js") for u in reqs) and any(u.endswith("/js/webmcp-loader.js") for u in reqs), "no WebMCP: loader only, tools bundle not fetched")
    b.close()
srv.shutdown()
print(f"{fails} FAILED" if fails else "all passed")
sys.exit(1 if fails else 0)
