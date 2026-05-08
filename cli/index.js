#!/usr/bin/env node

const { program } = require('commander');
const blessed = require('blessed');
const BibleReader = require('../utils/bible');
const { config, addBookmarkForTranslation, getBookmarks } = require('../utils/config');

let bible;
let translationOverride;

const TRANSLATION_FLAGS = {
  '-kjv': 'kjv',
  '--kjv': 'kjv',
  '-bt': 'bt',
  '--bt': 'bt',
  '-nrsv': 'nrsv',
  '--nrsv': 'nrsv'
};

function normalizeTranslationFlags(args) {
  const normalized = [];

  args.forEach(arg => {
    const translation = TRANSLATION_FLAGS[arg.toLowerCase()];
    if (translation) {
      normalized.push('--translation', translation);
    } else {
      normalized.push(arg);
    }
  });

  return normalized;
}

function getSelectedTranslation() {
  const options = program.opts();
  return options.translation || translationOverride || config.get('translation');
}

function getBible() {
  if (!bible || bible.translation !== getSelectedTranslation()) {
    bible = new BibleReader(getSelectedTranslation());
  }
  return bible;
}

function formatVerse(result) {
  const book = result.bookDisplay || result.book;
  const chapter = result.chapterDisplay || result.chapter;
  const verse = result.verseDisplay || result.verse;
  return `${book} ${chapter}:${verse} - ${result.text}`;
}

// Only load UI in interactive mode to prevent terminal issues
let ui;

// Simple function to display text content without TUI
function displayText(content) {
  console.log('\n' + content + '\n');
}

// Setup CLI commands
program
  .name('bible')
  .description('A riced-out CLI tool for reading the Bible')
  .version('0.1.0')
  .option('-r, --random', 'Display a random verse')
  .option('--kjv', 'Open using King James Version')
  .option('--bt', 'Open using Biblia Tysiąclecia')
  .option('--nrsv', 'Open using New Revised Standard Version')
  .option('-v, --translation <translation>', 'Bible translation to use (kjv, bt, nrsv)');


program
  .command('read')
  .description('Start interactive Bible reader')
  .action(() => {
    try {
      // Load UI only when needed
      const BibleUI = require('../utils/ui');
      ui = new BibleUI();
      startInteractiveBible();
    } catch (error) {
      console.error('Error starting interactive mode:', error.message);
      console.error('If running in a limited terminal, try the command-line commands instead:');
      console.error('  node cli/index.js verse John 3 16');
      console.error('  node cli/index.js chapter Genesis 1');
      console.error('  node cli/index.js search "beginning"');
    }
  });

program
  .command('verse <book> <chapter> <verse>')
  .description('Display a specific verse')
  .action((book, chapter, verse) => {
    const activeBible = getBible();
    const result = activeBible.getVerse(book, chapter, verse);
    const bookData = activeBible.getBook(book);
    const chapterData = activeBible.getChapter(book, chapter);
    if (result) {
      const bookLabel = bookData.displayName || bookData.name;
      const chapterLabel = chapterData.displayNumber || chapter;
      const verseLabel = result.displayNumber || verse;
      console.log(`${bookLabel} ${chapterLabel}:${verseLabel} - ${result.text}`);
    } else {
      console.error('Verse not found');
    }
  });

program
  .command('chapter <book> <chapter>')
  .description('Display a specific chapter')
  .action((book, chapter) => {
    const activeBible = getBible();
    const chapterData = activeBible.getChapter(book, chapter);
    const bookData = activeBible.getBook(book);
    if (chapterData) {
      const bookLabel = bookData.displayName || bookData.name;
      const chapterLabel = chapterData.displayNumber || chapter;
      console.log(`${bookLabel} ${chapterLabel}`);
      chapterData.verses.forEach(verse => {
        console.log(`${verse.displayNumber || verse.verse}. ${verse.text}`);
      });
    } else {
      console.error('Chapter not found');
    }
  });

program
  .command('search <query>')
  .description('Search the Bible')
  .action((query) => {
    const results = getBible().search(query);
    console.log(`Found ${results.length} results for "${query}":`);
    results.forEach(result => {
      console.log(formatVerse(result));
    });
  });

