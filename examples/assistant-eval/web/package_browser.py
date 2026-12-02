"""Prepare the pinned review modules and synthetic inputs for offline browser use."""
from datetime import datetime, timezone
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from make_demo import CASE_DEFS, samples, sha
from regression import evaluate, upstream


def main():
    root = Path(sys.argv[1]).resolve(strict=True)
    dest = Path(sys.argv[2])
    expected = json.loads((ROOT / "sample.json").read_text(encoding="utf-8"))
    head = subprocess.check_output(["git", "-C", str(root), "rev-parse", "HEAD"], text=True).strip()
    if head != expected["assistant_sha"]:
        raise SystemExit("Expected the public assistant revision in sample.json")
    if subprocess.check_output(
        ["git", "-C", str(root), "status", "--porcelain", "--", "assistant", "scripts"], text=True
    ).strip():
        raise SystemExit("Use a clean checkout of the public assistant reference")

    modules = {}
    for file in ("scripts/review_understanding.py", "scripts/evaluation_reports.py"):
        modules[file] = subprocess.check_output(["git", "-C", str(root), "show", "HEAD:" + file]).decode("utf-8")
    modules["regression.py"] = (ROOT / "regression.py").read_text(encoding="utf-8")
    modules["web_adapter.py"] = (Path(__file__).with_name("web_adapter.py")).read_text(encoding="utf-8")
    modules["scripts/evaluate_understanding.py"] = (
        "def save_report(*args):\n"
        "    raise RuntimeError('Generating or modifying assistant reports uses the desktop CLI')\n"
    )
    validator = upstream(root)
    runner = sha(modules["scripts/review_understanding.py"].encode("utf-8"))
    suite, baseline, variants = samples(validator, runner)
    original = [{"scenario": name, **evaluate(baseline, report, suite, validator)} for name, report in variants.items()]
    if original != expected["scenarios"] or sha(suite) != expected["suite_sha256"]:
        raise SystemExit("Synthetic inputs do not reproduce the published notebook results")

    # These are synthetic review timestamps. Use a fixed value for reproducible builds.
    stamp = datetime(2026, 1, 1, tzinfo=timezone.utc).isoformat()
    for report in [baseline, *variants.values()]:
        for row in report["results"]:
            for review in row.get("reviews", []):
                review["reviewed_at"] = stamp
    samples_json = {
        "ref": head, "suite": suite.decode("utf-8"), "baseline": baseline, "variants": variants,
        "topics": {case["id"]: case["category"] for case in CASE_DEFS},
    }
    for name, content in [("modules.json", modules), ("samples.json", samples_json)]:
        (dest / name).write_text(json.dumps(content, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()