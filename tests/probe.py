"""Exercise the packaging probe in isolated synthetic working directories."""
import hashlib
from pathlib import Path
import subprocess
import sys
import tempfile
import time


def manifest(root):
    return {p.relative_to(root): None if p.is_dir() else hashlib.sha256(p.read_bytes()).digest()
            for p in root.rglob("*")}


def check(exe, case, expected):
    with tempfile.TemporaryDirectory(prefix="declutter probe ") as directory:
        root = Path(directory)
        fixture = root / "fixture"
        sample = fixture / "sample.txt"
        if case == "file as root":
            fixture.write_bytes(b"abc")
        elif case != "missing":
            fixture.mkdir()
            (fixture / "other.txt").write_bytes(b"abc")
            if case == "directory":
                sample.mkdir()
            elif case == "nested":
                (fixture / "child").mkdir()
                (fixture / "child" / sample.name).write_bytes(b"abc")
            else:
                sample.write_bytes(b"abc" if case == "valid" else b"abcd")

        before = manifest(root)
        start = time.perf_counter()
        result = subprocess.run([exe, "--self-test"], cwd=root, timeout=15)
        elapsed = (time.perf_counter() - start) * 1000
        if manifest(root) != before:
            raise RuntimeError(f"{case}: fixture names or contents changed")
        if result.returncode != expected:
            raise RuntimeError(f"{case}: expected {expected}, got {result.returncode}")
        print(f"{case} passed ({elapsed:.2f} ms including startup)", flush=True)


if __name__ == "__main__":
    binary = Path(sys.argv[1]).resolve(strict=True)
    for name, code in [("valid", 0), ("missing", 1), ("wrong size", 2),
                       ("directory", 2), ("nested", 2), ("file as root", 4)]:
        check(binary, name, code)
