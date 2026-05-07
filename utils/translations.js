const BOOKS = [
  { id: 'GEN', abbrev: 'GEN', kjv: 'Genesis', bt: 'Księga Rodzaju', btAbbrev: 'Rdz', aliases: ['Rodzaju', 'Rdz'] },
  { id: 'EXO', abbrev: 'EXO', kjv: 'Exodus', bt: 'Księga Wyjścia', btAbbrev: 'Wj', aliases: ['Wyjścia', 'Wj'] },
  { id: 'LEV', abbrev: 'LEV', kjv: 'Leviticus', bt: 'Księga Kapłańska', btAbbrev: 'Kpl', aliases: ['Kapłańska', 'Kaplanska', 'Kpł', 'Kpl'] },
  { id: 'NUM', abbrev: 'NUM', kjv: 'Numbers', bt: 'Księga Liczb', btAbbrev: 'Lb', aliases: ['Liczb', 'Lb'] },
  { id: 'DEU', abbrev: 'DEU', kjv: 'Deuteronomy', bt: 'Księga Powtórzonego Prawa', btAbbrev: 'Pwt', aliases: ['Powtórzonego Prawa', 'Powtorzonego Prawa', 'Pwt'] },
  { id: 'JOS', abbrev: 'JOS', kjv: 'Joshua', bt: 'Księga Jozuego', btAbbrev: 'Joz', aliases: ['Jozuego', 'Joz'] },
  { id: 'JDG', abbrev: 'JDG', kjv: 'Judges', bt: 'Księga Sędziów', btAbbrev: 'Sdz', aliases: ['Sędziów', 'Sedziow', 'Sdz'] },
  { id: 'RUT', abbrev: 'RUT', kjv: 'Ruth', bt: 'Księga Rut', btAbbrev: 'Rt', aliases: ['Rut', 'Rt'] },
  { id: '1SA', abbrev: '1SA', kjv: '1 Samuel', bt: 'Pierwsza Księga Samuela', btAbbrev: '1 Sm', aliases: ['1 Samuel', '1 Sm', 'Pierwsza Samuela'] },
  { id: '2SA', abbrev: '2SA', kjv: '2 Samuel', bt: 'Druga Księga Samuela', btAbbrev: '2 Sm', aliases: ['2 Samuel', '2 Sm', 'Druga Samuela'] },
  { id: '1KI', abbrev: '1KI', kjv: '1 Kings', bt: 'Pierwsza Księga Królewska', btAbbrev: '1 Krl', aliases: ['1 Kings', '1 Krl', 'Pierwsza Królewska', 'Pierwsza Krolewska'] },
  { id: '2KI', abbrev: '2KI', kjv: '2 Kings', bt: 'Druga Księga Królewska', btAbbrev: '2 Krl', aliases: ['2 Kings', '2 Krl', 'Druga Królewska', 'Druga Krolewska'] },
  { id: '1CH', abbrev: '1CH', kjv: '1 Chronicles', bt: 'Pierwsza Księga Kronik', btAbbrev: '1 Krn', aliases: ['1 Chronicles', '1 Krn', 'Pierwsza Kronik'] },
  { id: '2CH', abbrev: '2CH', kjv: '2 Chronicles', bt: 'Druga Księga Kronik', btAbbrev: '2 Krn', aliases: ['2 Chronicles', '2 Krn', 'Druga Kronik'] },
  { id: 'EZR', abbrev: 'EZR', kjv: 'Ezra', bt: 'Księga Ezdrasza', btAbbrev: 'Ezd', aliases: ['Ezdrasza', 'Ezd'] },
  { id: 'NEH', abbrev: 'NEH', kjv: 'Nehemiah', bt: 'Księga Nehemiasza', btAbbrev: 'Ne', aliases: ['Nehemiasza', 'Ne'] },
  { id: 'EST', abbrev: 'EST', kjv: 'Esther', bt: 'Księga Estery', btAbbrev: 'Est', aliases: ['Estery', 'Est'] },
  { id: 'JOB', abbrev: 'JOB', kjv: 'Job', bt: 'Księga Hioba', btAbbrev: 'Hi', aliases: ['Hioba', 'Hi'] },
  { id: 'PSA', abbrev: 'PSA', kjv: 'Psalms', bt: 'Księga Psalmów', btAbbrev: 'Ps', aliases: ['Psalmów', 'Psalmow', 'Psalm', 'Psalms', 'Ps'] },
  { id: 'PRO', abbrev: 'PRO', kjv: 'Proverbs', bt: 'Księga Przysłów', btAbbrev: 'Prz', aliases: ['Przysłów', 'Przyslow', 'Prz'] },
  { id: 'ECC', abbrev: 'ECC', kjv: 'Ecclesiastes', bt: 'Księga Koheleta', btAbbrev: 'Koh', aliases: ['Koheleta', 'Eklezjastesa', 'Koh'] },
  { id: 'SNG', abbrev: 'SNG', kjv: 'Song of Solomon', bt: 'Pieśń nad Pieśniami', btAbbrev: 'Pnp', aliases: ['Pieśni nad Pieśniami', 'Piesn nad Piesniami', 'Pnp'] },
  { id: 'ISA', abbrev: 'ISA', kjv: 'Isaiah', bt: 'Księga Izajasza', btAbbrev: 'Iz', aliases: ['Izajasza', 'Iz'] },
  { id: 'JER', abbrev: 'JER', kjv: 'Jeremiah', bt: 'Księga Jeremiasza', btAbbrev: 'Jr', aliases: ['Jeremiasza', 'Jr'] },
  { id: 'LAM', abbrev: 'LAM', kjv: 'Lamentations', bt: 'Lamentacje', btAbbrev: 'Lm', aliases: ['Lamentacje', 'Lm'] },
  { id: 'EZK', abbrev: 'EZK', kjv: 'Ezekiel', bt: 'Księga Ezechiela', btAbbrev: 'Ez', aliases: ['Ezechiela', 'Ez'] },
  { id: 'DAN', abbrev: 'DAN', kjv: 'Daniel', bt: 'Księga Daniela', btAbbrev: 'Dn', aliases: ['Daniela', 'Dn'] },
  { id: 'HOS', abbrev: 'HOS', kjv: 'Hosea', bt: 'Księga Ozeasza', btAbbrev: 'Oz', aliases: ['Ozeasza', 'Oz'] },
  { id: 'JOL', abbrev: 'JOL', kjv: 'Joel', bt: 'Księga Joela', btAbbrev: 'Jl', aliases: ['Joela', 'Jl'] },
  { id: 'AMO', abbrev: 'AMO', kjv: 'Amos', bt: 'Księga Amosa', btAbbrev: 'Am', aliases: ['Amosa', 'Am'] },
  { id: 'OBA', abbrev: 'OBA', kjv: 'Obadiah', bt: 'Księga Abdiasza', btAbbrev: 'Ab', aliases: ['Abdiasza', 'Ab'] },
  { id: 'JON', abbrev: 'JON', kjv: 'Jonah', bt: 'Księga Jonasza', btAbbrev: 'Jon', aliases: ['Jonasza', 'Jon'] },
  { id: 'MIC', abbrev: 'MIC', kjv: 'Micah', bt: 'Księga Micheasza', btAbbrev: 'Mi', aliases: ['Micheasza', 'Mi'] },
  { id: 'NAM', abbrev: 'NAM', kjv: 'Nahum', bt: 'Księga Nahuma', btAbbrev: 'Na', aliases: ['Nahuma', 'Na'] },
  { id: 'HAB', abbrev: 'HAB', kjv: 'Habakkuk', bt: 'Księga Habakuka', btAbbrev: 'Ha', aliases: ['Habakuka', 'Ha'] },
  { id: 'ZEP', abbrev: 'ZEP', kjv: 'Zephaniah', bt: 'Księga Sofoniasza', btAbbrev: 'So', aliases: ['Sofoniasza', 'So'] },
  { id: 'HAG', abbrev: 'HAG', kjv: 'Haggai', bt: 'Księga Aggeusza', btAbbrev: 'Ag', aliases: ['Aggeusza', 'Ag'] },
  { id: 'ZEC', abbrev: 'ZEC', kjv: 'Zechariah', bt: 'Księga Zachariasza', btAbbrev: 'Za', aliases: ['Zachariasza', 'Za'] },
  { id: 'MAL', abbrev: 'MAL', kjv: 'Malachi', bt: 'Księga Malachiasza', btAbbrev: 'Ml', aliases: ['Malachiasza', 'Ml'] },
  { id: 'TOB', abbrev: 'Tob', kjv: 'Tobit', bt: 'Tobit', btAbbrev: 'Tob', aliases: ['Tobit'] },
  { id: 'JDT', abbrev: 'Jdt', kjv: 'Judith', bt: 'Judyta', btAbbrev: 'Jdt', aliases: ['Judith', 'Judyta'] },
  { id: 'AES', abbrev: 'AddEsth', kjv: 'Additions to Esther', bt: 'Dodatki do Estery', btAbbrev: 'AddEsth', aliases: ['Add Esth', 'Additions to Esther', 'Dodatki do Estery'] },
  { id: 'WIS', abbrev: 'Wis', kjv: 'Wisdom of Solomon', bt: 'Księga Mądrości', btAbbrev: 'Mdr', aliases: ['Wisdom', 'Wisdom of Solomon', 'Mądrości', 'Madrosci', 'Mdr'] },
  { id: 'SIR', abbrev: 'Sir', kjv: 'Sirach', bt: 'Mądrość Syracha', btAbbrev: 'Syr', aliases: ['Sirach', 'Ecclesiasticus', 'Syr'] },
  { id: 'BAR', abbrev: 'Bar', kjv: 'Baruch', bt: 'Księga Barucha', btAbbrev: 'Ba', aliases: ['Baruch', 'Barucha', 'Ba'] },
  { id: '1ES', abbrev: '1Es', kjv: '1 Esdras', bt: '1 Ezdrasza', btAbbrev: '1 Ezd', aliases: ['1 Esdras', '1 Ezdrasza'] },
  { id: '2ES', abbrev: '2Es', kjv: '2 Esdras', bt: '2 Ezdrasza', btAbbrev: '2 Ezd', aliases: ['2 Esdras', '2 Ezdrasza'] },
  { id: 'LJE', abbrev: 'LetJer', kjv: 'Letter of Jeremiah', bt: 'List Jeremiasza', btAbbrev: 'List Jr', aliases: ['LetJer', 'Letter of Jeremiah', 'List Jeremiasza'] },
  { id: 'PAZ', abbrev: 'PrAzar', kjv: 'Prayer of Azariah and the Song of the Three Jews', bt: 'Modlitwa Azariasza', btAbbrev: 'Mod Az', aliases: ['Prayer of Azariah', 'PrAzar', 'Song of the Three Jews'] },
  { id: 'SUS', abbrev: 'Sus', kjv: 'Susanna', bt: 'Zuzanna', btAbbrev: 'Zuz', aliases: ['Susanna', 'Zuzanna'] },
  { id: 'BEL', abbrev: 'Bel', kjv: 'Bel and the Dragon', bt: 'Bel i smok', btAbbrev: 'Bel', aliases: ['Bel', 'Bel and the Dragon', 'Bel i smok'] },
  { id: '1MA', abbrev: '1Mac', kjv: '1 Maccabees', bt: '1 Machabejska', btAbbrev: '1 Mch', aliases: ['1 Maccabees', '1 Machabejska', '1 Mch'] },
  { id: '2MA', abbrev: '2Mac', kjv: '2 Maccabees', bt: '2 Machabejska', btAbbrev: '2 Mch', aliases: ['2 Maccabees', '2 Machabejska', '2 Mch'] },
  { id: '3MA', abbrev: '3Mac', kjv: '3 Maccabees', bt: '3 Machabejska', btAbbrev: '3 Mch', aliases: ['3 Maccabees', '3 Machabejska'] },
  { id: '4MA', abbrev: '4Mac', kjv: '4 Maccabees', bt: '4 Machabejska', btAbbrev: '4 Mch', aliases: ['4 Maccabees', '4 Machabejska'] },
  { id: 'MAN', abbrev: 'PrMan', kjv: 'Prayer of Manasseh', bt: 'Modlitwa Manassesa', btAbbrev: 'Mod Man', aliases: ['Prayer of Manasseh', 'PrMan', 'Manasseh'] },
  { id: 'MAT', abbrev: 'MAT', kjv: 'Matthew', bt: 'Ewangelia według św. Mateusza', btAbbrev: 'Mt', aliases: ['Mateusza', 'Mt', 'Ewangelia Mateusza'] },
  { id: 'MRK', abbrev: 'MRK', kjv: 'Mark', bt: 'Ewangelia według św. Marka', btAbbrev: 'Mk', aliases: ['Marka', 'Mk', 'Ewangelia Marka'] },
  { id: 'LUK', abbrev: 'LUK', kjv: 'Luke', bt: 'Ewangelia według św. Łukasza', btAbbrev: 'Łk', aliases: ['Łukasza', 'Lukasza', 'Łk', 'Lk', 'Ewangelia Łukasza'] },
  { id: 'JHN', abbrev: 'JHN', kjv: 'John', bt: 'Ewangelia według św. Jana', btAbbrev: 'J', aliases: ['Jana', 'J', 'Ewangelia Jana'] },
  { id: 'ACT', abbrev: 'ACT', kjv: 'Acts', bt: 'Dzieje Apostolskie', btAbbrev: 'Dz', aliases: ['Dzieje', 'Dzieje Apostolskie', 'Dz'] },
  { id: 'ROM', abbrev: 'ROM', kjv: 'Romans', bt: 'List do Rzymian', btAbbrev: 'Rz', aliases: ['Rzymian', 'Rz'] },
  { id: '1CO', abbrev: '1CO', kjv: '1 Corinthians', bt: 'Pierwszy List do Koryntian', btAbbrev: '1 Kor', aliases: ['1 Corinthians', '1 Koryntian', '1 Kor'] },
  { id: '2CO', abbrev: '2CO', kjv: '2 Corinthians', bt: 'Drugi List do Koryntian', btAbbrev: '2 Kor', aliases: ['2 Corinthians', '2 Koryntian', '2 Kor'] },
  { id: 'GAL', abbrev: 'GAL', kjv: 'Galatians', bt: 'List do Galatów', btAbbrev: 'Ga', aliases: ['Galatów', 'Galatow', 'Ga'] },
  { id: 'EPH', abbrev: 'EPH', kjv: 'Ephesians', bt: 'List do Efezjan', btAbbrev: 'Ef', aliases: ['Efezjan', 'Ef'] },
  { id: 'PHP', abbrev: 'PHP', kjv: 'Philippians', bt: 'List do Filipian', btAbbrev: 'Flp', aliases: ['Filipian', 'Flp'] },
  { id: 'COL', abbrev: 'COL', kjv: 'Colossians', bt: 'List do Kolosan', btAbbrev: 'Kol', aliases: ['Kolosan', 'Kol'] },
  { id: '1TH', abbrev: '1TH', kjv: '1 Thessalonians', bt: 'Pierwszy List do Tesaloniczan', btAbbrev: '1 Tes', aliases: ['1 Thessalonians', '1 Tesaloniczan', '1 Tes'] },
  { id: '2TH', abbrev: '2TH', kjv: '2 Thessalonians', bt: 'Drugi List do Tesaloniczan', btAbbrev: '2 Tes', aliases: ['2 Thessalonians', '2 Tesaloniczan', '2 Tes'] },
  { id: '1TI', abbrev: '1TI', kjv: '1 Timothy', bt: 'Pierwszy List do Tymoteusza', btAbbrev: '1 Tm', aliases: ['1 Timothy', '1 Tymoteusza', '1 Tm'] },
  { id: '2TI', abbrev: '2TI', kjv: '2 Timothy', bt: 'Drugi List do Tymoteusza', btAbbrev: '2 Tm', aliases: ['2 Timothy', '2 Tymoteusza', '2 Tm'] },
  { id: 'TIT', abbrev: 'TIT', kjv: 'Titus', bt: 'List do Tytusa', btAbbrev: 'Tt', aliases: ['Tytusa', 'Tt'] },
  { id: 'PHM', abbrev: 'PHM', kjv: 'Philemon', bt: 'List do Filemona', btAbbrev: 'Flm', aliases: ['Filemona', 'Flm'] },
  { id: 'HEB', abbrev: 'HEB', kjv: 'Hebrews', bt: 'List do Hebrajczyków', btAbbrev: 'Hbr', aliases: ['Hebrajczyków', 'Hebrajczykow', 'Hbr'] },
  { id: 'JAS', abbrev: 'JAS', kjv: 'James', bt: 'List św. Jakuba', btAbbrev: 'Jk', aliases: ['Jakuba', 'Jk'] },
  { id: '1PE', abbrev: '1PE', kjv: '1 Peter', bt: 'Pierwszy List św. Piotra', btAbbrev: '1 P', aliases: ['1 Peter', '1 Piotra', '1 P'] },
  { id: '2PE', abbrev: '2PE', kjv: '2 Peter', bt: 'Drugi List św. Piotra', btAbbrev: '2 P', aliases: ['2 Peter', '2 Piotra', '2 P'] },
  { id: '1JN', abbrev: '1JN', kjv: '1 John', bt: 'Pierwszy List św. Jana', btAbbrev: '1 J', aliases: ['1 John', '1 Jana', '1 J'] },
  { id: '2JN', abbrev: '2JN', kjv: '2 John', bt: 'Drugi List św. Jana', btAbbrev: '2 J', aliases: ['2 John', '2 Jana', '2 J'] },
  { id: '3JN', abbrev: '3JN', kjv: '3 John', bt: 'Trzeci List św. Jana', btAbbrev: '3 J', aliases: ['3 John', '3 Jana', '3 J'] },
  { id: 'JUD', abbrev: 'JUD', kjv: 'Jude', bt: 'List św. Judy', btAbbrev: 'Jud', aliases: ['Judy', 'Jud'] },
  { id: 'REV', abbrev: 'REV', kjv: 'Revelation', bt: 'Apokalipsa św. Jana', btAbbrev: 'Ap', aliases: ['Objawienie', 'Apokalipsa', 'Ap'] }
];