program
  .command('translation [translation]')
  .description('List or set the default Bible translation')
  .action((translation) => {
    const translations = BibleReader.getTranslations();
    if (!translation) {
      const active = config.get('translation');
      translations.forEach(item => {
        const marker = item.id === active ? '*' : ' ';
        console.log(`${marker} ${item.id} - ${item.label}`);
      });
      return;
    }

    if (!translations.some(item => item.id === translation)) {
      console.error(`Invalid translation. Choose from: ${translations.map(item => item.id).join(', ')}`);
      process.exitCode = 1;
      return;
    }

    config.set('translation', translation);
    const chosen = translations.find(item => item.id === translation);
    console.log(`Default translation set to ${chosen.id} - ${chosen.label}`);
  });

program
  .command('bookmark <book> <chapter> <verse> [note]')
  .description('Add a bookmark')
  .action((book, chapter, verse, note) => {
    const activeBible = getBible();
    const bookData = activeBible.getBook(book);
    if (!bookData) {
      console.error('Book not found');
      return;
    }
    addBookmarkForTranslation(activeBible.translation, bookData, parseInt(chapter), parseInt(verse), note);
    console.log(`Bookmark added for ${book} ${chapter}:${verse}`);
  });

program
  .command('bookmarks')
  .description('List all bookmarks')
  .action(() => {
    const bookmarks = getBookmarks();
    console.log('Bookmarks:');
    bookmarks.forEach((bookmark, index) => {
      console.log(`${index + 1}. [${bookmark.translation}] ${bookmark.book} ${bookmark.chapter}:${bookmark.verse}${bookmark.note ? ` - ${bookmark.note}` : ''}`);
    });
  });

program
  .command('theme <theme>')
  .description('Set theme (black-metal, nord, gruvbox, dracula, solarized)')
  .action((theme) => {
    if (['black-metal', 'nord', 'gruvbox', 'dracula', 'solarized'].includes(theme)) {
      config.set('theme', theme);
      console.log(`Theme set to ${theme}`);
    } else {
      console.error('Invalid theme. Choose from: black-metal, nord, gruvbox, dracula, solarized');
    }
  });

