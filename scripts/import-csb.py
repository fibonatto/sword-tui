#!/usr/bin/env python3
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PDF_PATH = Path("/Users/harut/Downloads/CSB_Pew_Bible_2nd_Printing.pdf")
KJV_PATH = ROOT / "src" / "data" / "bible-kjv.json"
OUT_PATH = ROOT / "src" / "data" / "bible-csb.json"

BOOKS = [
    ("GEN", "Genesis", "Gn", ["Gn", "Gen", "Genesis"], 1),
    ("EXO", "Exodus", "Ex", ["Ex", "Exo", "Exodus"], 47),
    ("LEV", "Leviticus", "Lv", ["Lv", "Lev", "Leviticus"], 85),
    ("NUM", "Numbers", "Nm", ["Nm", "Num", "Numbers"], 112),
    ("DEU", "Deuteronomy", "Dt", ["Dt", "Deut", "Deuteronomy"], 151),
    ("JOS", "Joshua", "Jos", ["Jos", "Josh", "Joshua"], 184),
    ("JDG", "Judges", "Jdg", ["Jdg", "Judges"], 207),
    ("RUT", "Ruth", "Ru", ["Ru", "Ruth"], 229),
    ("1SA", "1 Samuel", "1Sm", ["1Sm", "1 Sam", "1 Samuel"], 233),
    ("2SA", "2 Samuel", "2Sm", ["2Sm", "2 Sam", "2 Samuel"], 262),
    ("1KI", "1 Kings", "1Kg", ["1Kg", "1 Kgs", "1 Kings"], 287),
    ("2KI", "2 Kings", "2Kg", ["2Kg", "2 Kgs", "2 Kings"], 317),
    ("1CH", "1 Chronicles", "1Ch", ["1Ch", "1 Chr", "1 Chronicles"], 345),
    ("2CH", "2 Chronicles", "2Ch", ["2Ch", "2 Chr", "2 Chronicles"], 374),
    ("EZR", "Ezra", "Ezr", ["Ezr", "Ezra"], 407),
    ("NEH", "Nehemiah", "Neh", ["Neh", "Nehemiah"], 418),
    ("EST", "Esther", "Est", ["Est", "Esther"], 433),
    ("JOB", "Job", "Jb", ["Jb", "Job"], 440),
    ("PSA", "Psalms", "Ps", ["Ps", "Psalm", "Psalms"], 472),
    ("PRO", "Proverbs", "Pr", ["Pr", "Prov", "Proverbs"], 554),
    ("ECC", "Ecclesiastes", "Ec", ["Ec", "Eccl", "Ecclesiastes"], 586),
    ("SNG", "Song of Songs", "Sg", ["Sg", "Song", "Song of Songs"], 594),
    ("ISA", "Isaiah", "Is", ["Is", "Isa", "Isaiah"], 600),
    ("JER", "Jeremiah", "Jr", ["Jr", "Jer", "Jeremiah"], 664),
    ("LAM", "Lamentations", "Lm", ["Lm", "Lam", "Lamentations"], 726),
    ("EZK", "Ezekiel", "Ezk", ["Ezk", "Ezek", "Ezekiel"], 734),
    ("DAN", "Daniel", "Dn", ["Dn", "Dan", "Daniel"], 782),
    ("HOS", "Hosea", "Hs", ["Hs", "Hos", "Hosea"], 797),
    ("JOL", "Joel", "Jl", ["Jl", "Joel"], 807),
    ("AMO", "Amos", "Am", ["Am", "Amos"], 811),
    ("OBA", "Obadiah", "Ob", ["Ob", "Obadiah"], 819),
    ("JON", "Jonah", "Jnh", ["Jnh", "Jonah"], 821),
    ("MIC", "Micah", "Mc", ["Mc", "Mic", "Micah"], 823),
    ("NAM", "Nahum", "Nah", ["Nah", "Nahum"], 829),
    ("HAB", "Habakkuk", "Hab", ["Hab", "Habakkuk"], 832),
    ("ZEP", "Zephaniah", "Zph", ["Zph", "Zeph", "Zephaniah"], 835),
    ("HAG", "Haggai", "Hg", ["Hg", "Hag", "Haggai"], 839),
    ("ZEC", "Zechariah", "Zch", ["Zch", "Zech", "Zechariah"], 841),
    ("MAL", "Malachi", "Mal", ["Mal", "Malachi"], 849),
    ("MAT", "Matthew", "Mt", ["Mt", "Matt", "Matthew"], 855),
    ("MRK", "Mark", "Mk", ["Mk", "Mark"], 887),
    ("LUK", "Luke", "Lk", ["Lk", "Luke"], 907),
    ("JHN", "John", "Jn", ["Jn", "John"], 941),
    ("ACT", "Acts", "Ac", ["Ac", "Acts"], 966),
    ("ROM", "Romans", "Rm", ["Rm", "Rom", "Romans"], 997),
    ("1CO", "1 Corinthians", "1Co", ["1Co", "1 Cor", "1 Corinthians"], 1011),
    ("2CO", "2 Corinthians", "2Co", ["2Co", "2 Cor", "2 Corinthians"], 1023),
    ("GAL", "Galatians", "Gl", ["Gl", "Gal", "Galatians"], 1031),
    ("EPH", "Ephesians", "Eph", ["Eph", "Ephesians"], 1036),
    ("PHP", "Philippians", "Php", ["Php", "Phil", "Philippians"], 1040),
    ("COL", "Colossians", "Col", ["Col", "Colossians"], 1043),
    ("1TH", "1 Thessalonians", "1Th", ["1Th", "1 Thess", "1 Thessalonians"], 1046),
    ("2TH", "2 Thessalonians", "2Th", ["2Th", "2 Thess", "2 Thessalonians"], 1049),
    ("1TI", "1 Timothy", "1Tm", ["1Tm", "1 Tim", "1 Timothy"], 1051),
    ("2TI", "2 Timothy", "2Tm", ["2Tm", "2 Tim", "2 Timothy"], 1055),
    ("TIT", "Titus", "Ti", ["Ti", "Titus"], 1058),
    ("PHM", "Philemon", "Phm", ["Phm", "Philemon"], 1060),
    ("HEB", "Hebrews", "Heb", ["Heb", "Hebrews"], 1061),
    ("JAS", "James", "Jms", ["Jms", "Jas", "James"], 1071),
    ("1PE", "1 Peter", "1Pt", ["1Pt", "1 Pet", "1 Peter"], 1075),
    ("2PE", "2 Peter", "2Pt", ["2Pt", "2 Pet", "2 Peter"], 1079),
    ("1JN", "1 John", "1Jn", ["1Jn", "1 John"], 1082),
    ("2JN", "2 John", "2Jn", ["2Jn", "2 John"], 1086),
    ("3JN", "3 John", "3Jn", ["3Jn", "3 John"], 1087),
    ("JUD", "Jude", "Jd", ["Jd", "Jude"], 1088),
    ("REV", "Revelation", "Rv", ["Rv", "Rev", "Revelation"], 1089),
]

