#!/usr/bin/env python3
import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PDF_PATH = ROOT / "Biblia-Tysiąclecia-Pallotinum.pdf"
KJV_PATH = ROOT / "src" / "data" / "bible-kjv.json"
OUT_PATH = ROOT / "src" / "data" / "bible-bt.json"

BOOKS = [
    ("GEN", "Księga Rodzaju", "Rdz", ["Rdz"]),
    ("EXO", "Księga Wyjścia", "Wj", ["Wj"]),
    ("LEV", "Księga Kapłańska", "Kpl", ["Kpl", "Kpł"]),
    ("NUM", "Księga Liczb", "Lb", ["Lb"]),
    ("DEU", "Księga Powtórzonego Prawa", "Pwt", ["Pwt"]),
    ("JOS", "Księga Jozuego", "Joz", ["Joz"]),
    ("JDG", "Księga Sędziów", "Sdz", ["Sdz"]),
    ("RUT", "Księga Rut", "Rt", ["Rt"]),
    ("1SA", "Pierwsza Księga Samuela", "1 Sm", ["1 Sm"]),
    ("2SA", "Druga Księga Samuela", "2 Sm", ["2 Sm"]),
    ("1KI", "Pierwsza Księga Królewska", "1 Krl", ["1 Krl"]),
    ("2KI", "Druga Księga Królewska", "2 Krl", ["2 Krl"]),
    ("1CH", "Pierwsza Księga Kronik", "1 Krn", ["1 Krn"]),
    ("2CH", "Druga Księga Kronik", "2 Krn", ["2 Krn"]),
    ("EZR", "Księga Ezdrasza", "Ezd", ["Ezd"]),
    ("NEH", "Księga Nehemiasza", "Ne", ["Ne"]),
    ("EST", "Księga Estery", "Est", ["Est"]),
    ("JOB", "Księga Hioba", "Hi", ["Hi"]),
    ("PSA", "Księga Psalmów", "Ps", ["Ps"]),
    ("PRO", "Księga Przysłów", "Prz", ["Prz"]),
    ("ECC", "Księga Koheleta", "Koh", ["Koh"]),
    ("SNG", "Pieśń nad Pieśniami", "Pnp", ["Pnp"]),
    ("ISA", "Księga Izajasza", "Iz", ["Iz"]),
    ("JER", "Księga Jeremiasza", "Jr", ["Jr"]),
    ("LAM", "Lamentacje", "Lm", ["Lm"]),
    ("EZK", "Księga Ezechiela", "Ez", ["Ez"]),
    ("DAN", "Księga Daniela", "Dn", ["Dn"]),
    ("HOS", "Księga Ozeasza", "Oz", ["Oz"]),
    ("JOL", "Księga Joela", "Jl", ["Jl"]),
    ("AMO", "Księga Amosa", "Am", ["Am"]),
    ("OBA", "Księga Abdiasza", "Ab", ["Ab"]),
    ("JON", "Księga Jonasza", "Jon", ["Jon"]),
    ("MIC", "Księga Micheasza", "Mi", ["Mi"]),
    ("NAM", "Księga Nahuma", "Na", ["Na"]),
    ("HAB", "Księga Habakuka", "Ha", ["Ha"]),
    ("ZEP", "Księga Sofoniasza", "So", ["So"]),
    ("HAG", "Księga Aggeusza", "Ag", ["Ag"]),
    ("ZEC", "Księga Zachariasza", "Za", ["Za"]),
    ("MAL", "Księga Malachiasza", "Ml", ["Ml"]),
    ("MAT", "Ewangelia według św. Mateusza", "Mt", ["Mt"]),
    ("MRK", "Ewangelia według św. Marka", "Mk", ["Mk"]),
    ("LUK", "Ewangelia według św. Łukasza", "Łk", ["Łk"]),
    ("JHN", "Ewangelia według św. Jana", "J", ["J"]),
    ("ACT", "Dzieje Apostolskie", "Dz", ["Dz"]),
    ("ROM", "List do Rzymian", "Rz", ["Rz"]),
    ("1CO", "Pierwszy List do Koryntian", "1 Kor", ["1 Kor"]),
    ("2CO", "Drugi List do Koryntian", "2 Kor", ["2 Kor"]),
    ("GAL", "List do Galatów", "Ga", ["Ga"]),
    ("EPH", "List do Efezjan", "Ef", ["Ef"]),
    ("PHP", "List do Filipian", "Flp", ["Flp"]),
    ("COL", "List do Kolosan", "Kol", ["Kol"]),
    ("1TH", "Pierwszy List do Tesaloniczan", "1 Tes", ["1 Tes"]),
    ("2TH", "Drugi List do Tesaloniczan", "2 Tes", ["2 Tes"]),
    ("1TI", "Pierwszy List do Tymoteusza", "1 Tm", ["1 Tm"]),
    ("2TI", "Drugi List do Tymoteusza", "2 Tm", ["2 Tm"]),
    ("TIT", "List do Tytusa", "Tt", ["Tt"]),
    ("PHM", "List do Filemona", "Flm", ["Flm"]),
    ("HEB", "List do Hebrajczyków", "Hbr", ["Hbr"]),
    ("JAS", "List św. Jakuba", "Jk", ["Jk"]),
    ("1PE", "Pierwszy List św. Piotra", "1 P", ["1 P"]),
    ("2PE", "Drugi List św. Piotra", "2 P", ["2 P"]),
    ("1JN", "Pierwszy List św. Jana", "1 J", ["1 J"]),
    ("2JN", "Drugi List św. Jana", "2 J", ["2 J"]),
    ("3JN", "Trzeci List św. Jana", "3 J", ["3 J"]),
    ("JUD", "List św. Judy", "Jud", ["Jud"]),
    ("REV", "Apokalipsa św. Jana", "Ap", ["Ap"]),
]

