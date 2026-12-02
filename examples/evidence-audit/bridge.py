"""Run the portfolio verifier with resources supplied by the browser."""
import json

from verify import parse_evidence, portfolio_rows, verify

_rows = []
_resources = {}


class AwaitingResource(Exception):
    pass


class ResourceUnavailable(Exception):
    pass


def begin(readme, resume):
    global _rows, _resources
    _rows = []
    _resources = {}
    try:
        rows = portfolio_rows(readme.replace("\r\n", "\n"), resume.replace("\r\n", "\n"))
        if len(rows) > 40:
            raise ValueError("作品目前最多支援 40 筆。")
        for row in rows:
            parse_evidence(row)
        _rows = rows
    except ValueError as error:
        return json.dumps({"error": str(error)}, ensure_ascii=False)
    return "{}"


def receive(resources):
    _resources.update(json.loads(resources))


def step():
    needed = set()
    projects = []

    def lookup(path):
        if path not in _resources:
            raise AwaitingResource(path)
        result = _resources[path]
        if "error" in result:
            raise ResourceUnavailable(result["error"])
        return result["value"]

    for row in _rows:
        try:
            projects.append(verify(row, lookup))
        except AwaitingResource as request:
            needed.add(str(request))
        except (ResourceUnavailable, RuntimeError, TypeError, KeyError) as error:
            repo, run, files = parse_evidence(row)
            projects.append({"repository": repo, "ci": {"id": run, "sha": None, "status": None, "conclusion": None},
                             "files": files, "issues": ["source_unavailable"], "detail": str(error)})
    if needed:
        return json.dumps({"needed": sorted(needed)})
    return json.dumps({"report": {"format": "peca12968.portfolio-evidence.v1",
                                 "ok": all(not row["issues"] for row in projects),
                                 "projects": projects}}, ensure_ascii=False)