"""Read and compare existing reports through the original offline gate."""
import json
from pathlib import Path

from regression import evaluate
from scripts import review_understanding as validator


def compare_files():
    folder = Path("/gate-input")
    try:
        with (folder / "suite").open("rb") as stream:
            suite = stream.read(validator.MAX_JSON_BYTES + 1)
        result = evaluate(
            validator.load_json(folder / "baseline"),
            validator.load_json(folder / "candidate"),
            suite,
            validator,
        )
    except (OSError, ValueError, KeyError) as error:
        return json.dumps({"error": str(error)}, ensure_ascii=False)
    return json.dumps(result, ensure_ascii=False)