"""Export the editable site as a single offline HTML file. No packages required."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8-sig")


def build():
    html = read("index.html")
    html = re.sub(
        r'<link rel="stylesheet" href="([\w./-]+)">',
        lambda m: "<style>\n" + read(m[1]) + "\n</style>",
        html,
    )
    html = re.sub(
        r'<script src="([\w./-]+)"></script>',
        lambda m: "<script>" + read(m[1]) + "</script>",
        html,
    )
    notices = "\n".join(read(name) for name in (
        "license-three.txt",
        "license-barlow.txt",
        "license-barlow-condensed.txt",
    ))
    html = html.replace("<!-- Third-party notices: license-*.txt -->",
                        "<!--\n" + notices.replace("--", "- -") + "\n-->")
    output = ROOT / "dist" / "Favela Rush.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(html, encoding="utf-8")
    print(output)


if __name__ == "__main__":
    build()

