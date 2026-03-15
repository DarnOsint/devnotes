# devnotes

## 💖 Support This Project

If this tool helped you, please consider donating to support continued development:

- **Bitcoin (BTC):** `bc1pzwa89e05x3ym25729tdduc0t77ktpe2xf24mwlw6ryamx3dz6v9q478eul`
- **Solana (SOL):** `DScse4Skd1JpW3sc7RrdMeJdZVkUpXw6X98B28Uv9Gmp`

Every satoshi and lamport counts. Thank you\! 🙏

---

**Terminal-based developer notebook** — create/edit/search notes, tag system, export to markdown, link between notes.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## Installation

```bash
npm install -g devnotes
```

---

## Quick Start

```bash
# Create a note
devnotes new "My first note" --tags "dev,ideas"

# Create a note in your $EDITOR
devnotes new "API Research"

# List notes
devnotes list

# Search
devnotes search "async patterns"

# View a note (use first 8 chars of ID)
devnotes view abc12345

# Edit a note
devnotes edit abc12345

# Export to markdown
devnotes export abc12345 --output note.md
```

---

## Commands

### Notes

```bash
devnotes new [title]                  # Create new note (opens $EDITOR)
devnotes new "Title" --content "..."  # Create with inline content
devnotes new "Title" --tags "go,api"  # Create with tags
devnotes list                         # List all notes
devnotes list --tag docker            # Filter by tag
devnotes list --sort createdAt        # Sort by creation date
devnotes view <id>                    # View full note
devnotes edit <id>                    # Edit note in $EDITOR
devnotes edit <id> --title "New"      # Change title inline
devnotes delete <id>                  # Delete note
devnotes search <query>               # Search title, content, tags
```

### Tags

```bash
devnotes tag add <id> <tag>           # Add a tag
devnotes tag remove <id> <tag>        # Remove a tag
devnotes tag list                     # List all tags with counts
```

### Linking

```bash
devnotes link <from-id> <to-id>       # Link two notes
```

### Export

```bash
devnotes export <id>                  # Print note as markdown
devnotes export <id> -o note.md       # Save to file
devnotes export-all ./notes-backup/   # Export all notes
```

### Info

```bash
devnotes info                         # Show storage location and stats
```

---

## Storage

Notes are stored as JSON at `~/.devnotes/notes.json`.

Override with: `DEVNOTES_DIR=/custom/path devnotes list`

---

## Shortcuts

The `dn` alias is also registered:

```bash
dn new "Quick thought"
dn ls
dn s "kubernetes"
```

---