const TRANSLATIONS = {
  kjv: {
    id: 'kjv',
    label: 'King James Version (Protestant)',
    shortLabel: 'KJV (Protestant)',
    file: 'bible-kjv.json'
  },
  bt: {
    id: 'bt',
    label: 'Biblia Tysiąclecia (Catholic)',
    shortLabel: 'BT (Catholic)',
    file: 'bible-bt.json'
  },
  nrsv: {
    id: 'nrsv',
    label: 'New Revised Standard Version (Ecumenical / Academic)',
    shortLabel: 'NRSV (Ecumenical)',
    file: 'bible-nrsv.json'
  }
};

function normalizeLookup(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTranslation(id) {
  return TRANSLATIONS[id] || null;
}

function getTranslations() {
  return Object.values(TRANSLATIONS);
}

function getBookMetaById(id) {
  return BOOKS.find(book => book.id === id) || null;
}

function getBookMetaByName(name) {
  const lookup = normalizeLookup(name);
  return BOOKS.find(book => {
    const candidates = [
      book.id,
      book.abbrev,
      book.kjv,
      book.bt,
      book.btAbbrev,
      ...(book.aliases || [])
    ];
    return candidates.some(candidate => normalizeLookup(candidate) === lookup);
  }) || null;
}

module.exports = {
  BOOKS,
  TRANSLATIONS,
  getBookMetaById,
  getBookMetaByName,
  getTranslation,
  getTranslations,
  normalizeLookup
};