SKIP_ALIASES = ["Tb", "Jdt", "1 Mch", "2 Mch", "Mdr", "Syr", "Ba"]


def normalize_text(text):
    text = text.replace("\uFB01", "fi").replace("\uFB02", "fl")
    text = re.sub(r"-\n(?=\w)", "", text)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"\b\d+\s+PISMO-SW 3\.0 BET A.*?klosowski@iele\.polsl\.gliwice\.pl\)", " ", text)
    text = re.sub(r"Księga\s+\d+(?:\s+-\s+[^R]*?)?\s+Rozdział\s+\d+", " ", text)
    text = re.sub(r"Rozdział\s+\d+", " ", text)
    return text


def extract_pdf_text():
    reader = PdfReader(str(PDF_PATH))
    return normalize_text("\n".join(page.extract_text() or "" for page in reader.pages))


def verse_pattern():
    prefixes = []
    for _, _, _, aliases in BOOKS:
        prefixes.extend(aliases)
    prefixes.extend(SKIP_ALIASES)
    escaped = sorted((re.escape(prefix) for prefix in prefixes), key=len, reverse=True)
    return re.compile(rf"\b({'|'.join(escaped)})\s+(\d{{1,3}}),(\d{{1,3}})([a-z]?)\s+")


def parse_verses(text):
    alias_to_book = {}
    for book_id, _, _, aliases in BOOKS:
        for alias in aliases:
            alias_to_book[alias] = book_id
    for alias in SKIP_ALIASES:
        alias_to_book[alias] = None

    parsed = {book_id: {} for book_id, *_ in BOOKS}
    matches = list(verse_pattern().finditer(text))
    for index, match in enumerate(matches):
        alias, chapter_raw, verse_raw, suffix = match.groups()
        book_id = alias_to_book[alias]
        if book_id is None:
            continue
        chapter = int(chapter_raw)
        verse = int(verse_raw)
        if chapter == 0:
            chapter = 1
        start = match.end()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        verse_text = text[start:end].strip()
        verse_text = re.split(r"\s+Księga\s+\d+\s+", verse_text, maxsplit=1)[0]
        verse_text = re.split(r"\s+MĄDROŚĆ JEZUSA,", verse_text, maxsplit=1)[0]
        verse_text = re.sub(r"\s+\d{1,4}\s*$", "", verse_text)
        verse_text = re.sub(r"\s+", " ", verse_text)
        if not verse_text:
            continue
        chapter_map = parsed[book_id].setdefault(chapter, {})
        if verse in chapter_map:
            chapter_map[verse] = f"{chapter_map[verse]} {verse_text}".strip()
        else:
            chapter_map[verse] = verse_text
    return parsed


