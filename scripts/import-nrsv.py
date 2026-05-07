#!/usr/bin/env python3
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PDF_PATH = ROOT / "New Revised Standard Version Bible.pdf"
KJV_PATH = ROOT / "src" / "data" / "bible-kjv.json"
OUT_PATH = ROOT / "src" / "data" / "bible-nrsv.json"

BOOK_MARKERS = {
    "Genesis": "GEN",
    "Exodus": "EXO",
    "Leviticus": "LEV",
    "Numbers": "NUM",
    "Deuteronomy": "DEU",
    "Joshua": "JOS",
    "Judges": "JDG",
    "Ruth": "RUT",
    "1 Samuel": "1SA",
    "2 Samuel": "2SA",
    "1 Kings": "1KI",
    "2 Kings": "2KI",
    "1 Chronicles": "1CH",
    "2 Chronicles": "2CH",
    "Ezra": "EZR",
    "Nehemiah": "NEH",
    "Esther": "EST",
    "Job": "JOB",
    "Psalm": "PSA",
    "Psalms": "PSA",
    "Proverbs": "PRO",
    "Ecclesiastes": "ECC",
    "Song of Solomon": "SNG",
    "Isaiah": "ISA",
    "Jeremiah": "JER",
    "Lamentations": "LAM",
    "Ezekiel": "EZK",
    "Daniel": "DAN",
    "Hosea": "HOS",
    "Joel": "JOL",
    "Amos": "AMO",
    "Obadiah": "OBA",
    "Jonah": "JON",
    "Micah": "MIC",
    "Nahum": "NAM",
    "Habakkuk": "HAB",
    "Zephaniah": "ZEP",
    "Haggai": "HAG",
    "Zechariah": "ZEC",
    "Malachi": "MAL",
    "Matthew": "MAT",
    "Mark": "MRK",
    "Luke": "LUK",
    "John": "JHN",
    "Acts": "ACT",
    "Romans": "ROM",
    "1 Corinthians": "1CO",
    "2 Corinthians": "2CO",
    "Galatians": "GAL",
    "Galations": "GAL",
    "Ephesians": "EPH",
    "Philippians": "PHP",
    "Colossians": "COL",
    "1 Thessalonians": "1TH",
    "2 Thessalonians": "2TH",
    "1 Timothy": "1TI",
    "2 Timothy": "2TI",
    "Titus": "TIT",
    "Philemon": "PHM",
    "Hebrews": "HEB",
    "James": "JAS",
    "1 Peter": "1PE",
    "2 Peter": "2PE",
    "1 John": "1JN",
    "2 John": "2JN",
    "3 John": "3JN",
    "Jude": "JUD",
    "Revelation": "REV",
    "Tobit": "TOB",
    "Judith": "JDT",
    "Wisdom of Solomon": "WIS",
    "Sirach": "SIR",
    "Baruch": "BAR",
    "1 Esdras": "1ES",
    "2 Esdras": "2ES",
    "Letter of Jeremiah": "LJE",
    "1 Maccabees": "1MA",
    "2 Maccabees": "2MA",
    "3 Maccabees": "3MA",
    "4 Maccabees": "4MA",
}

