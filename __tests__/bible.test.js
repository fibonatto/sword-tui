const BibleReader = require('../utils/bible');

describe('BibleReader translations', () => {
  test('loads KJV by default with canonical book ids', () => {
    const bible = new BibleReader();
    const books = bible.getBooks();

    expect(bible.translation).toBe('kjv');
    expect(books).toHaveLength(66);
    expect(books[0]).toMatchObject({ id: 'GEN', name: 'Genesis' });
    expect(bible.getVerse('John', 3, 16).text).toContain('God so loved the world');
  });

  test('loads Biblia Tysiąclecia with Polish aliases', () => {
    const bible = new BibleReader('bt');
    const books = bible.getBooks();

    expect(books).toHaveLength(66);
    expect(books[0]).toMatchObject({ id: 'GEN', name: 'Księga Rodzaju' });
    expect(bible.getVerse('Jana', 3, 16).text).toContain('Tak bowiem Bóg umiłował świat');
    expect(bible.getVerse('JHN', 3, 16).text).toContain('Tak bowiem Bóg umiłował świat');
  });

  test('loads Biblia Tysiąclecia Esther as separate chapters and verses', () => {
    const bible = new BibleReader('bt');
    const esther = bible.getBookById('EST');

    expect(esther.chapters.map(chapter => chapter.verses.length)).toEqual([
      22, 23, 15, 17, 14, 14, 10, 17, 32, 3
    ]);
    expect(bible.getVerse('Est', 1, 2).text).toContain('król Aswerus zasiadał');
    expect(bible.getVerse('Est', 10, 3).text).toContain('Żyd Mardocheusz');
  });

  test('strips Greek Esther additions from BT canonical verses', () => {
    const bible = new BibleReader('bt');

    expect(bible.getVerse('Est', 1, 1).text).toBe(
      'A było to za dni Aswerusa; Aswerus ten panował od Indii aż do Etiopii nad stu dwudziestu siedmiu państwami.'
    );
    expect(bible.getVerse('Est', 3, 13).text).not.toMatch(/\[\s*1\s*\]\s*Odpis/);
    expect(bible.getVerse('Est', 4, 17).text).toBe(
      'I poszedł Mardocheusz i uczynił stosownie do tego wszystkiego, co mu poleciła Estera.'
    );
    expect(bible.getVerse('Est', 5, 1).text).toBe(
      'Trzeciego dnia Estera ubrała się po królewsku i weszła do wewnętrznego dziedzińca domu królewskiego, naprzeciw pokojów króla. Król siedział wtedy na królewskim tronie w sali królewskiej naprzeciw bramy wejściowej pałacu.'
    );
    expect(bible.getVerse('Est', 5, 2).text).toBe(
      'A gdy król zobaczył królowę Esterę, stojącą na dziedzińcu, znalazła ona łaskę w oczach jego i wyciągnął król do Estery złote berło, które miał w ręce, i zbliżyła się Estera, i dotknęła się końca berła.'
    );
    expect(bible.getVerse('Est', 8, 12).text).not.toMatch(/\[\s*1\s*\]\s*Odpis/);
    expect(bible.getVerse('Est', 10, 3).text).toBe(
      'Albowiem Żyd Mardocheusz był drugim po królu Aswerusie i wielkim w oczach Żydów, i umiłowanym przez mnóstwo braci swoich. Troszczył się o dobro swego ludu i zabiegał o szczęście całego swojego narodu.'
    );
  });

  test('can switch translations while preserving canonical references', () => {
    const bible = new BibleReader('kjv');
    expect(bible.getVerse('JHN', 3, 16).text).toContain('God so loved the world');

    bible.setTranslation('bt');
    expect(bible.getVerse('JHN', 3, 16).text).toContain('Tak bowiem Bóg umiłował świat');
  });

  test('loads NRSV with apocryphal and deuterocanonical books', () => {
    const bible = new BibleReader('nrsv');
    const books = bible.getBooks();

    expect(books).toHaveLength(82);
    expect(bible.getVerse('JHN', 3, 16).text).toContain('God so loved the world');
    expect(bible.getBook('Tobit')).toMatchObject({ id: 'TOB', name: 'Tobit' });
    expect(bible.getVerse('Tobit', 1, 1).text).toContain('This book tells the story of Tobit');
  });

  test('folds Additions to Esther into Esther and marks NRSV-only content', () => {
    const bible = new BibleReader('nrsv');
    const esther = bible.getBookById('EST');

    expect(bible.getBookById('AES')).toBeNull();
    expect(esther.chapters.map(chapter => chapter.chapter)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16
    ]);
    expect(esther.chapters.find(chapter => chapter.chapter === 11).displayNumber).toBe('11 (NRSV)');
    expect(bible.getVerse('Esther', 11, 1).displayNumber).toBe('1 (NRSV)');
    expect(bible.getBook('Tobit').displayName).toBe('Tobit (NRSV)');
  });
});
