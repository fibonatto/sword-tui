const fs = require('fs');
const path = require('path');
const {
  BOOKS,
  getBookMetaById,
  getBookMetaByName,
  getTranslation,
  getTranslations,
  normalizeLookup
} = require('./translations');

class BibleReader {
  constructor(translation = 'kjv') {
    this.setTranslation(translation);
  }

  static getTranslations() {
    return getTranslations();
  }

  getTranslation() {
    return getTranslation(this.translation);
  }

  setTranslation(translation = 'kjv') {
    if (!getTranslation(translation)) {
      throw new Error(`Invalid translation "${translation}". Choose from: ${getTranslations().map(t => t.id).join(', ')}`);
    }
    this.translation = translation;
    this.data = this.loadBibleData(translation);
    this.applyAvailabilityLabels();
    return this.getTranslation();
  }

  loadBibleData(translation) {
    try {
      const translationInfo = getTranslation(translation);
      const dataPath = path.join(__dirname, '..', 'src', 'data', translationInfo.file);
      const rawData = fs.readFileSync(dataPath, 'utf8');
      const bibleData = JSON.parse(rawData);
      
      // Load sample verse if it exists. It is KJV-shaped test/demo data.
      const samplePath = path.join(__dirname, '..', 'src', 'data', 'sample-verse.json');
      if (translation === 'kjv' && fs.existsSync(samplePath)) {
        try {
          const sampleData = JSON.parse(fs.readFileSync(samplePath, 'utf8'));
          
          // Merge the sample verses into the main Bible data
          if (sampleData && sampleData.books) {
            sampleData.books.forEach(sampleBook => {
              // Find if this book exists in the main Bible
              const existingBook = bibleData.books.find(b => 
                b.name.toLowerCase() === sampleBook.name.toLowerCase() || 
                b.abbrev.toLowerCase() === sampleBook.abbrev.toLowerCase()
              );
              
              if (existingBook) {
                // Merge chapters from sample into existing book
                sampleBook.chapters.forEach(sampleChapter => {
                  // Find if this chapter exists in the book
                  const existingChapter = existingBook.chapters.find(c => 
                    c.chapter === sampleChapter.chapter
                  );
                  
                  if (existingChapter) {
                    // Add verses to existing chapter
                    sampleChapter.verses.forEach(sampleVerse => {
                      const existingVerse = existingChapter.verses.find(v => 
                        v.verse === sampleVerse.verse
                      );
                      
                      if (existingVerse) {
                        // Update existing verse
                        existingVerse.text = sampleVerse.text;
                      } else {
                        // Add new verse
                        existingChapter.verses.push(sampleVerse);
                        // Sort verses
                        existingChapter.verses.sort((a, b) => a.verse - b.verse);
                      }
                    });
                  } else {
                    // Add new chapter
                    existingBook.chapters.push(sampleChapter);
                    // Sort chapters
                    existingBook.chapters.sort((a, b) => a.chapter - b.chapter);
                  }
                });
              } else {
                // Add the entire book
                bibleData.books.push(sampleBook);
              }
            });
          }
        } catch (sampleError) {
          console.warn(`Warning: Error loading sample verses: ${sampleError.message}`);
        }
      }
      
      // Normalize any nonstandard JSON shape into proper chapters/verses
      return this.normalizeData(bibleData, translation);
    } catch (error) {
      throw new Error(`Error loading Bible data: ${error.message}`);
    }
  }

  getBooks() {
    return this.data.books.map(book => ({
      id: book.id,
      name: book.name,
      abbrev: book.abbrev,
      aliases: book.aliases || [],
      availabilityLabel: book.availabilityLabel || '',
      displayName: book.displayName || book.name,
      displayAbbrev: book.displayAbbrev || book.abbrev
    }));
  }

  getBook(bookName) {
    const meta = getBookMetaByName(bookName);
    const lookup = normalizeLookup(bookName);
    return this.data.books.find(book => {
      if (meta && book.id === meta.id) return true;
      const candidates = [
        book.id,
        book.name,
        book.abbrev,
        ...(book.aliases || [])
      ];
      return candidates.some(candidate => normalizeLookup(candidate) === lookup);
    });
  }

