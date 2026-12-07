"""Acquire cited primary papers and extract page-labelled text for local research."""
import concurrent.futures
import hashlib
import json
import urllib.request
from pathlib import Path

import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
PAPERS = {
    "P01": ("NeurIPS 2017", "https://proceedings.neurips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf"),
    "P02": ("PVLDB 2020", "https://www.vldb.org/pvldb/vol13/p3005-li.pdf"),
    "P03": ("SC 2020 author manuscript", "https://arxiv.org/pdf/1910.02054"),
    "P04": ("PVLDB 2023", "https://www.vldb.org/pvldb/vol16/p3848-huang.pdf"),
    "P05": ("SC 2021 author copy", "https://www.microsoft.com/en-us/research/wp-content/uploads/2021/07/megatron_ptd.pdf"),
    "P06": ("NeurIPS 2019", "https://proceedings.neurips.cc/paper/2019/file/093f65e080a295f8076b1c5722a46aa2-Paper.pdf"),
    "P07": ("MLSys 2023", "https://proceedings.mlsys.org/paper_files/paper/2023/file/80083951326cf5b35e5100260d64ed81-Paper-mlsys2023.pdf"),
    "P08": ("ICLR 2024", "https://proceedings.iclr.cc/paper_files/paper/2024/file/1119587863e78451f080da2a768c4935-Paper-Conference.pdf"),
    "P09": ("JMLR 2022", "https://jmlr.org/papers/volume23/21-0998/21-0998.pdf"),
}


def acquire(item):
    paper_id, (venue, url) = item
    destination = ROOT / "papers" / "source" / f"{paper_id}.pdf"
    destination.parent.mkdir(parents=True, exist_ok=True)
    if not destination.exists():
        request = urllib.request.Request(url, headers={"User-Agent": "LLM-training-course-research/1.0"})
        with urllib.request.urlopen(request, timeout=60) as response:
            payload = response.read()
        if not payload.startswith(b"%PDF"):
            raise ValueError(f"{paper_id}: response is not a PDF")
        destination.write_bytes(payload)
    with fitz.open(destination) as document:
        text = "\n".join(f"\n=== PDF PAGE {i + 1} ===\n{page.get_text(sort=False)}" for i, page in enumerate(document))
        extracted = ROOT / "papers" / "extracted" / f"{paper_id}.txt"
        extracted.parent.mkdir(parents=True, exist_ok=True)
        extracted.write_text(text, encoding="utf-8")
        pages = len(document)
    result = {"id": paper_id, "venue": venue, "url": url, "pages": pages,
              "sha256": hashlib.sha256(destination.read_bytes()).hexdigest(),
              "pdf": str(destination.relative_to(ROOT)), "extracted": str(extracted.relative_to(ROOT)),
              "retrieved_date": "2026-10-26", "status": "acquired_not_yet_reviewed"}
    print(f"{paper_id}: {pages} pages acquired", flush=True)
    return result


if __name__ == "__main__":
    results, failures = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(acquire, item): item[0] for item in PAPERS.items()}
        for future in concurrent.futures.as_completed(futures):
            try:
                results.append(future.result())
            except Exception as error:
                failures.append({"id": futures[future], "error": str(error)})
                print(f"FAILED {futures[future]}: {error}", flush=True)
    (ROOT / "papers" / "manifest.json").write_text(json.dumps({"papers": sorted(results, key=lambda r: r["id"]), "failures": failures}, indent=2), encoding="utf-8")
    if failures:
        raise SystemExit(1)
