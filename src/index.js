#!/usr/bin/env node
/**
 * devnotes — Terminal-based developer notebook
 */

const { program } = require('commander')
const chalk = require('chalk')
const fs = require('fs')
const path = require('path')
const os = require('os')
const readline = require('readline')
const store = require('./store')
const { renderNote, renderNoteList, renderTagList } = require('./render')
const { version } = require('../package.json')

function ask(prompt) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise(resolve => rl.question(prompt, ans => { rl.close(); resolve(ans) }))
}

async function getEditor() {
  return process.env.EDITOR || process.env.VISUAL || 'nano'
}

async function editInEditor(content = '') {
  const { execSync } = require('child_process')
  const tmpFile = path.join(os.tmpdir(), `devnotes-${Date.now()}.md`)
  fs.writeFileSync(tmpFile, content)
  const editor = await getEditor()
  try {
    execSync(`${editor} "${tmpFile}"`, { stdio: 'inherit' })
    const result = fs.readFileSync(tmpFile, 'utf8')
    fs.unlinkSync(tmpFile)
    return result
  } catch (err) {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile)
    throw err
  }
}

program
  .name('devnotes')
  .description('Terminal-based developer notebook')
  .version(version)

// ─── new ──────────────────────────────────────────────────────────────────────

program.command('new')
  .alias('n')
  .description('Create a new note')
  .argument('[title]', 'Note title')
  .option('-t, --tags <tags>', 'Comma-separated tags')
  .option('-c, --content <content>', 'Note content (inline)')
  .option('-e, --editor', 'Open in $EDITOR')
  .action(async (title, opts) => {
    try {
      const noteTitle = title || await ask('Title: ')
      if (!noteTitle.trim()) { console.log(chalk.red('Title required')); process.exit(1) }

      let content = opts.content || ''
      if (opts.editor || !opts.content) {
        content = await editInEditor(content)
      }

      const tags = opts.tags ? opts.tags.split(',').map(t => t.trim()) : []
      const note = store.createNote({ title: noteTitle, content, tags })

      console.log(chalk.green(`✓ Note created: "${note.title}" (${note.id.slice(0, 8)})`))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

// ─── list ─────────────────────────────────────────────────────────────────────

program.command('list')
  .alias('ls')
  .description('List notes')
  .option('-t, --tag <tag>', 'Filter by tag')
  .option('-n, --limit <n>', 'Max notes to show', '50')
  .option('--sort <field>', 'Sort by (updatedAt|createdAt|title)', 'updatedAt')
  .action((opts) => {
    const notes = store.listNotes({ tag: opts.tag, limit: parseInt(opts.limit), sortBy: opts.sort })
    console.log(renderNoteList(notes))
  })

// ─── view ─────────────────────────────────────────────────────────────────────

program.command('view <id>')
  .alias('v')
  .description('View a note by ID (prefix)')
  .action((id) => {
    try {
      const note = store.getNote(id)
      console.log(renderNote(note))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

// ─── edit ─────────────────────────────────────────────────────────────────────

program.command('edit <id>')
  .alias('e')
  .description('Edit a note')
  .option('--title <title>', 'New title')
  .option('--content <content>', 'New content (inline)')
  .option('--tags <tags>', 'Replace tags (comma-separated)')
  .action(async (id, opts) => {
    try {
      const note = store.getNote(id)
      const updates = {}

      if (opts.title) updates.title = opts.title
      if (opts.tags !== undefined) updates.tags = opts.tags.split(',').map(t => t.trim())

      if (opts.content) {
        updates.content = opts.content
      } else if (!opts.title && !opts.tags) {
        // Open editor if no inline flags
        updates.content = await editInEditor(note.content)
      }

      const updated = store.updateNote(id, updates)
      console.log(chalk.green(`✓ Note updated: "${updated.title}"`))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

// ─── delete ───────────────────────────────────────────────────────────────────

program.command('delete <id>')
  .alias('rm')
  .description('Delete a note')
  .option('-y, --yes', 'Skip confirmation')
  .action(async (id, opts) => {
    try {
      const note = store.getNote(id)
      if (!opts.yes) {
        const ans = await ask(`Delete "${note.title}"? (y/N): `)
        if (ans.toLowerCase() !== 'y') { console.log('Cancelled.'); return }
      }
      store.deleteNote(id)
      console.log(chalk.green(`✓ Note deleted: "${note.title}"`))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

// ─── search ───────────────────────────────────────────────────────────────────

program.command('search <query>')
  .alias('s')
  .description('Search notes by title, content, or tags')
  .action((query) => {
    const results = store.searchNotes(query)
    if (!results.length) {
      console.log(chalk.yellow(`No notes matching "${query}"`))
      return
    }
    console.log(chalk.dim(`Found ${results.length} note(s) matching "${query}"\n`))
    console.log(renderNoteList(results))
  })

// ─── tag ──────────────────────────────────────────────────────────────────────

const tag = program.command('tag').description('Tag management')

tag.command('add <id> <tag>')
  .description('Add a tag to a note')
  .action((id, tagName) => {
    try {
      const note = store.addTag(id, tagName)
      console.log(chalk.green(`✓ Added tag "${tagName}" to "${note.title}"`))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

tag.command('remove <id> <tag>')
  .alias('rm')
  .description('Remove a tag from a note')
  .action((id, tagName) => {
    try {
      const note = store.removeTag(id, tagName)
      console.log(chalk.green(`✓ Removed tag "${tagName}" from "${note.title}"`))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

tag.command('list')
  .alias('ls')
  .description('List all tags with counts')
  .action(() => {
    const tags = store.getAllTags()
    console.log(renderTagList(tags))
  })

// ─── link ─────────────────────────────────────────────────────────────────────

program.command('link <from-id> <to-id>')
  .description('Link two notes together')
  .action((fromId, toId) => {
    try {
      const { from, to } = store.linkNotes(fromId, toId)
      console.log(chalk.green(`✓ Linked "${from.title}" → "${to.title}"`))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

// ─── export ───────────────────────────────────────────────────────────────────

program.command('export <id>')
  .description('Export a note as markdown')
  .option('-o, --output <file>', 'Output file (default: stdout)')
  .action((id, opts) => {
    try {
      const md = store.exportNote(id)
      if (opts.output) {
        fs.writeFileSync(opts.output, md)
        console.log(chalk.green(`✓ Exported to ${opts.output}`))
      } else {
        console.log(md)
      }
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

program.command('export-all')
  .description('Export all notes to a directory')
  .argument('<directory>', 'Output directory')
  .action((dir) => {
    try {
      const notes = store.loadNotes()
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      notes.forEach(note => {
        const md = store.exportNote(note.id)
        const filename = note.title.replace(/[^a-z0-9]/gi, '-').toLowerCase() + '.md'
        fs.writeFileSync(path.join(dir, filename), md)
      })
      console.log(chalk.green(`✓ Exported ${notes.length} notes to ${dir}`))
    } catch (err) {
      console.error(chalk.red('Error:'), err.message)
      process.exit(1)
    }
  })

// ─── info ─────────────────────────────────────────────────────────────────────

program.command('info')
  .description('Show storage info')
  .action(() => {
    const notes = store.loadNotes()
    const tags = store.getAllTags()
    console.log(`\n${chalk.bold('DevNotes Info')}`)
    console.log(`  Notes:    ${chalk.cyan(notes.length)}`)
    console.log(`  Tags:     ${chalk.cyan(tags.length)}`)
    console.log(`  Storage:  ${chalk.dim(store.NOTES_FILE)}`)
    console.log()
  })

program.parse()
