/**
 * devnotes - Terminal markdown rendering with chalk
 */

const chalk = require('chalk')

function renderMarkdown(text) {
  if (!text) return ''
  const lines = text.split('\n')
  const rendered = lines.map(line => {
    // Headings
    if (line.startsWith('### ')) return chalk.bold.yellow(line.slice(4))
    if (line.startsWith('## '))  return chalk.bold.cyan(line.slice(3))
    if (line.startsWith('# '))   return chalk.bold.magenta(line.slice(2))

    // Blockquote
    if (line.startsWith('> ')) return chalk.dim('│ ') + chalk.italic(line.slice(2))

    // Code block lines (simple detection)
    if (line.startsWith('    ') || line.startsWith('\t')) {
      return chalk.bgGray.white(line)
    }

    // Horizontal rule
    if (line.match(/^[-*_]{3,}$/)) return chalk.dim('─'.repeat(60))

    // Bold **text**
    line = line.replace(/\*\*(.+?)\*\*/g, (_, t) => chalk.bold(t))
    // Italic *text*
    line = line.replace(/\*(.+?)\*/g, (_, t) => chalk.italic(t))
    // Inline code `code`
    line = line.replace(/`(.+?)`/g, (_, t) => chalk.bgGray.white(` ${t} `))
    // Links [text](url)
    line = line.replace(/\[(.+?)\]\((.+?)\)/g, (_, t, u) => `${chalk.blue.underline(t)} ${chalk.dim(`(${u})`)}`)
    // Bullet
    if (line.match(/^[-*] /)) return chalk.dim('• ') + line.slice(2)
    // Numbered list
    line = line.replace(/^(\d+)\. /, (_, n) => chalk.dim(`${n}. `))

    return line
  })
  return rendered.join('\n')
}

function renderNote(note, { showContent = true } = {}) {
  const lines = []
  lines.push('')
  lines.push(chalk.bold.white(note.title))
  lines.push(chalk.dim(`ID: ${note.id.slice(0, 8)}...  Created: ${new Date(note.createdAt).toLocaleString()}  Updated: ${new Date(note.updatedAt).toLocaleString()}`))

  if (note.tags?.length > 0) {
    const tagStr = note.tags.map(t => chalk.bgBlue.white(` ${t} `)).join(' ')
    lines.push(`Tags: ${tagStr}`)
  }

  if (note.links?.length > 0) {
    lines.push(chalk.dim(`Links: ${note.links.map(id => id.slice(0, 8)).join(', ')}`))
  }

  if (showContent && note.content) {
    lines.push(chalk.dim('─'.repeat(60)))
    lines.push(renderMarkdown(note.content))
  }

  lines.push('')
  return lines.join('\n')
}

function renderNoteList(notes) {
  if (!notes.length) {
    return chalk.yellow('No notes found.')
  }

  const rows = notes.map((note, i) => {
    const num = chalk.dim(`${String(i + 1).padStart(3)}.`)
    const id = chalk.dim(note.id.slice(0, 8))
    const title = chalk.white(note.title.slice(0, 40).padEnd(40))
    const tags = note.tags.slice(0, 3).map(t => chalk.blue(`#${t}`)).join(' ')
    const date = chalk.dim(new Date(note.updatedAt).toLocaleDateString())
    return `${num} ${id}  ${title}  ${tags.padEnd(30)}  ${date}`
  })

  return [
    chalk.dim(`${'  # ID       '}${'Title'.padEnd(42)}${'Tags'.padEnd(32)}Updated`),
    chalk.dim('─'.repeat(100)),
    ...rows,
    '',
    chalk.dim(`${notes.length} note(s)`),
  ].join('\n')
}

function renderTagList(tags) {
  if (!tags.length) return chalk.yellow('No tags found.')
  const rows = tags.map(([tag, count]) => `  ${chalk.blue(`#${tag}`.padEnd(25))} ${chalk.dim(`${count} note${count !== 1 ? 's' : ''}`)}`)
  return [chalk.bold('Tags:'), ...rows].join('\n')
}

module.exports = { renderMarkdown, renderNote, renderNoteList, renderTagList }
