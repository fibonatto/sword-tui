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

  test('can switch translations while preserving canonical references', () => {
    const bible = new BibleReader('kjv');
    expect(bible.getVerse('JHN', 3, 16).text).toContain('God so loved the world');

    bible.setTranslation('bt');
    expect(bible.getVerse('JHN', 3, 16).text).toContain('Tak bowiem Bóg umiłował świat');
  });
});
