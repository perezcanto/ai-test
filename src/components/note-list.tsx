'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Pin, 
  Calendar, 
  Tag, 
  Hash, 
  MoreVertical, 
  Trash2,
  Edit3,
  Sparkles
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useNotesStore } from '@/store/notes-store'
import { formatDate, truncateText, wordCount } from '@/lib/utils'
import { Note } from '@/types'

interface NoteListProps {
  onNoteSelect: (note: Note) => void
}

export function NoteList({ onNoteSelect }: NoteListProps) {
  const { 
    getFilteredNotes, 
    selectedNote, 
    deleteNote, 
    pinNote, 
    viewMode,
    settings 
  } = useNotesStore()
  
  const notes = getFilteredNotes()

  const handleNoteClick = (note: Note) => {
    onNoteSelect(note)
  }

  const handleDeleteNote = (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this note?')) {
      deleteNote(noteId)
    }
  }

  const handlePinNote = (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation()
    pinNote(noteId)
  }

  if (notes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div className="text-center">
          <Edit3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg mb-2">No notes found</p>
          <p className="text-sm">Create your first note to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`p-4 ${viewMode === 'grid' ? 'grid grid-cols-1 gap-3' : 'space-y-2'}`}>
      <AnimatePresence>
        {notes.map((note) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            whileHover={{ y: -1, scale: 1.01 }}
            transition={{ duration: 0.2 }}
          >
            <Card
              className={`cursor-pointer transition-all duration-300 group hover:shadow-xl hover:shadow-primary/10 border-0 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm ${
                selectedNote?.id === note.id 
                  ? 'ring-2 ring-primary/50 shadow-xl shadow-primary/20 bg-primary/5' 
                  : 'hover:ring-1 hover:ring-primary/30'
              }`}
              onClick={() => handleNoteClick(note)}
            >
              <CardHeader className="pb-3 px-4 pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {note.isPinned && (
                        <div className="p-1 bg-primary/10 rounded-md">
                          <Pin className="h-3 w-3 text-primary" />
                        </div>
                      )}
                      <h3 className="font-semibold truncate text-base group-hover:text-primary transition-colors">
                        {note.title || 'Untitled Note'}
                      </h3>
                    </div>
                    
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(note.updatedAt)}
                      </div>
                      {settings.showWordCount && (
                        <div className="flex items-center gap-1">
                          <span className="w-1 h-1 bg-muted-foreground rounded-full"></span>
                          <span>{wordCount(note.content)} words</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 hover:bg-primary/10"
                      onClick={(e) => handlePinNote(e, note.id)}
                    >
                      <Pin className={`h-3 w-3 ${note.isPinned ? 'text-primary' : 'text-muted-foreground'}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                      onClick={(e) => handleDeleteNote(e, note.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="px-4 pb-4 pt-0">
                {note.content && (
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed overflow-hidden" style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {truncateText(note.content, 150)}
                  </p>
                )}
                
                {!note.content && (
                  <p className="text-sm text-muted-foreground/60 mb-3 italic">
                    No content yet...
                  </p>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {note.category && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                        <Hash className="h-3 w-3" />
                        {note.category}
                      </span>
                    )}
                    
                    {note.tags.length > 0 && (
                      <div className="flex items-center gap-1">
                        <div className="flex gap-1">
                          {note.tags.slice(0, 2).map(tag => (
                            <span key={tag} className="px-2 py-1 bg-muted/50 text-muted-foreground rounded-full text-xs">
                              {tag}
                            </span>
                          ))}
                          {note.tags.length > 2 && (
                            <span className="px-2 py-1 bg-muted/50 text-muted-foreground rounded-full text-xs">
                              +{note.tags.length - 2}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {note.summary && (
                      <div className="p-1 bg-primary/10 rounded-md" title="AI Summary available">
                        <Sparkles className="h-3 w-3 text-primary" />
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
