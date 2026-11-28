#!/usr/bin/env python3
"""Run AlgoViz locally.

    python3 run.py            install dependencies if needed, start the dev server, open the browser
    python3 run.py preview    production build, served the way GitHub Pages will serve it
    python3 run.py build      production build into dist/
    python3 run.py test       lint + unit tests (the same checks GitHub runs before deploying)

Add --no-open to keep the browser closed. Stop the server with Ctrl+C.
Needs Node.js 18+ (https://nodejs.org); uses only Python's standard library.
"""
import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MIN_NODE = 18


def die(message):
    sys.exit(f"run.py: {message}")


def check_node():
    node, npm = shutil.which("node"), shutil.which("npm")  # npm.cmd on Windows
    if not node or not npm:
        die(f"Node.js not found. Install Node.js {MIN_NODE}+ from https://nodejs.org and try again.")
    version = subprocess.run([node, "--version"], capture_output=True, text=True).stdout.strip()
    try:
        major = int(version.lstrip("v").split(".")[0])
    except ValueError:
        die(f"could not read the Node.js version ({version!r}).")
    if major < MIN_NODE:
        die(f"Node.js {MIN_NODE}+ is needed, found {version}. Update it from https://nodejs.org")
    return npm


def run(npm, *args):
    """Run an npm command in the project folder; exit if it fails."""
    proc = subprocess.Popen([npm, *args], cwd=ROOT)
    try:
        code = proc.wait()
    except KeyboardInterrupt:  # Ctrl+C reaches npm too: give the server a moment to shut down
        try:
            proc.wait(timeout=5)
        except (KeyboardInterrupt, subprocess.TimeoutExpired):
            proc.terminate()  # npm passes SIGTERM on to the server
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
        print("\nStopped.", flush=True)
        sys.exit(0)
    if code:
        sys.exit(code)


def ensure_dependencies(npm):
    """npm install when node_modules is missing or older than package.json / package-lock.json."""
    marker = ROOT / "node_modules" / ".package-lock.json"  # npm writes it on every install
    sources = [ROOT / "package.json", ROOT / "package-lock.json"]
    newest = max(p.stat().st_mtime for p in sources if p.exists())
    if marker.exists() and marker.stat().st_mtime >= newest:
        return
    print("Installing dependencies (npm install)...")
    run(npm, "install")
    os.utime(marker)  # npm may rewrite package-lock.json after the marker


def main():
    parser = argparse.ArgumentParser(description="Run AlgoViz locally.")
    parser.add_argument("command", nargs="?", default="dev", choices=["dev", "preview", "build", "test"],
                        help="dev (default): live-reloading dev server; preview: production build + server; "
                             "build: production build into dist/; test: lint + unit tests")
    parser.add_argument("--no-open", action="store_true", help="don't open the browser")
    args = parser.parse_args()

    npm = check_node()
    ensure_dependencies(npm)
    open_flag = [] if args.no_open else ["--open"]

    if args.command == "dev":
        run(npm, "run", "dev", "--", *open_flag)
    elif args.command == "preview":
        run(npm, "run", "build")
        run(npm, "run", "preview", "--", *open_flag)
    elif args.command == "build":
        run(npm, "run", "build")
        print(f"\nBuilt into {ROOT / 'dist'}. Serve it with: python3 run.py preview")
    elif args.command == "test":
        run(npm, "run", "lint")
        run(npm, "test")


if __name__ == "__main__":
    main()
