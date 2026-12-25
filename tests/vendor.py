"""CI only. Extract specific verified members into the disposable build directory."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

archives = [
    ("Everything-1.4.1.1032.x64.zip", "698df475ec44e638f66f1b6a32d28fea613cec78d3b6310e6abe53431eeb940c",
     ["everything.exe"]),
    ("Everything-SDK.zip", "f5716d9513cce6b462b5170a0a2e7e081e191d9bcac6774f5decc061497df443",
     ["include/Everything.h", "lib/Everything64.lib", "dll/Everything64.dll"])
]


def extract(data, digest, names, dest):
    if sha256(data).hexdigest() != digest:
        raise ValueError("Archive changed. Review the vendor update before changing the pin.")
    with ZipFile(BytesIO(data)) as archive:
        for name in names:
            (dest / Path(name).name).write_bytes(archive.read(name))


if __name__ == "__main__":
    for archive, digest, names in archives:
        with urlopen("https://www.voidtools.com/" + archive, timeout=45) as response:
            extract(response.read(4_000_000), digest, names, Path.cwd())
    version = "1.0.2903.40"
    url = f"https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{version}/microsoft.web.webview2.{version}.nupkg"
    with urlopen(url, timeout=45) as response:
        dest = Path("websdk")
        dest.mkdir(exist_ok=True)
        extract(response.read(12_000_000), "ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74",
                ["build/native/include/WebView2.h", "build/native/x64/WebView2LoaderStatic.lib",
                 "LICENSE.txt", "NOTICE.txt"], dest)