EXTRA_BOOKS = [
    {"id": "TOB", "name": "Tobit", "abbrev": "Tob", "aliases": ["Tobit"]},
    {"id": "JDT", "name": "Judith", "abbrev": "Jdt", "aliases": ["Judith"]},
    {"id": "AES", "name": "Additions to Esther", "abbrev": "AddEsth", "aliases": ["Add Esth"]},
    {"id": "WIS", "name": "Wisdom of Solomon", "abbrev": "Wis", "aliases": ["Wisdom"]},
    {"id": "SIR", "name": "Sirach", "abbrev": "Sir", "aliases": ["Ecclesiasticus"]},
    {"id": "BAR", "name": "Baruch", "abbrev": "Bar", "aliases": ["Baruch"]},
    {"id": "1ES", "name": "1 Esdras", "abbrev": "1Es", "aliases": ["1 Esdras"]},
    {"id": "2ES", "name": "2 Esdras", "abbrev": "2Es", "aliases": ["2 Esdras"]},
    {"id": "LJE", "name": "Letter of Jeremiah", "abbrev": "LetJer", "aliases": ["Let Jer"]},
    {
        "id": "PAZ",
        "name": "Prayer of Azariah and the Song of the Three Jews",
        "abbrev": "PrAzar",
        "aliases": ["Song of the Three Jews"],
    },
    {"id": "SUS", "name": "Susanna", "abbrev": "Sus", "aliases": ["Susanna"]},
    {"id": "BEL", "name": "Bel and the Dragon", "abbrev": "Bel", "aliases": ["Bel"]},
    {"id": "1MA", "name": "1 Maccabees", "abbrev": "1Mac", "aliases": ["1 Maccabees"]},
    {"id": "2MA", "name": "2 Maccabees", "abbrev": "2Mac", "aliases": ["2 Maccabees"]},
    {"id": "3MA", "name": "3 Maccabees", "abbrev": "3Mac", "aliases": ["3 Maccabees"]},
    {"id": "4MA", "name": "4 Maccabees", "abbrev": "4Mac", "aliases": ["4 Maccabees"]},
    {"id": "MAN", "name": "Prayer of Manasseh", "abbrev": "PrMan", "aliases": ["Pr Man"]},
]

MARKER_RE = re.compile(r"\[((?:[1-4]\s+)?[A-Za-z]+(?:\s+of\s+[A-Za-z]+)?)(?:\s+(\d{1,3}))?\]")
NUMBER_RE = re.compile(r"(?<![\w:])(\d{1,3})(?![\w:])")


def load_kjv():
    return json.loads(KJV_PATH.read_text(encoding="utf-8"))


