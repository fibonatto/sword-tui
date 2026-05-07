# Bible TUI

A terminal user interface for reading the Bible, with themes, search, and bookmarks.

![demo](https://github.com/user-attachments/assets/beaff202-2f02-4784-9c9a-b1762a5dda1b)

## Installation

```bash
npm install -g bibletui
```

## Usage

```bash
bible
bible -kjv
bible -bt
bible -nrsv
```

## Keybindings

| Key | Action |
|-----|--------|
| `Tab` | Switch panels (Translation, Books, Chapters, Verses) |
| `Enter` | Select item |
| `s` | Search |
| `r` | Random verse |
| `v` | Change Bible version |
| `a` | Add bookmark |
| `b` | View bookmarks |
| `d` | Delete bookmark (in bookmark view) |
| `t` | Change theme |
| `h` | Toggle help |
| `q` | Quit |

## Features

- Navigate translations, books, chapters, and verses with keyboard
- Full-text search across all scripture
- KJV (Protestant), BT (Catholic), and NRSV (Ecumenical / Academic) version selection
- Bookmarks with optional notes
- Multiple themes (nord, gruvbox, dracula, solarized, black-metal)
- Whole chapter or single verse view

## CLI Commands

For quick lookups without entering the TUI:

```bash
bible -r                          # Random verse
bible -kjv                        # Open the TUI with KJV (Protestant) preselected
bible -bt                         # Open the TUI with BT (Catholic) preselected
bible -nrsv                       # Open the TUI with NRSV (Ecumenical) preselected
bible verse John 3 16             # Specific verse
bible chapter Psalms 23           # Full chapter
bible search "In the beginning"   # Search
bible -bt verse Jana 3 16         # Polish Biblia Tysiąclecia verse
bible -v bt verse Jana 3 16       # Polish Biblia Tysiąclecia verse
bible -v nrsv verse John 3 16     # NRSV verse
bible translation                 # List available translations
bible translation bt              # Persist default translation
```

## License

MIT