// Interactive Bible reader
function startInteractiveBible() {
  bible = new BibleReader(getSelectedTranslation());
  let books = bible.getBooks();
  ui.setTranslations(bible.translation);
  ui.setBooks(books);

  // Track currently selected verse for bookmarking
  let currentSelection = {
    translation: bible.translation,
    bookId: null,
    book: null,
    chapter: null,
    verse: null,
    viewMode: null
  };
  let isSwitchingTranslation = false;
  let isRestoringSelection = false;

  function getBookForTarget(target) {
    return (target.bookId && bible.getBookById(target.bookId)) || bible.getBook(target.book);
  }

  function updateCurrentSelection(book, chapter, verse) {
    currentSelection = {
      translation: bible.translation,
      bookId: book.id,
      book: book.name,
      chapter,
      verse,
      viewMode: verse == null ? 'chapter' : 'verse'
    };
  }

  function getChapterItems(bookData) {
    return bookData.chapters;
  }

  function getVerseItems(chapter) {
    return ['Whole chapter', ...chapter.verses];
  }

  function formatReference(book, chapter, verse) {
    const chapterLabel = chapter.displayNumber || chapter.chapter || chapter;
    if (!verse) {
      return `${book.name} ${chapterLabel}`;
    }
    const verseLabel = verse.displayNumber || verse.verse || verse;
    return `${book.name} ${chapterLabel}:${verseLabel}`;
  }

  // Helper function to navigate to a specific verse and update UI
  function navigateToVerse(target) {
    if (!target) return;

    const bookData = getBookForTarget(target);
    if (!bookData) return;
    const book = books.find(b => b.id === bookData.id);
    const chapter = bookData.chapters.find(c => c.chapter === target.chapter);
    if (!book || !chapter) return;

    // Update book selection
    const bookIndex = books.findIndex(b => b.id === bookData.id);
    if (bookIndex !== -1) {
      isRestoringSelection = true;
      try {
        ui.booksList.select(bookIndex);

        // Update chapters list
        ui.setChapters(getChapterItems(bookData));

        // Update chapter selection
        const chapterIndex = bookData.chapters.findIndex(c => c.chapter === target.chapter);
        if (chapterIndex !== -1) {
          ui.chaptersList.select(chapterIndex);

          // Update verses list
          ui.setVerses(getVerseItems(chapter));

          // Update verse selection
          const verseIndex = chapter.verses.findIndex(v => v.verse === target.verse);
          if (verseIndex !== -1) {
            ui.versesList.select(verseIndex + 1);
          }
        }
      } finally {
        isRestoringSelection = false;
      }

      // Setup handlers
      setupChapterHandler(bookData, book);
      setupVerseHandler(book, chapter);
    }

    // Display the verse
    const verseData = chapter.verses.find(v => v.verse === target.verse);
    ui.contentBox.setContent(`{bold}${formatReference(bookData, chapter, verseData)}{/bold}\n\n${target.text}`);
    ui.contentBox.setScrollPerc(0);
    ui.setStatus(`${bible.getTranslation().shortLabel}: ${formatReference(bookData, chapter, verseData)}`);

    // Update current selection
    updateCurrentSelection(bookData, target.chapter, target.verse);

    ui.render();
  }

  // Helper function to navigate to a chapter and display it fully
  function navigateToChapter(target) {
    if (!target) return;

    const bookData = getBookForTarget(target);
    if (!bookData) return;
    const book = books.find(b => b.id === bookData.id);
    const chapter = bookData.chapters.find(c => c.chapter === target.chapter);
    if (!book || !chapter) return;

    const bookIndex = books.findIndex(b => b.id === bookData.id);
    if (bookIndex !== -1) {
      isRestoringSelection = true;
      try {
        ui.booksList.select(bookIndex);

        ui.setChapters(getChapterItems(bookData));

        const chapterIndex = bookData.chapters.findIndex(c => c.chapter === target.chapter);
        if (chapterIndex !== -1) {
          ui.chaptersList.select(chapterIndex);

          ui.setVerses(getVerseItems(chapter));
          ui.versesList.select(0); // Select "Whole chapter"
        }
      } finally {
        isRestoringSelection = false;
      }

      setupChapterHandler(bookData, book);
      setupVerseHandler(book, chapter);
    }

    ui.displayScripture(book, chapter, chapter.verses);
    ui.setStatus(`${bible.getTranslation().shortLabel}: Reading ${formatReference(bookData, chapter)}`);

    updateCurrentSelection(bookData, target.chapter, null);

    ui.render();
  }

  // Set up next/prev chapter navigation
  ui.setChapterNavigation(
    // Next chapter
    () => {
      if (currentSelection.book && currentSelection.chapter) {
        const next = bible.getNextChapter(currentSelection.book, currentSelection.chapter);
        if (next) {
          navigateToChapter(next);
        } else {
          ui.setStatus('End of Bible');
        }
      } else {
        ui.setStatus('Select a chapter first');
      }
    },
    // Previous chapter
    () => {
      if (currentSelection.book && currentSelection.chapter) {
        const prev = bible.getPrevChapter(currentSelection.book, currentSelection.chapter);
        if (prev) {
          navigateToChapter(prev);
        } else {
          ui.setStatus('Beginning of Bible');
        }
      } else {
        ui.setStatus('Select a chapter first');
      }
    }
  );

  // Set up next/prev navigation
  ui.setNavigation(
    // Next verse
    () => {
      if (currentSelection.book && currentSelection.chapter && currentSelection.verse) {
        const next = bible.getNextVerse(currentSelection.book, currentSelection.chapter, currentSelection.verse);
        if (next) {
          navigateToVerse(next);
        } else {
          ui.setStatus('End of Bible');
        }
      } else {
        ui.setStatus('Select a verse first');
      }
    },
    // Previous verse
    () => {
      if (currentSelection.book && currentSelection.chapter && currentSelection.verse) {
        const prev = bible.getPrevVerse(currentSelection.book, currentSelection.chapter, currentSelection.verse);
        if (prev) {
          navigateToVerse(prev);
        } else {
          ui.setStatus('Beginning of Bible');
        }
      } else {
        ui.setStatus('Select a verse first');
      }
    }
  );

  function switchTranslation(translation, target = currentSelection) {
    try {
      isSwitchingTranslation = true;
      bible.setTranslation(translation);
      config.set('translation', translation);
      books = bible.getBooks();
      ui.setTranslations(bible.translation);
      ui.setBooks(books);
      ui.setChapters([]);
      ui.setVerses([]);

      const book = target && target.bookId ? bible.getBookById(target.bookId) : null;
      if (book && target.chapter) {
        const shouldRestoreVerse = target.viewMode !== 'chapter' && target.verse != null;

        if (shouldRestoreVerse) {
          const verse = bible.getVerse(book.id, target.chapter, target.verse);
          if (verse) {
            navigateToVerse({
              bookId: book.id,
              book: book.name,
              chapter: target.chapter,
              verse: target.verse,
              text: verse.text
            });
            return;
          }
        }

        const chapter = bible.getChapter(book.id, target.chapter);
        if (chapter) {
          navigateToChapter({ bookId: book.id, book: book.name, chapter: target.chapter });
          return;
        }
      }

      currentSelection = {
        translation: bible.translation,
        bookId: null,
        book: null,
        chapter: null,
        verse: null,
        viewMode: null
      };
      ui.setStatus(`Version: ${bible.getTranslation().label}`);
      ui.booksList.focus();
      ui.render();
    } catch (error) {
      ui.setStatus(error.message);
    } finally {
      isSwitchingTranslation = false;
    }
  }

  ui.setTranslationChange((translation) => {
    if (isSwitchingTranslation || translation === bible.translation) {
      return;
    }
    switchTranslation(translation);
  });
  
  // Define event handlers outside to avoid multiple registrations
  // Chapter selection handler: show chapter & prepare verse options (including whole chapter)
  function setupChapterHandler(bookData, selectedBook) {
    ui.chaptersList.removeAllListeners('select');
    ui.chaptersList.on('select', (chapterItem, chapterIndex) => {
      if (isRestoringSelection) return;
      const selectedChapter = bookData.chapters[chapterIndex];
      // Build verse list with an 'All' option at top
      ui.setVerses(getVerseItems(selectedChapter));
      // Display full chapter initially
      ui.displayScripture(selectedBook, selectedChapter, selectedChapter.verses);
      ui.setStatus(`Reading: ${formatReference(selectedBook, selectedChapter)}`);
      updateCurrentSelection(selectedBook, selectedChapter.chapter, null);
      setupVerseHandler(selectedBook, selectedChapter);
      // Focus on verses list after selection
      ui.versesList.focus();
    });
  }
  
  // Verse selection handler: either re-show whole chapter or single verse
  function setupVerseHandler(selectedBook, selectedChapter) {
    ui.versesList.removeAllListeners('select');
    ui.versesList.on('select', (verseItem, verseIndex) => {
      if (isRestoringSelection) return;
      if (verseIndex === 0) {
        // 'All' selected: show entire chapter
        ui.displayScripture(selectedBook, selectedChapter, selectedChapter.verses);
        ui.setStatus(`Reading: ${formatReference(selectedBook, selectedChapter)}`);
        updateCurrentSelection(selectedBook, selectedChapter.chapter, null);
      } else {
        // Specific verse selected (index-1)
        const v = selectedChapter.verses[verseIndex - 1];
        ui.contentBox.setContent(`{bold}${formatReference(selectedBook, selectedChapter, v)}{/bold}\n\n${v.text}`);
        ui.contentBox.setScrollPerc(0); // Reset scroll to top
        ui.setStatus(`Selected: ${formatReference(selectedBook, selectedChapter, v)}`);
        updateCurrentSelection(selectedBook, selectedChapter.chapter, v.verse);
      }
      ui.render();
    });
  }
  
  // Book selection
  ui.booksList.on('select', (item, index) => {
    if (isRestoringSelection) return;
    const selectedBook = books[index];
    const bookData = bible.getBookById(selectedBook.id);
    ui.setChapters(getChapterItems(bookData));
    ui.setStatus(`Selected: ${selectedBook.displayName || selectedBook.name}`);
    
    setupChapterHandler(bookData, selectedBook);
    
    // Focus on chapters list after selection
    ui.chaptersList.focus();
  });
  
  // Search functionality
  ui.screen.key('s', () => {
    if (ui.closeActiveModal('search')) return;
    if (ui.isModalOpen()) return;

    ui.showSearchPrompt((query) => {
      const results = bible.search(query);
      ui.showSearchResults(results, query, (result) => {
        // Navigate to the selected search result
        const bookData = bible.getBookById(result.bookId);
        const book = books.find(b => b.id === result.bookId);
        const chapter = bookData.chapters.find(c => c.chapter === result.chapter);
        const verse = chapter.verses.find(v => v.verse === result.verse);

        // Find the book index and select it in the books list
        const bookIndex = books.findIndex(b => b.id === result.bookId);
        if (bookIndex !== -1) {
          ui.booksList.select(bookIndex);

          // Update chapters list
          ui.setChapters(getChapterItems(bookData));

          // Find and select the chapter
          const chapterIndex = bookData.chapters.findIndex(c => c.chapter === result.chapter);
          if (chapterIndex !== -1) {
            ui.chaptersList.select(chapterIndex);

            // Update verses list with 'Whole chapter' option
            ui.setVerses(getVerseItems(chapter));

            // Find and select the verse (add 1 for 'Whole chapter' offset)
            const verseIndex = chapter.verses.findIndex(v => v.verse === result.verse);
            if (verseIndex !== -1) {
              ui.versesList.select(verseIndex + 1);
            }
          }

          // Setup handlers for the selected book/chapter
          setupChapterHandler(bookData, book);
          setupVerseHandler(book, chapter);
        }

        // Display the search result verse
        if (verse) {
          ui.contentBox.setContent(`{bold}${formatReference(bookData, chapter, verse)}{/bold}\n\n${verse.text}`);
          ui.contentBox.setScrollPerc(0); // Reset scroll to top
          ui.setStatus(`Search result: ${formatReference(bookData, chapter, verse)}`);

          // Update current selection for bookmarking
          updateCurrentSelection(book, result.chapter, result.verse);
        }

        // Restore focus to content box
        ui.contentBox.focus();
        ui.render();
      });
    });
  });
  
  // Bookmark functionality - view and select
  ui.screen.key('b', () => {
    if (ui.closeActiveModal('bookmarks')) return;
    if (ui.isModalOpen()) return;

    const bookmarks = getBookmarks();
    ui.showBookmarks(bookmarks, (bookmark) => {
      if (bookmark.translation && bookmark.translation !== bible.translation) {
        switchTranslation(bookmark.translation, bookmark);
      }
      // Navigate to the selected bookmark
      const bookData = (bookmark.bookId && bible.getBookById(bookmark.bookId)) || bible.getBook(bookmark.book);
      if (!bookData) {
        ui.setStatus('Bookmarked book not found');
        return;
      }
      const book = books.find(b => b.id === bookData.id);
      const chapter = bookData.chapters.find(c => c.chapter === bookmark.chapter);
      if (!chapter) {
        ui.setStatus('Bookmarked chapter not found');
        return;
      }
      const verse = chapter.verses.find(v => v.verse === bookmark.verse);

      // Find the book index and select it in the books list
      const bookIndex = books.findIndex(b => b.id === bookData.id);
      if (bookIndex !== -1) {
        ui.booksList.select(bookIndex);

        // Update chapters list
        ui.setChapters(getChapterItems(bookData));

        // Find and select the chapter
        const chapterIndex = bookData.chapters.findIndex(c => c.chapter === bookmark.chapter);
        if (chapterIndex !== -1) {
          ui.chaptersList.select(chapterIndex);

          // Update verses list with 'Whole chapter' option
          ui.setVerses(getVerseItems(chapter));

          // Find and select the verse (add 1 for 'Whole chapter' offset)
          const verseIndex = chapter.verses.findIndex(v => v.verse === bookmark.verse);
          if (verseIndex !== -1) {
            ui.versesList.select(verseIndex + 1);
          }
        }

        // Setup handlers for the selected book/chapter
        setupChapterHandler(bookData, book);
        setupVerseHandler(book, chapter);
      }

      // Display the bookmarked verse
      if (verse) {
        ui.contentBox.setContent(`{bold}${formatReference(bookData, chapter, verse)}{/bold}\n\n${verse.text}`);
        ui.contentBox.setScrollPerc(0); // Reset scroll to top
        ui.setStatus(`Bookmark: ${bible.getTranslation().shortLabel} ${formatReference(bookData, chapter, verse)}`);

        // Update current selection for bookmarking
        updateCurrentSelection(bookData, bookmark.chapter, bookmark.verse);
      }

      // Restore focus to content box
      ui.contentBox.focus();
      ui.render();
    }, (updatedBookmarks) => {
      // Save updated bookmarks to config
      const { config } = require('../utils/config');
      config.set('bookmarks', updatedBookmarks);
    });
  });

  // Theme picker within UI
  ui.screen.key('t', () => {
    ui.showThemePicker();
  });

  // Random verse functionality
  ui.screen.key('r', () => {
    const randomVerse = bible.getRandomVerse();
    if (randomVerse) {
      // Get the full book data to display it properly
      const bookData = bible.getBookById(randomVerse.bookId);
      const book = books.find(b => b.id === randomVerse.bookId);
      const chapter = bookData.chapters.find(c => c.chapter === randomVerse.chapter);
      const verse = chapter.verses.find(v => v.verse === randomVerse.verse);

      // Find the book index and select it in the books list
      const bookIndex = books.findIndex(b => b.id === randomVerse.bookId);
      if (bookIndex !== -1) {
        ui.booksList.select(bookIndex);

        // Update chapters list
        ui.setChapters(getChapterItems(bookData));

        // Find and select the chapter
        const chapterIndex = bookData.chapters.findIndex(c => c.chapter === randomVerse.chapter);
        if (chapterIndex !== -1) {
          ui.chaptersList.select(chapterIndex);

          // Update verses list with 'Whole chapter' option
          ui.setVerses(getVerseItems(chapter));

          // Find and select the verse (add 1 for 'Whole chapter' offset)
          const verseIndex = chapter.verses.findIndex(v => v.verse === randomVerse.verse);
          if (verseIndex !== -1) {
            ui.versesList.select(verseIndex + 1);
          }
        }

        // Setup handlers for the selected book/chapter
        setupChapterHandler(bookData, book);
        setupVerseHandler(book, chapter);
      }

      // Display the random verse
      ui.contentBox.setContent(`{bold}${formatReference(bookData, chapter, verse)}{/bold}\n\n${randomVerse.text}`);
      ui.contentBox.setScrollPerc(0); // Reset scroll to top
      ui.setStatus(`Random verse: ${bible.getTranslation().shortLabel} ${formatReference(bookData, chapter, verse)}`);

      // Update current selection for bookmarking
      updateCurrentSelection(book, randomVerse.chapter, randomVerse.verse);

      ui.render();
    } else {
      ui.setStatus('No random verse found');
    }
  });

  // Add bookmark functionality
  ui.screen.key('a', () => {
    if (currentSelection.book && currentSelection.chapter && currentSelection.verse) {
      // Prompt for optional note
      const notePrompt = blessed.prompt({
        parent: ui.screen,
        border: { type: 'line' },
        height: 'shrink',
        width: 'half',
        top: 'center',
        left: 'center',
        label: ' Add Bookmark Note (optional) ',
        tags: true,
        keys: true,
        vi: true
      });

      notePrompt.input('Enter a note for this bookmark (or leave empty):', '', (err, note) => {
        if (!err) {
          addBookmarkForTranslation(
            bible.translation,
            {
              id: currentSelection.bookId,
              name: currentSelection.book
            },
            currentSelection.chapter,
            currentSelection.verse,
            note || ''
          );
          ui.setStatus(`Bookmark added: ${bible.getTranslation().shortLabel} ${currentSelection.book} ${currentSelection.chapter}:${currentSelection.verse}`);
        } else {
          // Cancelled - restore focus
          ui.contentBox.focus();
        }
        ui.render();
      });
    } else {
      ui.setStatus('No verse selected. Please select a verse first.');
    }
  });

  // Initialize focus
  ui.translationsList.focus();
  ui.render();
}

