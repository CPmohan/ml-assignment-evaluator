"""Prepare evidence-only reports for every PDF in data/assignments."""

from __future__ import annotations

import csv
import json
import argparse
from pathlib import Path

import pymupdf

from organize_sections import organize_file


ROOT = Path(__file__).resolve().parent
PDF_DIR = ROOT / "data" / "assignments"
OUT_DIR = ROOT / "outputs" / "dataset"
HUMAN_CSV = ROOT / "data" / "human_marks.csv"


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract text and prepare evidence reports for assignment PDFs.")
    parser.add_argument(
        "pdfs", nargs="*", type=Path,
        help="Optional PDF paths; omit to process every PDF in data/assignments.",
    )
    parser.add_argument(
        "--output-dir", type=Path, default=OUT_DIR,
        help="Directory for extracted/evidence JSON and the inventory CSV.",
    )
    args = parser.parse_args()
    out_dir = args.output_dir.expanduser()
    if not out_dir.is_absolute():
        out_dir = ROOT / out_dir
    out_dir.mkdir(parents=True, exist_ok=True)
    pdfs = [
        (path if path.is_absolute() else ROOT / path).expanduser().resolve()
        for path in args.pdfs
    ] if args.pdfs else sorted(PDF_DIR.glob("*.pdf"))
    invalid = [path for path in pdfs if not path.is_file() or path.suffix.lower() != ".pdf"]
    if invalid:
        raise SystemExit("Missing or non-PDF input(s): " + ", ".join(str(path) for path in invalid))
    if not pdfs:
        raise SystemExit(f"No PDF submissions found in {PDF_DIR}")

    summary = []
    for pdf in pdfs:
        try:
            with pymupdf.open(pdf) as document:
                pages = [{"page": i, "text": page.get_text("text").strip(),
                          "image_count": len(page.get_images(full=True))}
                         for i, page in enumerate(document, start=1)]
            extracted = {"filename": pdf.name, "page_count": len(pages), "pages": pages,
                         "text": "\n\n".join(page["text"] for page in pages)}
            low_text = [p["page"] for p in pages if len(p["text"]) < 40]
            image_pages = [p["page"] for p in pages if p["image_count"]]
            raw_path = out_dir / f"{pdf.stem}.extracted.json"
            raw_path.write_text(json.dumps(extracted, ensure_ascii=False, indent=2), encoding="utf-8")
            evidence_path = out_dir / f"{pdf.stem}.evidence.json"
            evidence_path.write_text(json.dumps(organize_file(raw_path), ensure_ascii=False, indent=2), encoding="utf-8")
            summary.append({"filename": pdf.name, "pages": len(pages),
                            "extracted_characters": len(extracted["text"]),
                            "low_text_pages": ";".join(map(str, low_text)),
                            "image_pages": ";".join(map(str, image_pages)),
                            "status": "Evidence prepared; no score assigned"})
            print(f"Prepared evidence: {pdf.name} ({len(pages)} pages)")
        except Exception as error:
            summary.append({"filename": pdf.name, "pages": "", "extracted_characters": "",
                            "low_text_pages": "", "image_pages": "", "status": f"Failed: {error}"})
            print(f"Failed: {pdf.name}: {error}")

    summary_csv = out_dir / "submission_inventory.csv"
    with summary_csv.open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=["filename", "pages", "extracted_characters", "low_text_pages", "image_pages", "status"])
        writer.writeheader()
        writer.writerows(summary)
    (out_dir / "dataset_summary.json").write_text(json.dumps({
        "submission_count": len(pdfs),
        "evidence_prepared": sum(row["status"].startswith("Evidence prepared") for row in summary),
        "ai_scores_generated": 0,
        "human_scores_available": 0,
        "human_marks_csv": str(HUMAN_CSV.relative_to(ROOT)),
        "note": "An input PDF count is not an evaluation count. Scores require AI runs and human verification.",
    }, indent=2), encoding="utf-8")
    print(f"\nSubmissions found: {len(pdfs)}")
    print(f"Evidence prepared: {sum(row['status'].startswith('Evidence prepared') for row in summary)}")
    print("Scores assigned: 0 (evidence preparation is not grading)")
    print(f"Inventory: {summary_csv}")


if __name__ == "__main__":
    main()