def pdftotext(pdf_path):
    try:
        result = subprocess.run(
            ["pdftotext", str(pdf_path), "-"],
            check=True,
            text=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
    except FileNotFoundError as exc:
        raise RuntimeError("Missing pdftotext. Install Poppler first, for example: brew install poppler") from exc
    return result.stdout


def normalize_line(line):
    line = line.replace("\f", "")
    line = line.replace("\u00ad", "")
    line = line.replace("\u2011", "-")
    line = line.replace("\u2013", "-")
    line = line.replace("\u2014", " - ")
    line = re.sub(r"\s+", " ", line.strip())
    line = re.sub(r"\s+([,.;:?!])", r"\1", line)
    line = re.sub(r"([\"'“‘])\s+", r"\1", line)
    line = re.sub(r"\s+([\"'”’])", r"\1", line)
    return line.strip()


def is_noise_line(line):
    if not line:
        return True
    if re.fullmatch(r"\d{1,4}", line):
        return True
    if re.fullmatch(r"[A-Z0-9 ]+\s+\d{1,4}", line):
        return True
    if line.startswith("Copyright "):
        return True
    return False


def is_heading_line(line):
    if not line or len(line) > 90:
        return False
    if any(char.isdigit() for char in line):
        return False
    if line.endswith((".", ",", ";", ":", "?", "!", '"', "'", "”", "’", ")")):
        return False
    return line[:1].isupper()


def expected_lookup(kjv):
    return {
        book["id"]: {
            chapter["chapter"]: [verse["verse"] for verse in chapter["verses"]]
            for chapter in book["chapters"]
        }
        for book in kjv["books"]
    }


def is_expected_unparsed(parsed, expected, book_id, chapter_num, verse_num):
    verses = expected.get(book_id, {}).get(chapter_num, [])
    parsed_verses = parsed.get(book_id, {}).get(chapter_num, {})
    if verses:
        return verse_num in verses and verse_num not in parsed_verses

    if verse_num in parsed_verses:
        return False
    if not parsed_verses:
        return verse_num == 1
    return verse_num == max(parsed_verses) + 1


def append_text(parsed, book_id, chapter_num, verse_num, text):
    text = normalize_line(text)
    if not text or verse_num is None:
        return
    existing = parsed.setdefault(book_id, {}).setdefault(chapter_num, {}).setdefault(verse_num, "")
    parsed[book_id][chapter_num][verse_num] = f"{existing} {text}".strip()


def parse_pdf_text(text, expected):
    parsed = {}
    current_book = None
    current_chapter = None
    current_verse = None

    def process_segment(segment):
        nonlocal current_verse
        line = normalize_line(segment)
        if is_noise_line(line):
            return
        if current_book is None or current_chapter is None:
            return
        if is_heading_line(line):
            return

        last_index = 0
        for match in NUMBER_RE.finditer(line):
            number = int(match.group(1))
            if not is_expected_unparsed(parsed, expected, current_book, current_chapter, number):
                continue

            append_text(parsed, current_book, current_chapter, current_verse, line[last_index:match.start()])
            current_verse = number
            parsed.setdefault(current_book, {}).setdefault(current_chapter, {}).setdefault(current_verse, "")
            last_index = match.end()

        append_text(parsed, current_book, current_chapter, current_verse, line[last_index:])

    for raw_line in text.splitlines():
        position = 0
        for marker in MARKER_RE.finditer(raw_line):
            process_segment(raw_line[position:marker.start()])
            marker_name, chapter_raw = marker.groups()
            book_id = BOOK_MARKERS.get(marker_name)
            if book_id:
                current_book = book_id
                current_chapter = int(chapter_raw or 1)
                current_verse = None
            else:
                current_book = None
                current_chapter = None
                current_verse = None
            position = marker.end()
        process_segment(raw_line[position:])

    return parsed


def build_bible(pdf_path):
    kjv = load_kjv()
    expected = expected_lookup(kjv)
    parsed = parse_pdf_text(pdftotext(pdf_path), expected)
    books = []

    kjv_books = kjv["books"]
    book_defs = kjv_books[:39] + EXTRA_BOOKS + kjv_books[39:]

    for book_def in book_defs:
        is_kjv_book = "chapters" in book_def
        book_id = book_def["id"]
        chapters = []
        parsed_chapters = parsed.get(book_id, {})
        if is_kjv_book:
            expected_chapters = {chapter["chapter"] for chapter in book_def["chapters"]}
            for kjv_chapter in book_def["chapters"]:
                chapter_num = kjv_chapter["chapter"]
                verse_map = parsed_chapters.get(chapter_num, {})
                verses = [
                    {
                        "verse": kjv_verse["verse"],
                        "text": normalize_line(verse_map.get(kjv_verse["verse"], "")),
                    }
                    for kjv_verse in kjv_chapter["verses"]
                ]
                chapters.append({"chapter": chapter_num, "verses": verses})
            for chapter_num in sorted(set(parsed_chapters) - expected_chapters):
                verse_map = parsed_chapters[chapter_num]
                verses = [
                    {"verse": verse_num, "text": normalize_line(verse_map[verse_num])}
                    for verse_num in sorted(verse_map)
                ]
                chapters.append({"chapter": chapter_num, "verses": verses})
        else:
            for chapter_num in sorted(parsed_chapters):
                verse_map = parsed_chapters[chapter_num]
                verses = [
                    {"verse": verse_num, "text": normalize_line(verse_map[verse_num])}
                    for verse_num in sorted(verse_map)
                ]
                chapters.append({"chapter": chapter_num, "verses": verses})

        books.append({
            "id": book_id,
            "name": book_def["name"],
            "abbrev": book_def["abbrev"],
            "aliases": book_def.get("aliases", []),
            "chapters": chapters,
        })

    return {"translation": "nrsv", "source": pdf_path.name, "books": books}


def main():
    pdf_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PDF_PATH
    if not pdf_path.exists():
        print(f"Missing PDF: {pdf_path}", file=sys.stderr)
        return 1

    bible = build_bible(pdf_path)
    OUT_PATH.write_text(json.dumps(bible, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    verse_count = sum(len(chapter["verses"]) for book in bible["books"] for chapter in book["chapters"])
    print(f"Wrote {OUT_PATH.relative_to(ROOT)} with {len(bible['books'])} books and {verse_count} verses")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
