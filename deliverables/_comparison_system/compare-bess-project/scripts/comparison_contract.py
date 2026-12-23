"""Offline checks for investor and owner deliverables. No project inputs are persisted."""
from __future__ import annotations

import argparse
import json
import re
from datetime import date
from pathlib import Path
from typing import Any, Literal, TypedDict
from zipfile import ZipFile
from xml.etree import ElementTree as ET

RATINGS = ("Green", "Amber", "Amber-Red", "Red")
DIFFERENCES = ("fact", "scope", "definition", "timing", "case", "evidence")
FILES = ("01_market_assumption_gap_report.md", "02_project_owner_question_list.docx")
HEADERS = ("No.", "Investment theme", "Strategic question")
SECTIONS = (
    "Title and review metadata", "Executive conclusion and overall status",
    "Project assumptions extracted", "Dashboard comparison summary", "Detailed gap matrix",
    "Route-to-market and market-structure findings", "Bankability / equity-value implications",
    "Required downside cases", "Prioritised close-out actions",
    "Other equity-investor diligence issues", "Sources and review limitations",
)
DEFERRED = re.compile(
    r"\b(?:provide|confirm|verify|substantiate|attach|upload|dashboard|data\s*room|vdr|"
    r"what evidence|which documents|evidence requested|send (?:us |the |a )*(?:copies|documents?|permits?|contracts?|calculations?))\b"
    r"|(?:请|能否|可否)?(?:提供|核实|确认|附上|上传|出示|提交)(?:相关)?(?:文件|证据|合同|许可|计算|证明|材料|资料)|内部看板", re.I
)

class Question(TypedDict):
    id: str
    theme: str
    question: str

class Gap(TypedDict):
    project: str
    project_ref: str
    dashboard: str
    dashboard_ref: str
    reason: str
    difference: Literal["fact", "scope", "definition", "timing", "case", "evidence"]
    impact: str
    rating: Literal["Green", "Amber", "Amber-Red", "Red"]
    action: str

def require_fields(row, keys):
    if not isinstance(row, dict) or any(not isinstance(row.get(k), str) or not row[k].strip() for k in keys):
        raise ValueError("Missing or invalid text field")

def validate_gap(row: Gap) -> None:
    require_fields(row, Gap.__annotations__)
    if row["difference"] not in DIFFERENCES or row["rating"] not in RATINGS:
        raise ValueError("Unknown variance type or risk status")

def validate_data(data: dict[str, Any]) -> None:
    require_fields(data, ("project_title", "document_title", "review_date", "source_materials",
                          "purpose", "discussion_note"))
    if "confidentiality" in data:
        require_fields(data, ("confidentiality",))
    if {"response_protocol", "priority", "priorities", "priority_definitions", "sections", "evidence"} & data.keys():
        raise ValueError("Unexpected response protocol")
    questions = data.get("questions")
    if not isinstance(questions, list) or not 6 <= len(questions) <= 10:
        raise ValueError("Expected 6–10 first-round questions")
    seen, texts = set(), set()
    for q in questions:
        require_fields(q, Question.__annotations__)
        if set(q) != set(Question.__annotations__):
            raise ValueError("Unexpected owner-facing field")
        number = q["id"].strip()
        text = " ".join(q["question"].casefold().split())
        if number in seen or text in texts:
            raise ValueError("Duplicate question or identifier")
        if DEFERRED.search(text) or DEFERRED.search(q["theme"]):
            raise ValueError("Internal terminology or deferred diligence request")
        seen.add(number)
        texts.add(text)
    if not re.search(r"\bmarket\b|市场", questions[0]["theme"], re.I):
        raise ValueError("Expected the market thesis first")
    if not re.search(r"\b(region\w*|area|location|zone)\b|区域|地区|区位", questions[1]["theme"], re.I):
        raise ValueError("Expected the regional thesis second")

