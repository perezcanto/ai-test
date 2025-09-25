import { Note, AppSettings } from '@/types'

const NOTES_KEY = 'ai-notes-app-notes'
const SETTINGS_KEY = 'ai-notes-app-settings'

export const storage = {
  // Notes operations
  getNotes(): Note[] {
    if (typeof window === 'undefined') return []
    try {
      const notes = localStorage.getItem(NOTES_KEY)
      if (!notes) return []
      return JSON.parse(notes).map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt),
      }))
    } catch (error) {
      console.error('Error loading notes:', error)
      return []
    }
  },

  saveNotes(notes: Note[]): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
    } catch (error) {
      console.error('Error saving notes:', error)
    }
  },

  addNote(note: Note): void {
    const notes = this.getNotes()
    notes.unshift(note)
    this.saveNotes(notes)
  },

  updateNote(updatedNote: Note): void {
    const notes = this.getNotes()
    const index = notes.findIndex(note => note.id === updatedNote.id)
    if (index !== -1) {
      notes[index] = updatedNote
      this.saveNotes(notes)
    }
  },

  deleteNote(noteId: string): void {
    const notes = this.getNotes()
    const filteredNotes = notes.filter(note => note.id !== noteId)
    this.saveNotes(filteredNotes)
  },

  // Settings operations
  getSettings(): AppSettings {
    if (typeof window === 'undefined') {
      return {
        theme: 'dark',
        aiProvider: 'openai',
        autoSave: true,
        autoSaveInterval: 30000,
        showWordCount: true,
        showReadingTime: true,
      }
    }
    
    try {
      const settings = localStorage.getItem(SETTINGS_KEY)
      if (!settings) {
        return {
          theme: 'dark',
          aiProvider: 'openai',
          autoSave: true,
          autoSaveInterval: 30000,
          showWordCount: true,
          showReadingTime: true,
        }
      }
      return JSON.parse(settings)
    } catch (error) {
      console.error('Error loading settings:', error)
      return {
        theme: 'dark',
        aiProvider: 'openai',
        autoSave: true,
        autoSaveInterval: 30000,
        showWordCount: true,
        showReadingTime: true,
      }
    }
  },

  saveSettings(settings: AppSettings): void {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    } catch (error) {
      console.error('Error saving settings:', error)
    }
  },

  // Export functionality
  exportNotes(notes: Note[], format: 'json' | 'txt' | 'md'): string {
    switch (format) {
      case 'json':
        return JSON.stringify(notes, null, 2)
      case 'txt':
        return notes.map(note => 
          `${note.title}\n${'-'.repeat(note.title.length)}\n${note.content}\n\n`
        ).join('')
      case 'md':
        return notes.map(note => 
          `# ${note.title}\n\n${note.content}\n\n---\n\n`
        ).join('')
      default:
        return JSON.stringify(notes, null, 2)
    }
  },

  // Import functionality
  importNotes(data: string, format: 'json'): Note[] {
    try {
      if (format === 'json') {
        const imported = JSON.parse(data)
        return imported.map((note: any) => ({
          ...note,
          createdAt: new Date(note.createdAt),
          updatedAt: new Date(note.updatedAt),
        }))
      }
      return []
    } catch (error) {
      console.error('Error importing notes:', error)
      return []
    }
  }
}
