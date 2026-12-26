import os
import json
from zipfile import ZipFile
from pathlib import Path
import subprocess
import tempfile
from probe import manifest

with tempfile.TemporaryDirectory() as work:
    root = Path(work) / "fixture"
    root.mkdir()
    (root / "a.bin").write_bytes(b"a"*70000)
    (root / "b.bin").write_bytes(b"a"*70000)
    (root / "c.bin").write_bytes(b"a"*50000+b"b"*20000)
    (root / "old.txt").write_bytes(b"old")
    os.utime(root / "old.txt", (1300000000,1300000000))
    (root / "protected.key").touch()
    (root / "empty").mkdir()
    (root / "hidden").mkdir()
    (root / "hidden" / "item.secret").touch()
    local = Path(work) / "Local"
    chrome = local / "Google/Chrome/User Data/Default"
    cache = chrome / "Cache/Cache_Data"
    cache.mkdir(parents=True)
    (cache / "item").write_bytes(b"123")
    (chrome / "History").write_bytes(b"private")
    (cache / "nested").mkdir()
    (cache / "nested/ignored").write_bytes(b"ignored")
    (local / "Temp").mkdir()
    (local / "Temp/a.tmp").write_bytes(b"temp")
    (local / "Temp/notes.txt").write_bytes(b"other")
    firefox = local / "Mozilla/Firefox/Profiles/test.default-release/cache2/entries"
    firefox.mkdir(parents=True)
    (firefox / "item").write_bytes(b"firefox")
    local_before = manifest(local)
    before = manifest(root)
    subprocess.run([Path.cwd() / "analysis.exe"], cwd=work, timeout=30, check=True)
    with ZipFile(Path(work) / "summary.zip") as z:
        assert z.testzip() is None
        assert set(z.namelist()) == {"summary.txt", "system.json", "settings.json"}
        assert json.loads(z.read("system.json"))["logicalProcessors"] == 2
        assert json.loads(z.read("settings.json"))["resources"] == 1
        for name in z.namelist():
            assert b"protected.key" not in z.read(name)
    if before != manifest(root) or local_before != manifest(local):
        raise RuntimeError("Fixture changed")