// Simple demo mode
program
  .command('demo')
  .description('Run a simple demo without TUI')
  .action(() => {
    const activeBible = getBible();
    // Display available books
    const books = activeBible.getBooks();
    displayText('Available Books:');
    books.forEach(book => {
      console.log(`- ${book.abbrev}: ${book.name}`);
    });
    
    // Find a book that exists in the data
    const sampleBook = books[0];
    const bookName = sampleBook.name;
    const bookData = activeBible.getBook(bookName);
    
    // Find the first chapter and verse with valid data
    let chapterNum, verseNum, verseText;
    
    // Find the first valid chapter and verse
    for (const chapter of bookData.chapters || []) {
      if (chapter && chapter.verses && chapter.verses.length > 0) {
        for (const verse of chapter.verses) {
          if (verse && verse.text) {
            chapterNum = chapter.chapter;
            verseNum = verse.verse;
            verseText = verse.text;
            break;
          }
        }
        if (chapterNum) break;
      }
    }
    
    // Default values if nothing found
    if (!chapterNum) {
      chapterNum = 1;
      verseNum = 1;
      verseText = "Sample verse text";
    }
    
    // Show a sample verse from the first book
    displayText(`\nSample Verse (${bookName} ${chapterNum}:${verseNum}):`);
    console.log(`${bookName} ${chapterNum}:${verseNum} - ${verseText}`);
    
    // Show search results
    displayText('\nSearch Results for "God":');
    const results = activeBible.search('God');
    results.slice(0, 5).forEach(result => { // Only show first 5 results
      console.log(`${result.book} ${result.chapter}:${result.verse} - ${result.text}`);
    });
  });