  getBookById(bookId) {
    return this.data.books.find(book => book.id === bookId) || null;
  }

  getChapter(bookName, chapterNum) {
    const book = this.getBook(bookName);
    if (!book) return null;
    
    return book.chapters.find(c => c.chapter === parseInt(chapterNum));
  }

  getVerse(bookName, chapterNum, verseNum) {
    const chapter = this.getChapter(bookName, chapterNum);
    if (!chapter) return null;
    
    return chapter.verses.find(v => v.verse === parseInt(verseNum));
  }

  search(query) {
    query = query.toLowerCase();
    const results = [];
    
    this.data.books.forEach(book => {
      if (!book.chapters) return;
      
      book.chapters.forEach(chapter => {
        if (!chapter.verses) return;
        
        chapter.verses.forEach(verse => {
          if (!verse || !verse.text) return;
          
          // Make sure text is a string
          const text = String(verse.text);
          
          if (text.toLowerCase().includes(query)) {
            results.push({
              translation: this.translation,
              bookId: book.id,
              book: book.name,
              bookDisplay: book.displayName || book.name,
              chapter: chapter.chapter,
              chapterDisplay: chapter.displayNumber || String(chapter.chapter),
              verse: verse.verse,
              verseDisplay: verse.displayNumber || String(verse.verse),
              text: text
            });
          }
        });
      });
    });
    
    return results;
  }

  /**
   * Return a random verse from the loaded Bible data
   */
  getRandomVerse() {
    const books = this.data.books;
    if (!books || books.length === 0) return null;
    // Pick a random book
    const book = books[Math.floor(Math.random() * books.length)];
    if (!book.chapters || book.chapters.length === 0) return null;
    // Pick a random chapter
    const chapter = book.chapters[Math.floor(Math.random() * book.chapters.length)];
    if (!chapter.verses || chapter.verses.length === 0) return null;
    // Pick a random verse
    const verse = chapter.verses[Math.floor(Math.random() * chapter.verses.length)];
    return {
      book: book.name,
      bookDisplay: book.displayName || book.name,
      bookId: book.id,
      chapter: chapter.chapter,
      chapterDisplay: chapter.displayNumber || String(chapter.chapter),
      verse: verse.verse,
      verseDisplay: verse.displayNumber || String(verse.verse),
      text: verse.text
    };
  }

  /**
   * Get the next verse, wrapping to next chapter/book if needed
   * Returns { book, chapter, verse, text } or null if at the end
   */
  getNextVerse(bookName, chapterNum, verseNum) {
    const book = this.getBook(bookName);
    if (!book) return null;

    const bookIndex = this.data.books.findIndex(b => b.id === book.id);
    const chapter = book.chapters.find(c => c.chapter === parseInt(chapterNum));
    if (!chapter) return null;

    const verseIndex = chapter.verses.findIndex(v => v.verse === parseInt(verseNum));

    // Try next verse in same chapter
    if (verseIndex < chapter.verses.length - 1) {
      const nextVerse = chapter.verses[verseIndex + 1];
      return {
        book: book.name,
        bookId: book.id,
        chapter: chapter.chapter,
        verse: nextVerse.verse,
        text: nextVerse.text
      };
    }

    // Try first verse of next chapter
    const chapterIndex = book.chapters.findIndex(c => c.chapter === chapter.chapter);
    if (chapterIndex < book.chapters.length - 1) {
      const nextChapter = book.chapters[chapterIndex + 1];
      const firstVerse = nextChapter.verses[0];
      return {
        book: book.name,
        bookId: book.id,
        chapter: nextChapter.chapter,
        verse: firstVerse.verse,
        text: firstVerse.text
      };
    }

    // Try first verse of first chapter of next book
    if (bookIndex < this.data.books.length - 1) {
      const nextBook = this.data.books[bookIndex + 1];
      const firstChapter = nextBook.chapters[0];
      const firstVerse = firstChapter.verses[0];
      return {
        book: nextBook.name,
        bookId: nextBook.id,
        chapter: firstChapter.chapter,
        verse: firstVerse.verse,
        text: firstVerse.text
      };
    }

    return null; // At the very end
  }