BOOK_NAME_FIXES = {"l eviTicus": "Leviticus"}


def load_expected_shape():
    kjv = json.loads(KJV_PATH.read_text(encoding="utf-8"))
    return {
        book["id"]: [
            [verse["verse"] for verse in chapter["verses"]]
            for chapter in book["chapters"]
        ]
        for book in kjv["books"]
    }


def pdftotext(pdf_path, start_printed_page, end_printed_page):
    try:
        result = subprocess.run(
            [
                "pdftotext",
                "-f",
                str(start_printed_page + 10),
                "-l",
                str(end_printed_page + 10),
                str(pdf_path),
                "-",
            ],
            check=True,
            text=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
    except FileNotFoundError as exc:
        raise RuntimeError("Missing pdftotext. Install Poppler first, for example: brew install poppler") from exc
    return result.stdout


def is_heading(line, book_name):
    stripped = line.strip()
    fixed = BOOK_NAME_FIXES.get(stripped, stripped)
    if not stripped:
        return True
    if "CSB_Pew_Bible.indb" in stripped or "Pew Bible.indb" in stripped:
        return True
    if fixed.lower() == book_name.lower():
        return True
    if re.fullmatch(rf"{re.escape(book_name)}\s+\d+(?:-\d+)?", stripped, re.IGNORECASE):
        return True
    if re.fullmatch(rf"\d+\s+{re.escape(book_name)}(?:\s+\d+(?:-\d+)?)?", stripped, re.IGNORECASE):
        return True
    if re.fullmatch(r"\d+\s+[A-Z][A-Z0-9 -]+", stripped):
        return True
    if re.fullmatch(r"[A-Z][A-Z0-9 -]+\s+\d+(?:-\d+)?\s+\d+", stripped):
        return True
    if re.fullmatch(r"[A-Z][A-Z0-9 ,;:'’()-]+", stripped) and len(stripped) > 2:
        return True
    return False


def normalize_line(line):
    line = line.replace("\u00ad", "")
    line = line.replace("\u2011", "-")
    line = line.replace("\u2009", " ")
    line = re.sub(r"\s+", " ", line.strip())
    line = re.sub(r"\s+([,.;:?!])", r"\1", line)
    line = re.sub(r"([“‘])\s+", r"\1", line)
    line = re.sub(r"\s+([”’])", r"\1", line)
    return line.strip()


def mark_verse_numbers(line):
    line = re.sub(r"^\s*(\d{1,3})(?=\s+\S)", r"<<N:\1>> ", line)
    line = re.sub(r"(?<![\d:])\s(\d{1,3})(?:\s|\u2009)+(?=\S)", r" <<V:\1>> ", line)
    line = re.sub(r"(?<=[.;:?”’])\s(\d{1,3})(?=\s+\S)", r" <<V:\1>>", line)
    return line


def clean_book_text(pdf_path, book_name, start_printed_page, end_printed_page):
    chunks = []
    pending = ""
    for printed_page in range(start_printed_page, end_printed_page + 1):
        for raw_line in pdftotext(pdf_path, printed_page, printed_page).splitlines():
            if "\x08" in raw_line:
                continue
            stripped = raw_line.strip()
            if re.match(r"^[a-z]\s*\d{1,3}:\d+", stripped):
                break
            psalm_match = re.fullmatch(r"Psalm\s+(\d{1,3})", stripped, re.IGNORECASE)
            if psalm_match:
                if pending:
                    chunks.append(normalize_line(mark_verse_numbers(pending)))
                    pending = ""
                chunks.append(f"<<CH:{psalm_match.group(1)}>>")
                continue
            if is_heading(raw_line, book_name):
                continue
            if re.fullmatch(r"\d{1,3}", stripped):
                if pending:
                    chunks.append(normalize_line(mark_verse_numbers(pending)))
                    pending = ""
                chunks.append(f"<<CH:{stripped}>>")
                continue
            if raw_line.rstrip().endswith("-"):
                pending += raw_line.rstrip()[:-1]
                continue
            line = pending + raw_line
            pending = ""
            normalized = normalize_line(mark_verse_numbers(line))
            if normalized:
                chunks.append(normalized)
        if pending:
            chunks.append(normalize_line(mark_verse_numbers(pending)))
            pending = ""
    return " ".join(chunks)


def parse_book(text, expected_chapters):
    parsed = {}
    chapter_num = 1 if len(expected_chapters) == 1 else None
    verse_num = 1 if chapter_num == 1 else None
    next_chapter = 2 if chapter_num == 1 else 1
    if chapter_num == 1:
        parsed.setdefault(1, {}).setdefault(1, "")

    parts = re.split(r"(<<(?:CH|V|N):\d{1,3}>>)", text)
    for part in parts:
        if not part:
            continue
        marker = re.fullmatch(r"<<(CH|V|N):(\d{1,3})>>", part)
        if marker:
            kind, number_raw = marker.groups()
            number = int(number_raw)
            current_complete = (
                chapter_num is None
                or verse_num is None
                or verse_num >= expected_chapters[chapter_num - 1][-1]
            )
            if kind == "CH" or (kind == "N" and number == next_chapter and current_complete):
                if number == next_chapter and number <= len(expected_chapters):
                    chapter_num = number
                    verse_num = 1
                    next_chapter += 1
                    parsed.setdefault(chapter_num, {}).setdefault(verse_num, "")
            elif chapter_num is not None and 1 <= number <= len(expected_chapters[chapter_num - 1]):
                verse_num = number
                parsed.setdefault(chapter_num, {}).setdefault(verse_num, "")
            continue
        if chapter_num is None:
            continue
        text_part = re.sub(r"\s+", " ", part).strip()
        if text_part:
            parsed.setdefault(chapter_num, {}).setdefault(verse_num, "")
            parsed[chapter_num][verse_num] = f"{parsed[chapter_num][verse_num]} {text_part}".strip()
    return parsed


def clean_verse_text(text):
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s+([,.;:?!])", r"\1", text)
    text = re.sub(r"\b([a-z])(?=\s|$)", "", text)
    text = re.sub(r"\s{2,}", " ", text)
    return text.strip()


def build_bible(pdf_path):
    expected = load_expected_shape()
    books = []
    errors = []

    for index, (book_id, name, abbrev, aliases, start_page) in enumerate(BOOKS):
        end_page = (BOOKS[index + 1][4] - 1) if index + 1 < len(BOOKS) else 1104
        text = clean_book_text(pdf_path, name, start_page, end_page)
        parsed = parse_book(text, expected[book_id])
        chapters = []

        for chapter_index, expected_verses in enumerate(expected[book_id], start=1):
            verse_map = parsed.get(chapter_index, {})
            verses = []
            for expected_verse in expected_verses:
                verse_text = clean_verse_text(verse_map.get(expected_verse, ""))
                if verse_text:
                    verses.append({"verse": expected_verse, "text": verse_text})
            if not verses:
                errors.append(f"{book_id} {chapter_index} has no extracted verses")
            chapters.append({"chapter": chapter_index, "verses": verses})

        books.append({
            "id": book_id,
            "name": name,
            "abbrev": abbrev,
            "aliases": aliases,
            "chapters": chapters,
        })

    if errors:
        raise RuntimeError("Validation failed:\n" + "\n".join(errors[:100]))

    return {"translation": "csb", "source": pdf_path.name, "books": books}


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
