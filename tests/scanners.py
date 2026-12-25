"""Windows CI only. Run isolated synthetic scanner comparisons."""
import os
import subprocess
import tempfile
import time
from pathlib import Path
from probe import manifest

BUILD = Path.cwd()


def populate(root):
    expected = {}
    for i in range(1000):
        path = Path(f"batch {i % 10}", f"sample{i}.txt")
        expected[path] = (i % 31, 0)
    expected.update({Path("ready.txt"): (0, 0), Path("Keep", "a.txt"): (3, 1),
                     Path("سند.key"): (8, 1), Path("Private2", "ok"): (12, 0)})
    for path, (size, _) in expected.items():
        (root / path).parent.mkdir(parents=True, exist_ok=True)
        (root / path).write_bytes(b"x" * size)
    for folder in ("Windows", "Private", "OneDrive", "DeclutterData", "Program Files"):
        (root / folder).mkdir()
        (root / folder / "ignore").touch()
    (root / "ignore.secret").touch()
    (root / "original").touch()
    os.link(root / "original", root / "alias")
    return {str(k): v for k, v in expected.items()}


def run(work, binary, pid, expected, label):
    process = subprocess.run([BUILD / binary, "--fixture"], cwd=work, timeout=20,
                             env=dict(os.environ, DECLUTTER_TEST_PID=str(pid)),
                             stdout=subprocess.PIPE)
    lines = process.stdout.decode("utf-8").splitlines()
    if not lines:
        raise RuntimeError(f"{label} exited {process.returncode} without a report")
    engine, count, skipped, errors, code, ms, peak = lines[0].split()
    if process.returncode or int(errors):
        raise RuntimeError(f"{label} reported {errors} errors, first Windows code {code}")
    actual = {}
    for line in lines[1:]:
        size, locked, name = line.split("\t", 2)
        actual[name] = (int(size), int(locked))
    if int(count) != len(expected) or actual != expected:
        raise RuntimeError(f"{label} mismatch: {count} rows vs {len(expected)} expected")
    stats = (f"{label}: {engine}, {count} eligible/locked files, {skipped} exclusions, "
             f"{ms} ms, {int(count)*1000/max(float(ms),0.001):.0f} files/s, "
             f"{peak} bytes peak scanner working set, {(BUILD/binary).stat().st_size} bytes executable")
    return engine, stats


def boundaries(directory, expected):
    # These paths are created only inside the runner's fresh TemporaryDirectory.
    root = directory / "fixture"
    outside = directory / "outside"
    outside.mkdir()
    (outside / "outside.txt").touch()
    junction = root / "junction"
    subprocess.run(["cmd", "/d", "/c", "mklink", "/J", junction, outside],
                   check=True, stdout=subprocess.DEVNULL)
    engine, _ = run(directory, "native.exe", 0, expected, "Junction")
    assert engine == "windows"
    denied = root / "unreadable"
    denied.mkdir()
    (denied / "hidden.txt").touch()
    account = subprocess.check_output(["whoami"], text=True).strip()

    def acl(*args):
        subprocess.run(["icacls", denied, *args], check=True, stdout=subprocess.DEVNULL)

    # Deny only directory listing. Keep ownership and permission editing intact.
    acl("/deny", account + ":(RD)")
    try:
        result = subprocess.run([BUILD / "native.exe", "--fixture"], cwd=directory,
                                timeout=20, stdout=subprocess.PIPE)
        header = result.stdout.splitlines()[0].split()
        if result.returncode != 1 or header[3:5] != [b"1", b"5"] or int(header[1]) != len(expected):
            raise RuntimeError("Missing partial coverage or unexpected access-denied result")
    finally:
        acl("/remove:d", account)
    print("::notice::Native junction skipped and access denied reported as partial coverage")


def compare(directory):
    root = directory / "fixture"
    expected = populate(root)
    before = manifest(root)
    reports = []
    for binary, pid, label in [("native.exe", 0, "No SDK"), ("indexed.exe", os.getpid(), "No IPC")]:
        engine, report = run(directory, binary, pid, expected, label)
        assert engine == "windows"
        reports.append(report)
    subprocess.run([BUILD / "engine.exe"], cwd=directory, timeout=25, check=True)
    settings = ["[Everything]", "app_data=0", "run_as_admin=0", "allow_everything_service=0",
                "show_in_taskbar=0", "check_for_updates_on_startup=0", "folder_monitor_changes=0",
                "folder_background_index=0", "folders=" + str(root)]
    for kind in ("fixed", "removable", "fixed_refs", "removable_refs", "fixed_fat", "removable_fat", "remote"):
        settings.append(f"auto_include_{kind}_volumes=0")
    (BUILD / "Everything.ini").write_text("\n".join(settings)+"\n", encoding="utf-8")
    server = subprocess.Popen([BUILD / "everything.exe", "-startup"], cwd=BUILD)
    try:
        for _ in range(30):
            if server.poll() is not None:
                raise RuntimeError("Private Everything process exited")
            engine, report = run(directory, "indexed.exe", server.pid, expected, "IPC")
            if engine == "everything":
                reports.append(report)
                break
            time.sleep(0.5)
        else:
            raise RuntimeError("Everything IPC not verified. Fallback cannot satisfy this test.")
        subprocess.run([BUILD / "engine.exe","indexed"], cwd=directory, timeout=25, check=True)
        print("::notice::Product engine passed Everything and Windows fallback checks")
        engine, report = run(directory, "indexed.exe", 1, expected, "Wrong owner")
        assert engine == "windows"
        reports.append(report)
    finally:
        if server.poll() is None:
            server.terminate()
        server.wait(timeout=10)
    if before != manifest(root):
        raise RuntimeError("Fixture changed")
    boundaries(directory, expected)
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
        for line in reports:
            print("- " + line, file=summary)
            print("::notice::" + line)


if __name__ == "__main__":
    if os.environ.get("GITHUB_ACTIONS") != "true" or os.name != "nt":
        raise SystemExit("Requires a disposable hosted Windows runner")
    with tempfile.TemporaryDirectory(prefix="scan cases ") as work:
        compare(Path(work))