  /**
   * Get the previous verse, wrapping to previous chapter/book if needed
   * Returns { book, chapter, verse, text } or null if at the beginning
   */
  getPrevVerse(bookName, chapterNum, verseNum) {
    const book = this.getBook(bookName);
    if (!book) return null;

    const bookIndex = this.data.books.findIndex(b => b.id === book.id);
    const chapter = book.chapters.find(c => c.chapter === parseInt(chapterNum));
    if (!chapter) return null;

    const verseIndex = chapter.verses.findIndex(v => v.verse === parseInt(verseNum));

    // Try previous verse in same chapter
    if (verseIndex > 0) {
      const prevVerse = chapter.verses[verseIndex - 1];
      return {
        book: book.name,
        bookId: book.id,
        chapter: chapter.chapter,
        verse: prevVerse.verse,
        text: prevVerse.text
      };
    }

    // Try last verse of previous chapter
    const chapterIndex = book.chapters.findIndex(c => c.chapter === chapter.chapter);
    if (chapterIndex > 0) {
      const prevChapter = book.chapters[chapterIndex - 1];
      const lastVerse = prevChapter.verses[prevChapter.verses.length - 1];
      return {
        book: book.name,
        bookId: book.id,
        chapter: prevChapter.chapter,
        verse: lastVerse.verse,
        text: lastVerse.text
      };
    }

    // Try last verse of last chapter of previous book
    if (bookIndex > 0) {
      const prevBook = this.data.books[bookIndex - 1];
      const lastChapter = prevBook.chapters[prevBook.chapters.length - 1];
      const lastVerse = lastChapter.verses[lastChapter.verses.length - 1];
      return {
        book: prevBook.name,
        bookId: prevBook.id,
        chapter: lastChapter.chapter,
        verse: lastVerse.verse,
        text: lastVerse.text
      };
    }

    return null; // At the very beginning
  }

  /**
   * Get the next chapter, wrapping to the next book if needed
   * Returns { book, chapter, verses } or null if at the end
   */
  getNextChapter(bookName, chapterNum) {
    const book = this.getBook(bookName);
    if (!book) return null;

    const bookIndex = this.data.books.findIndex(b => b.id === book.id);
    const chapterIndex = book.chapters.findIndex(c => c.chapter === parseInt(chapterNum));
    if (chapterIndex === -1) return null;

    // Try next chapter in same book
    if (chapterIndex < book.chapters.length - 1) {
      const nextChapter = book.chapters[chapterIndex + 1];
      return {
        book: book.name,
        bookId: book.id,
        chapter: nextChapter.chapter,
        verses: nextChapter.verses
      };
    }

    // Try first chapter of next book
    if (bookIndex < this.data.books.length - 1) {
      const nextBook = this.data.books[bookIndex + 1];
      const firstChapter = nextBook.chapters[0];
      return {
        book: nextBook.name,
        bookId: nextBook.id,
        chapter: firstChapter.chapter,
        verses: firstChapter.verses
      };
    }

    return null; // At the very end
  }

  /**
   * Get the previous chapter, wrapping to the previous book if needed
   * Returns { book, chapter, verses } or null if at the beginning
   */
  getPrevChapter(bookName, chapterNum) {
    const book = this.getBook(bookName);
    if (!book) return null;

    const bookIndex = this.data.books.findIndex(b => b.id === book.id);
    const chapterIndex = book.chapters.findIndex(c => c.chapter === parseInt(chapterNum));
    if (chapterIndex === -1) return null;

    // Try previous chapter in same book
    if (chapterIndex > 0) {
      const prevChapter = book.chapters[chapterIndex - 1];
      return {
        book: book.name,
        bookId: book.id,
        chapter: prevChapter.chapter,
        verses: prevChapter.verses
      };
    }

    // Try last chapter of previous book
    if (bookIndex > 0) {
      const prevBook = this.data.books[bookIndex - 1];
      const lastChapter = prevBook.chapters[prevBook.chapters.length - 1];
      return {
        book: prevBook.name,
        bookId: prevBook.id,
        chapter: lastChapter.chapter,
        verses: lastChapter.verses
      };
    }

    return null; // At the very beginning
  }

