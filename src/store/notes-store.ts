import { create } from 'zustand'
import { Note, FilterOptions, SortOption, ViewMode, AppSettings } from '@/types'
import { storage } from '@/lib/storage'
import { generateId } from '@/lib/utils'

interface NotesState {
  // State
  notes: Note[]
  selectedNote: Note | null
  searchQuery: string
  filterOptions: FilterOptions
  sortOption: SortOption
  viewMode: ViewMode
  settings: AppSettings
  isLoading: boolean
  error: string | null

  // Actions
  loadNotes: () => void
  createNote: (title: string, content?: string) => Note
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void
  selectNote: (note: Note | null) => void
  pinNote: (id: string) => void
  addTag: (id: string, tag: string) => void
  removeTag: (id: string, tag: string) => void
  setCategory: (id: string, category: string) => void
  
  // Search and filter
  setSearchQuery: (query: string) => void
  setFilterOptions: (options: Partial<FilterOptions>) => void
  setSortOption: (option: SortOption) => void
  setViewMode: (mode: ViewMode) => void
  getFilteredNotes: () => Note[]
  
  // Settings
  updateSettings: (updates: Partial<AppSettings>) => void
  
  // Utility
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useNotesStore = create<NotesState>((set, get) => ({
  // Initial state
  notes: [],
  selectedNote: null,
  searchQuery: '',
  filterOptions: {
    search: '',
    tags: [],
  },
  sortOption: 'updated',
  viewMode: 'grid',
  settings: {
    theme: 'dark',
    aiProvider: 'openai',
    autoSave: true,
    autoSaveInterval: 30000,
    showWordCount: true,
    showReadingTime: true,
  },
  isLoading: false,
  error: null,

  // Actions
  loadNotes: () => {
    set({ isLoading: true })
    try {
      const notes = storage.getNotes()
      const settings = storage.getSettings()
      set({ notes, settings, isLoading: false, error: null })
    } catch (error) {
      set({ error: 'Failed to load notes', isLoading: false })
    }
  },

  createNote: (title: string, content = '') => {
    const newNote: Note = {
      id: generateId(),
      title: title || 'Untitled Note',
      content,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: [],
      isPinned: false,
    }
    
    const { notes } = get()
    const updatedNotes = [newNote, ...notes]
    
    set({ notes: updatedNotes, selectedNote: newNote })
    storage.saveNotes(updatedNotes)
    
    return newNote
  },

  updateNote: (id: string, updates: Partial<Note>) => {
    const { notes } = get()
    const updatedNotes = notes.map(note =>
      note.id === id
        ? { ...note, ...updates, updatedAt: new Date() }
        : note
    )
    
    set({ notes: updatedNotes })
    storage.saveNotes(updatedNotes)
    
    // Update selected note if it's the one being updated
    const { selectedNote } = get()
    if (selectedNote?.id === id) {
      const updatedNote = updatedNotes.find(note => note.id === id)
      if (updatedNote) {
        set({ selectedNote: updatedNote })
      }
    }
  },

  deleteNote: (id: string) => {
    const { notes, selectedNote } = get()
    const updatedNotes = notes.filter(note => note.id !== id)
    
    set({ 
      notes: updatedNotes,
      selectedNote: selectedNote?.id === id ? null : selectedNote
    })
    storage.saveNotes(updatedNotes)
  },

  selectNote: (note: Note | null) => {
    set({ selectedNote: note })
  },

  pinNote: (id: string) => {
    const { updateNote } = get()
    const { notes } = get()
    const note = notes.find(n => n.id === id)
    if (note) {
      updateNote(id, { isPinned: !note.isPinned })
    }
  },

  addTag: (id: string, tag: string) => {
    const { notes, updateNote } = get()
    const note = notes.find(n => n.id === id)
    if (note && !note.tags.includes(tag)) {
      updateNote(id, { tags: [...note.tags, tag] })
    }
  },

  removeTag: (id: string, tag: string) => {
    const { notes, updateNote } = get()
    const note = notes.find(n => n.id === id)
    if (note) {
      updateNote(id, { tags: note.tags.filter(t => t !== tag) })
    }
  },

  setCategory: (id: string, category: string) => {
    get().updateNote(id, { category })
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query })
  },

  setFilterOptions: (options: Partial<FilterOptions>) => {
    const { filterOptions } = get()
    set({ filterOptions: { ...filterOptions, ...options } })
  },

  setSortOption: (option: SortOption) => {
    set({ sortOption: option })
  },

  setViewMode: (mode: ViewMode) => {
    set({ viewMode: mode })
  },

  getFilteredNotes: () => {
    const { notes, searchQuery, filterOptions, sortOption } = get()
    
    let filtered = [...notes]
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(note =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tags.some(tag => tag.toLowerCase().includes(query)) ||
        (note.category && note.category.toLowerCase().includes(query))
      )
    }
    
    // Apply tag filter
    if (filterOptions.tags.length > 0) {
      filtered = filtered.filter(note =>
        filterOptions.tags.some(tag => note.tags.includes(tag))
      )
    }
    
    // Apply category filter
    if (filterOptions.category) {
      filtered = filtered.filter(note => note.category === filterOptions.category)
    }
    
    // Apply pinned filter
    if (filterOptions.isPinned !== undefined) {
      filtered = filtered.filter(note => note.isPinned === filterOptions.isPinned)
    }
    
    // Apply date range filter
    if (filterOptions.dateRange) {
      filtered = filtered.filter(note =>
        note.updatedAt >= filterOptions.dateRange!.start &&
        note.updatedAt <= filterOptions.dateRange!.end
      )
    }
    
    // Sort notes
    filtered.sort((a, b) => {
      // Pinned notes always come first
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      
      switch (sortOption) {
        case 'created':
          return b.createdAt.getTime() - a.createdAt.getTime()
        case 'title':
          return a.title.localeCompare(b.title)
        case 'updated':
        default:
          return b.updatedAt.getTime() - a.updatedAt.getTime()
      }
    })
    
    return filtered
  },

  updateSettings: (updates: Partial<AppSettings>) => {
    const { settings } = get()
    const updatedSettings = { ...settings, ...updates }
    set({ settings: updatedSettings })
    storage.saveSettings(updatedSettings)
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading })
  },

  setError: (error: string | null) => {
    set({ error })
  },
}))