const rawArgs = process.argv.slice(2);
const normalizedArgs = normalizeTranslationFlags(rawArgs);
const parsedArgv = [process.argv[0], process.argv[1], ...normalizedArgs];

function readTranslationFromArgs(args) {
  const translationFlagIndex = args.findIndex(arg => arg === '-v' || arg === '--translation');
  if (translationFlagIndex === -1) {
    return null;
  }

  return args[translationFlagIndex + 1] || null;
}

translationOverride = readTranslationFromArgs(normalizedArgs);

// Process CLI arguments
if (normalizedArgs.length === 0 || (normalizedArgs.length === 2 && normalizedArgs[0] === '--translation')) {
  try {
    // Load UI only in interactive mode
    const BibleUI = require('../utils/ui');
    ui = new BibleUI();
    startInteractiveBible();
  } catch (error) {
    console.error('Could not initialize the interactive UI. Try using command line options instead.');
    console.error(`Run 'node cli/index.js --help' to see available commands.`);
    console.error(`Or try 'node cli/index.js demo' to see a simple demo.`);
    console.error('\nError details:', error.message);
  }
} else {
  // Parse commands and options
  if (normalizedArgs.includes('-r') || normalizedArgs.includes('--random')) {
    const translation = translationOverride || config.get('translation');
    bible = new BibleReader(translation);
    const result = bible.getRandomVerse();
    if (result) {
      console.log(formatVerse(result));
    } else {
      console.error('No verse found');
    }
    process.exit(0);
  }

  program.parse(parsedArgv);
  const opts = program.opts();
  // Handle random verse flag
  if (opts.random) {
    const result = getBible().getRandomVerse();
    if (result) {
      console.log(formatVerse(result));
    } else {
      console.error('No verse found');
    }
    process.exit(0);
  }
}