  /**
   * Normalize raw Bible JSON into proper chapters and verses structure
   */
  normalizeData(raw, translation) {
    return BibleReader.normalizeData(raw, translation);
  }

  static normalizeData(raw, translation) {
    if (!raw || !Array.isArray(raw.books)) return raw;
    const originalOrder = new Map(raw.books.map((book, index) => [book, index]));
    raw.books.forEach((book, index) => {
      const meta = book.id ? getBookMetaById(book.id) : (getBookMetaByName(book.name) || BOOKS[index]);
      if (meta) {
        book.id = meta.id;
        book.name = translation === 'bt' ? meta.bt : meta.kjv;
        book.abbrev = translation === 'bt' ? meta.btAbbrev : meta.abbrev;
        book.aliases = Array.from(new Set([
          meta.id,
          meta.abbrev,
          meta.kjv,
          meta.bt,
          meta.btAbbrev,
          ...(meta.aliases || []),
          ...(book.aliases || [])
        ].filter(Boolean)));
      }
      if (!Array.isArray(book.chapters)) return;
      const fixed = [];
      book.chapters.forEach(ch => {
        if (ch.chapter === 0 && book.chapters.length === 1) {
          ch.chapter = 1;
        }
        // Keep well-formed chapters (numeric chapter > 0)
        if (typeof ch.chapter === 'number' && ch.chapter > 0 && Array.isArray(ch.verses)) {
          fixed.push(ch);
        // Detect wrapped chapter object in verse 0
        } else if (Array.isArray(ch.verses) && ch.verses.length > 0
                   && ch.verses[0].text && typeof ch.verses[0].text === 'object'
                   && ch.verses[0].text.chapter && Array.isArray(ch.verses[0].text.verses)) {
          const obj = ch.verses[0].text;
          const verses = obj.verses.map(v => ({ verse: parseInt(v.verse, 10), text: v.text }));
          fixed.push({ chapter: parseInt(obj.chapter, 10), verses });
        }
      });
      // Sort chapters by number
      fixed.sort((a, b) => a.chapter - b.chapter);
      fixed.forEach(chapter => {
        chapter.verses = chapter.verses
          .filter(verse => verse && Number.isFinite(Number(verse.verse)) && verse.text)
          .map(verse => ({ verse: Number(verse.verse), text: String(verse.text).trim() }))
          .sort((a, b) => a.verse - b.verse);
      });
      book.chapters = fixed;
    });
    BibleReader.mergeAdditionsToEsther(raw);
    if (translation === 'bt') {
      BibleReader.normalizeBtEsther(raw);
    }
    raw.books.sort((a, b) => {
      const aIndex = BOOKS.findIndex(book => book.id === a.id);
      const bIndex = BOOKS.findIndex(book => book.id === b.id);
      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      if (aIndex !== -1 || bIndex !== -1) {
        return (originalOrder.get(a) || 0) - (originalOrder.get(b) || 0);
      }
      return (originalOrder.get(a) || 0) - (originalOrder.get(b) || 0);
    });
    return raw;
  }

  static mergeAdditionsToEsther(raw) {
    const esther = raw.books.find(book => book.id === 'EST');
    const additions = raw.books.find(book => book.id === 'AES' || book.abbrev === 'AddEsth');
    if (!additions) return;

    if (esther && Array.isArray(additions.chapters) && additions.chapters.length > 0) {
      additions.chapters.forEach(additionChapter => {
        const existing = esther.chapters.find(chapter => chapter.chapter === additionChapter.chapter);
        if (!existing) {
          esther.chapters.push(additionChapter);
          return;
        }

        const seenVerses = new Set(existing.verses.map(verse => verse.verse));
        additionChapter.verses.forEach(verse => {
          if (!seenVerses.has(verse.verse)) {
            existing.verses.push(verse);
          }
        });
        existing.verses.sort((a, b) => a.verse - b.verse);
      });
      esther.chapters.sort((a, b) => a.chapter - b.chapter);
    }

    raw.books = raw.books.filter(book => book !== additions);
  }

