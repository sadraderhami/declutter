"""Windows CI. Exercise the product analysis path without indexing any real drive."""
import os
from pathlib import Path
import subprocess
import tempfile

from probe import manifest


def benchmark(directory):
    root = directory / "fixture"
    for i in range(12000):
        folder = root / f"folder-{i // 100}"
        if i % 100 == 0:
            folder.mkdir(parents=True)
        (folder / f"file-{i}.bin").write_bytes(max(1, i).to_bytes(8, "little"))
    (root / "ignored.secret").write_bytes(b"excluded")
    before = manifest(root)
    run = subprocess.run([Path.cwd() / "scale.exe"], cwd=directory, text=True,
                         stdout=subprocess.PIPE, timeout=120)
    if run.returncode:
        raise RuntimeError(f"Scale check {run.returncode} failed. Counters {run.stdout}")
    assert before == manifest(root)
    assert len(run.stdout.splitlines()) == 3
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
        for line in run.stdout.splitlines():
            label, *numbers = line.split()
            files, ms, peak, read, hits, errors = map(int, numbers)
            report = (f"{label} Windows traversal, {files} files, {ms} ms, "
                      f"{files*1000/max(ms,1):.0f} files/s, {peak} B process peak, "
                      f"{read} B payload read, {hits} reused, {errors} errors")
            print("::notice::" + report)
            print("- " + report, file=summary)
            assert 0 < peak < 256 * 1024**2 and ms < 60000, report


if __name__ == "__main__":
    if os.name != "nt" or os.environ.get("GITHUB_ACTIONS") != "true":
        raise SystemExit("Requires a disposable hosted Windows runner")
    with tempfile.TemporaryDirectory(prefix="scan scale ") as work:
        benchmark(Path(work))