def clean_esther_additions(parsed):
    esther = parsed.get("EST")
    if not esther:
        return parsed

    def get_text(chapter, verse):
        return esther.get(chapter, {}).get(verse)

    def set_text(chapter, verse, text):
        if chapter in esther and verse in esther[chapter]:
            esther[chapter][verse] = text.strip()

    def trim_after_addition_marker(text):
        return re.split(r"(?=\[\s*1\s*\])", text, maxsplit=1)[0].strip()

    def trim_before_parenthetical_one(text):
        parts = re.split(r"\(\s*1\s*\)\s*", text, maxsplit=1)
        return parts[1].strip() if len(parts) > 1 else text.strip()

    def extract_bracketed_canonical(text):
        match = re.match(r"^\[(.*?)\]\s*", text)
        return match.group(1).strip() if match else text.strip()

    cleanup_rules = {
        (1, 1): trim_before_parenthetical_one,
        (3, 13): trim_after_addition_marker,
        (4, 17): trim_after_addition_marker,
        (5, 1): extract_bracketed_canonical,
        (5, 2): extract_bracketed_canonical,
        (8, 12): trim_after_addition_marker,
        (10, 3): trim_after_addition_marker,
    }

    for (chapter, verse), cleaner in cleanup_rules.items():
        text = get_text(chapter, verse)
        if text:
            set_text(chapter, verse, cleaner(text))

    return parsed


def load_expected_chapters():
    kjv = json.loads(KJV_PATH.read_text(encoding="utf-8"))
    expected = {}
    for index, book in enumerate(kjv["books"]):
        book_id = BOOKS[index][0]
        expected[book_id] = [chapter["chapter"] for chapter in book["chapters"]]
    return expected


def build_bible(parsed):
    expected = load_expected_chapters()
    books = []
    errors = []
    for book_id, name, abbrev, _ in BOOKS:
        chapters = []
        for chapter_num in sorted(parsed.get(book_id, {})):
            if chapter_num not in expected[book_id]:
                continue
            verses = [
                {"verse": verse_num, "text": text}
                for verse_num, text in sorted(parsed[book_id][chapter_num].items())
                if text
            ]
            if verses:
                chapters.append({"chapter": chapter_num, "verses": verses})
        if not chapters:
            errors.append(f"{book_id}: no extracted chapters")
        books.append({"id": book_id, "name": name, "abbrev": abbrev, "chapters": chapters})

    if len(books) != 66:
        errors.append(f"expected 66 books, got {len(books)}")
    if errors:
        raise RuntimeError("Validation failed:\n" + "\n".join(errors))
    return {"translation": "bt", "source": PDF_PATH.name, "books": books}


def main():
    if not PDF_PATH.exists():
        print(f"Missing PDF: {PDF_PATH}", file=sys.stderr)
        return 1
    text = extract_pdf_text()
    parsed = parse_verses(text)
    clean_esther_additions(parsed)
    bible = build_bible(parsed)
    OUT_PATH.write_text(json.dumps(bible, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    verse_count = sum(len(chapter["verses"]) for book in bible["books"] for chapter in book["chapters"])
    print(f"Wrote {OUT_PATH.relative_to(ROOT)} with {len(bible['books'])} books and {verse_count} verses")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