  static normalizeBtEsther(raw) {
    const esther = raw.books.find(book => book.id === 'EST');
    if (!esther) return;

    const getVerse = (chapterNumber, verseNumber) => {
      const chapter = esther.chapters.find(item => item.chapter === chapterNumber);
      return chapter ? chapter.verses.find(item => item.verse === verseNumber) : null;
    };

    const trimAfterAdditionMarker = text => text.split('[1]')[0].trim();
    const trimBeforeParentheticalOne = text => {
      const parts = text.split('(1)');
      return (parts[1] || text).trim();
    };
    const extractLeadingBracketedText = text => {
      const match = text.match(/^\[([^\]]+)\]\s*/);
      return match ? match[1].trim() : text.trim();
    };

    const replacements = new Map([
      ['1:1', trimBeforeParentheticalOne],
      ['3:13', trimAfterAdditionMarker],
      ['4:17', trimAfterAdditionMarker],
      ['5:1', extractLeadingBracketedText],
      ['5:2', extractLeadingBracketedText],
      ['8:12', trimAfterAdditionMarker],
      ['10:3', trimAfterAdditionMarker]
    ]);

    replacements.forEach((cleaner, key) => {
      const [chapterNumber, verseNumber] = key.split(':').map(Number);
      const verse = getVerse(chapterNumber, verseNumber);
      if (verse && verse.text) {
        verse.text = cleaner(verse.text);
      }
    });
  }

  static getAvailability() {
    if (BibleReader.availabilityCache) {
      return BibleReader.availabilityCache;
    }

    const availability = {
      translationCount: getTranslations().length,
      books: new Map(),
      chapters: new Map(),
      verses: new Map()
    };

    getTranslations().forEach(translation => {
      const dataPath = path.join(__dirname, '..', 'src', 'data', translation.file);
      const rawData = fs.readFileSync(dataPath, 'utf8');
      const data = BibleReader.normalizeData(JSON.parse(rawData), translation.id);

      data.books.forEach(book => {
        BibleReader.addAvailability(availability.books, book.id, translation.id);
        book.chapters.forEach(chapter => {
          const chapterKey = `${book.id}:${chapter.chapter}`;
          BibleReader.addAvailability(availability.chapters, chapterKey, translation.id);
          chapter.verses.forEach(verse => {
            BibleReader.addAvailability(availability.verses, `${chapterKey}:${verse.verse}`, translation.id);
          });
        });
      });
    });

    BibleReader.availabilityCache = availability;
    return availability;
  }

  static addAvailability(map, key, translation) {
    if (!map.has(key)) {
      map.set(key, new Set());
    }
    map.get(key).add(translation);
  }

  static formatAvailability(translations, totalTranslations) {
    if (!translations || translations.size === totalTranslations) {
      return '';
    }

    const labels = getTranslations()
      .filter(translation => translations.has(translation.id))
      .map(translation => translation.id.toUpperCase());
    return labels.length ? `(${labels.join(', ')})` : '';
  }

  applyAvailabilityLabels() {
    const availability = BibleReader.getAvailability();

    this.data.books.forEach(book => {
      book.availabilityLabel = BibleReader.formatAvailability(
        availability.books.get(book.id),
        availability.translationCount
      );
      book.displayName = book.availabilityLabel ? `${book.name} ${book.availabilityLabel}` : book.name;
      book.displayAbbrev = book.abbrev;

      book.chapters.forEach(chapter => {
        chapter.availabilityLabel = BibleReader.formatAvailability(
          availability.chapters.get(`${book.id}:${chapter.chapter}`),
          availability.translationCount
        );
        chapter.displayNumber = chapter.availabilityLabel
          ? `${chapter.chapter} ${chapter.availabilityLabel}`
          : String(chapter.chapter);

        chapter.verses.forEach(verse => {
          verse.availabilityLabel = BibleReader.formatAvailability(
            availability.verses.get(`${book.id}:${chapter.chapter}:${verse.verse}`),
            availability.translationCount
          );
          verse.displayNumber = verse.availabilityLabel
            ? `${verse.verse} ${verse.availabilityLabel}`
            : String(verse.verse);
        });
      });
    });
  }
}

module.exports = BibleReader;
