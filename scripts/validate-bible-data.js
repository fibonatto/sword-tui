#!/usr/bin/env node

const BibleReader = require('../utils/bible');
const { BOOKS } = require('../utils/translations');

function validateTranslation(translation) {
  const bible = new BibleReader(translation);
  const books = bible.getBooks();
  const errors = [];

  if (translation !== 'nrsv' && books.length !== BOOKS.length) {
    errors.push(`${translation}: expected ${BOOKS.length} books, got ${books.length}`);
  }

  BOOKS.forEach(expected => {
    if (!books.some(book => book.id === expected.id)) {
      errors.push(`${translation}: missing canonical book ${expected.id}`);
    }
  });

  books.forEach((book) => {
    const bookData = bible.getBookById(book.id);
    if (!bookData || !bookData.chapters || bookData.chapters.length === 0) {
      if (translation !== 'nrsv') {
        errors.push(`${translation}: ${book.id} has no chapters`);
      }
      return;
    }

    bookData.chapters.forEach(chapter => {
      if (!Number.isInteger(chapter.chapter) || chapter.chapter < 1) {
        errors.push(`${translation}: ${book.id} has invalid chapter ${chapter.chapter}`);
      }
      if (!Array.isArray(chapter.verses) || chapter.verses.length === 0) {
        errors.push(`${translation}: ${book.id} ${chapter.chapter} has no verses`);
      }
      chapter.verses.forEach(verse => {
        if (!Number.isInteger(verse.verse) || verse.verse < 1) {
          errors.push(`${translation}: ${book.id} ${chapter.chapter} has invalid verse ${verse.verse}`);
        }
        if (!verse.text || typeof verse.text !== 'string') {
          errors.push(`${translation}: ${book.id} ${chapter.chapter}:${verse.verse} has empty text`);
        }
      });
    });

  });

  return errors;
}

const errors = ['kjv', 'bt', 'nrsv'].flatMap(validateTranslation);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log('Bible data validation passed');
