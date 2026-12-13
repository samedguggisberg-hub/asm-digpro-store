"""Compiles asm_storefront/app.ts -> asm_storefront/app.js using Node 26 native type-stripping."""
import os
import subprocess
import sys
import time

STORE_DIR = os.path.dirname(os.path.abspath(__file__))
TS_PATH = os.path.join(STORE_DIR, "app.ts")
JS_PATH = os.path.join(STORE_DIR, "app.js")


def compile_ts() -> None:
    node_script = (
        "const fs = require('node:fs');"
        "const { stripTypeScriptTypes } = require('node:module');"
        f"const tsSrc = fs.readFileSync(String.raw`{TS_PATH}`, 'utf8');"
        "const jsOut = stripTypeScriptTypes(tsSrc, { mode: 'strip' }).replace(/^export\s+\{[^}]+\};?\s*$/m, '');"
        f"fs.writeFileSync(String.raw`{JS_PATH}`, jsOut, 'utf8');"
    )
    subprocess.run(["node", "-e", node_script], check=True)
    subprocess.run(["node", "--check", JS_PATH], check=True)
    print(f"[COMPILED] {os.path.basename(TS_PATH)} -> {os.path.basename(JS_PATH)} (syntax verified)")


if __name__ == "__main__":
    compile_ts()
    if "--watch" in sys.argv:
        print("[WATCHING] Auto-compiling app.ts on save (Press Ctrl+C to stop)...")
        last_mtime = os.path.getmtime(TS_PATH)
        while True:
            time.sleep(1.0)
            cur_mtime = os.path.getmtime(TS_PATH)
            if cur_mtime != last_mtime:
                last_mtime = cur_mtime
                try:
                    compile_ts()
                except Exception as exc:
                    print(f"[BUILD ERROR] {exc}")
