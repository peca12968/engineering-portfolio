"""Capture read-only GitHub metadata for a specific engineering-portfolio revision."""
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from verify import api, report


def compact(path, value):
    if "/actions/runs/" in path:
        return {
            **{field: value[field] for field in ("head_sha", "status", "conclusion")},
            **{key: {"full_name": value[key]["full_name"]} for key in ("repository", "head_repository")},
        }
    return {
        "sha": value["sha"], "truncated": value["truncated"],
        "tree": [{key: entry[key] for key in ("path", "type", "sha")} for entry in value["tree"]],
    }


def main(output, revision):
    if revision == "working":
        sources = {file: (ROOT / file).read_text(encoding="utf8") for file in ("README.md", "resume-projects.md")}
    else:
        if not re.fullmatch(r"[a-f0-9]{40}", revision):
            raise ValueError("Use a complete Git commit SHA")
        sources = {file: subprocess.check_output(["git", "show", f"{revision}:{file}"], cwd=ROOT).decode("utf8")
                   for file in ("README.md", "resume-projects.md")}
        for file, source in [*sources.items(), ("verify.py", (ROOT / "verify.py").read_text(encoding="utf8"))]:
            tracked = subprocess.check_output(["git", "show", f"{revision}:{file}"], cwd=ROOT).decode("utf8")
            if source.replace("\r\n", "\n") != tracked.replace("\r\n", "\n"):
                raise ValueError(f"Unexpected source version for {file}")

    stored = {}

    def lookup(path):
        if path not in stored:
            stored[path] = compact(path, api(path))
        return stored[path]

    result = report(sources["README.md"], sources["resume-projects.md"], lookup)
    if not result["ok"]:
        raise ValueError("The default evidence must pass before publishing the Demo")
    snapshot = {
        "revision": revision, "capturedAt": datetime.now(timezone.utc).isoformat(),
        "readme": sources["README.md"], "resume": sources["resume-projects.md"],
        "responses": stored, "expect": result,
    }
    Path(output).write_text(json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    print(f"Captured {len(result['projects'])} projects via {len(stored)} GitHub responses")


if __name__ == "__main__":
    main(*sys.argv[1:])