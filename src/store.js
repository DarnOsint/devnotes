/**
 * devnotes - JSON file-based note storage
 */

const fs = require('fs')
const path = require('path')
const os = require('os')
const { v4: uuidv4 } = require('uuid')

const NOTES_DIR = process.env.DEVNOTES_DIR || path.join(os.homedir(), '.devnotes')
const NOTES_FILE = path.join(NOTES_DIR, 'notes.json')

function ensureDir() {
  if (!fs.existsSync(NOTES_DIR)) {
    fs.mkdirSync(NOTES_DIR, { recursive: true })
  }
}

function loadNotes() {
  ensureDir()
  if (!fs.existsSync(NOTES_FILE)) return []
  try {
    return JSON.parse(fs.readFileSync(NOTES_FILE, 'utf8'))
  } catch {
    return []
  }
}

function saveNotes(notes) {
  ensureDir()
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2))
}

function createNote({ title, content, tags = [] }) {
  const notes = loadNotes()
  const note = {
    id: uuidv4(),
    title: title.trim(),
    content: content.trim(),
    tags: Array.isArray(tags) ? tags.map(t => t.trim().toLowerCase()) : [],
    links: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  notes.push(note)
  saveNotes(notes)
  return note
}

function updateNote(id, updates) {
  const notes = loadNotes()
  const idx = notes.findIndex(n => n.id === id || n.id.startsWith(id))
  if (idx === -1) throw new Error(`Note not found: ${id}`)
  notes[idx] = { ...notes[idx], ...updates, updatedAt: new Date().toISOString() }
  saveNotes(notes)
  return notes[idx]
}

function deleteNote(id) {
  const notes = loadNotes()
  const idx = notes.findIndex(n => n.id === id || n.id.startsWith(id))
  if (idx === -1) throw new Error(`Note not found: ${id}`)
  const [deleted] = notes.splice(idx, 1)
  saveNotes(notes)
  return deleted
}

function getNote(id) {
  const notes = loadNotes()
  const note = notes.find(n => n.id === id || n.id.startsWith(id))
  if (!note) throw new Error(`Note not found: ${id}`)
  return note
}

function listNotes({ tag, limit = 50, sortBy = 'updatedAt' } = {}) {
  let notes = loadNotes()
  if (tag) notes = notes.filter(n => n.tags.includes(tag.toLowerCase()))
  notes.sort((a, b) => new Date(b[sortBy]) - new Date(a[sortBy]))
  return notes.slice(0, limit)
}

function searchNotes(query) {
  const notes = loadNotes()
  const q = query.toLowerCase()
  return notes.filter(n =>
    n.title.toLowerCase().includes(q) ||
    n.content.toLowerCase().includes(q) ||
    n.tags.some(t => t.includes(q))
  )
}

function addTag(id, tag) {
  const note = getNote(id)
  const tags = [...new Set([...note.tags, tag.trim().toLowerCase()])]
  return updateNote(id, { tags })
}

function removeTag(id, tag) {
  const note = getNote(id)
  const tags = note.tags.filter(t => t !== tag.toLowerCase())
  return updateNote(id, { tags })
}

function getAllTags() {
  const notes = loadNotes()
  const tagCounts = {}
  notes.forEach(n => n.tags.forEach(t => {
    tagCounts[t] = (tagCounts[t] || 0) + 1
  }))
  return Object.entries(tagCounts).sort((a, b) => b[1] - a[1])
}

function linkNotes(fromId, toId) {
  const notes = loadNotes()
  const from = notes.find(n => n.id === fromId || n.id.startsWith(fromId))
  const to = notes.find(n => n.id === toId || n.id.startsWith(toId))
  if (!from) throw new Error(`Source note not found: ${fromId}`)
  if (!to) throw new Error(`Target note not found: ${toId}`)
  if (!from.links.includes(to.id)) {
    from.links.push(to.id)
    from.updatedAt = new Date().toISOString()
    saveNotes(notes)
  }
  return { from, to }
}

function exportNote(id) {
  const note = getNote(id)
  const lines = [
    `# ${note.title}`,
    '',
    `> Created: ${new Date(note.createdAt).toLocaleString()}  `,
    `> Updated: ${new Date(note.updatedAt).toLocaleString()}  `,
    note.tags.length ? `> Tags: ${note.tags.map(t => `\`${t}\``).join(', ')}  ` : '',
    '',
    '---',
    '',
    note.content,
  ].filter(l => l !== null)
  return lines.join('\n')
}

module.exports = {
  loadNotes,
  createNote,
  updateNote,
  deleteNote,
  getNote,
  listNotes,
  searchNotes,
  addTag,
  removeTag,
  getAllTags,
  linkNotes,
  exportNote,
  NOTES_DIR,
  NOTES_FILE,
}
