export interface Note {
  id: string
  title: string
  content: string
  createdAt: Date
  updatedAt: Date
  tags: string[]
  category?: string
  isPinned: boolean
  summary?: string
  aiGenerated?: {
    summary?: string
    suggestions?: string[]
    category?: string
    grammarChecked?: boolean
    suggestionsApplied?: boolean
    titleGenerated?: boolean
  }
}

export interface AIProvider {
  name: string
  apiKey: string
  baseURL?: string
}

export interface AIResponse {
  success: boolean
  data?: any
  error?: string
}

export interface SearchResult {
  note: Note
  relevanceScore: number
  matchedContent: string[]
}

export interface ExportOptions {
  format: 'txt' | 'md' | 'json' | 'pdf'
  includeMetadata: boolean
  selectedNotes?: string[]
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  aiProvider: 'openai' | 'groq' | 'huggingface'
  autoSave: boolean
  autoSaveInterval: number
  showWordCount: boolean
  showReadingTime: boolean
}

export interface AIFeatures {
  summarize: boolean
  suggestions: boolean
  categorization: boolean
  grammarCheck: boolean
  smartSearch: boolean
}

export type SortOption = 'updated' | 'created' | 'title' | 'relevance'
export type ViewMode = 'grid' | 'list'

export interface FilterOptions {
  search: string
  tags: string[]
  category?: string
  dateRange?: {
    start: Date
    end: Date
  }
  isPinned?: boolean
}