def validate_report(report: str, data: dict[str, Any]) -> None:
    """Match the ordered report template. The first heading can be the project title."""
    def key(s):
        return re.sub(r"[\W_]+", "", s.casefold())

    expected = {key(s): i for i, s in enumerate(SECTIONS[1:], 1)}
    headings = []
    fence = None
    for n, line in enumerate(report.splitlines()):
        boundary = re.match(r"^ {0,3}(\x60{3,}|~{3,})", line)
        if boundary:
            if fence is None:
                fence = boundary[1]
            elif line.strip().startswith(fence) and set(line.strip()) == {fence[0]}:
                fence = None
        elif not fence:
            match = re.match(r"^ {0,3}#{1,6}\s+(?:\d+[.)]?\s+)?(.+)", line)
            if match:
                title = key(match[1])
                if title in expected:
                    headings.append((expected[title], n))
    if [i for i, _ in headings] != list(range(1, len(SECTIONS))):
        raise ValueError("Missing, duplicate or out-of-order gap report sections")
    lines = report.splitlines()
    metadata = "\n".join(lines[:headings[0][1]])
    if not all(data[name] in metadata for name in ("project_title", "review_date")):
        raise ValueError("Gap report title or review date mismatch")
    for (_, start), (_, end) in zip(headings, headings[1:] + [(None, len(lines))]):
        if not any(line.strip() for line in lines[start+1:end]):
            raise ValueError("Empty gap report section")

def validate_cleanup(work: Path, run_id: str) -> None:
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", run_id):
        raise ValueError("Invalid comparison run ID")
    run = work / run_id
    if work.is_symlink() or run.exists() or run.is_symlink():
        raise ValueError("Temporary comparison files remain after QA")

def validate_outputs(folder: Path, data: dict[str, Any]) -> None:
    validate_data(data)
    match = re.fullmatch(r"[a-zA-Z0-9_]+_comparison_(\d{4}-\d{2}-\d{2})", folder.name)
    if not match or folder.is_symlink() or {p.name for p in folder.iterdir()} != set(FILES):
        raise ValueError("Invalid comparison folder or unexpected files")
    date.fromisoformat(match[1])
    md, docx = (folder / name for name in FILES)
    if any(p.is_symlink() or not p.is_file() for p in (md, docx)):
        raise ValueError("Expected two regular files")
    validate_report(md.read_text(encoding="utf-8-sig"), data)
    with ZipFile(docx) as z:
        doc = ET.fromstring(z.read("word/document.xml"))
    text = "".join(doc.itertext())
    for key in ("project_title", "review_date", "document_title", "purpose", "discussion_note"):
        if data[key] not in text:
            raise ValueError("Review metadata mismatch")
    tables = doc.findall(".//{*}tbl")
    if len(tables) != 1:
        raise ValueError("Expected one discussion table")
    rows = [["".join(c.itertext()) for c in r.findall("{*}tc")] for r in tables[0].findall("{*}tr")]
    expected = [[q[k] for k in ("id", "theme", "question")] for q in data["questions"]]
    if not rows or tuple(rows[0]) != HEADERS or rows[1:] != expected:
        raise ValueError("Rendered owner questions differ from the approved input")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("questions", type=Path)
    parser.add_argument("--folder", type=Path)
    parser.add_argument("--gaps", type=Path)
    parser.add_argument("--finished-run", help="Check temporary files after QA")
    args = parser.parse_args()
    packet = json.loads(args.questions.read_text(encoding="utf-8-sig"))
    validate_data(packet)
    if args.finished_run is not None:
        validate_cleanup(Path(__file__).resolve().parents[2] / ".work", args.finished_run)
    if args.folder:
        validate_outputs(args.folder, packet)
    if args.gaps:
        gaps = json.loads(args.gaps.read_text(encoding="utf-8-sig"))
        if not isinstance(gaps, list):
            raise ValueError("Expected a JSON array of gaps")
        for gap in gaps:
            validate_gap(gap)
