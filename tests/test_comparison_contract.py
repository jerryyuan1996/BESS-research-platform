import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "deliverables/_comparison_system/compare-bess-project/scripts"))
from comparison_contract import validate_cleanup, validate_data, validate_gap, validate_outputs, validate_report, Gap, FILES, SECTIONS

def report(sections=SECTIONS[1:]):
    return "# Example 2026-12-19\n" + "".join(
        f"## {i}. {title}\nTest content\n" for i, title in enumerate(sections, 2))

def packet(n=6):
    themes = ["Market", "Region"] + ["Downside"] * n
    questions = [dict(id=str(i), theme=themes[i], question=f"What drives risk {i}?") for i in range(n)]
    return dict(project_title="Example", document_title="Discussion", review_date="2026-12-19",
                source_materials="Synthetic", purpose="Meeting", discussion_note="First round", questions=questions)

class Contract(TestCase):
    def test_schema(self):
        for n in (6, 10):
            validate_data(packet(n))
        for n in (0, 5, 11):
            self.assertRaises(ValueError, validate_data, packet(n))
        for edit in (dict(theme="Region"), dict(question="Please provide permits."), dict(priority="1"),
                     dict(question="请提供合同"), dict(theme="Dashboard"), dict(id=" 1 "), dict(id=3)):
            p = packet()
            p["questions"][0].update(edit)
            self.assertRaises(ValueError, validate_data, p)
        gap = dict.fromkeys(Gap.__annotations__, "sample") | dict(difference="scope", rating="Amber")
        validate_gap(gap)
        for change in (dict(difference="guess"), dict(project_ref=" "), dict(rating="ok")):
            self.assertRaises(ValueError, validate_gap, gap | change)

    def test_report(self):
        p = packet()
        validate_report(report(), p)
        for bad in (report(SECTIONS[2:]), report(SECTIONS[:0:-1]), report(SECTIONS[1:] * 2),
                    report().replace("Test content", "", 1), report().replace("2026-12-19", "2026-12-18"),
                    "~~~\n" + report() + "~~~"):
            self.assertRaises(ValueError, validate_report, bad, p)
        self.assertRaises(ValueError, validate_data, p | dict(confidentiality=False))
        self.assertRaises(ValueError, validate_data, p | dict(priorities=[]))

    def test_cleanup_is_scoped_to_one_finished_run(self):
        with TemporaryDirectory() as root:
            work = Path(root)
            (work / "active").mkdir()
            (work / "active" / "scratch.txt").touch()
            validate_cleanup(work, "finished-1")
            for run in ("", ".", "../active", "active", "folder/child"):
                self.assertRaises(ValueError, validate_cleanup, work, run)

    def test_final_pair(self):
        with TemporaryDirectory() as root:
            path = Path(root) / "sample_comparison_2026-12-19"
            path.mkdir()
            p = packet()
            (path / FILES[0]).write_text(report(), encoding="utf8")
            rows = [["No.", "Investment theme", "Strategic question"]] + [list(q.values()) for q in p["questions"]]
            table = "".join("<tr>" + "".join("<tc>"+v+"</tc>" for v in row)+"</tr>" for row in rows)
            with ZipFile(path / FILES[1], "w") as z:
                z.writestr("word/document.xml", "<doc>Example 2026-12-19 Discussion Meeting First round<tbl>"+table+"</tbl></doc>")
            validate_outputs(path, p)
            self.assertRaises(ValueError, validate_outputs, path, packet(7))
            self.assertRaises(ValueError, validate_outputs, path, p | dict(discussion_note="changed"))
            (path / "extra").touch()
            self.assertRaises(ValueError, validate_outputs, path, p)

if __name__ == "__main__":
    main()
