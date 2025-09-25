'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Brain, FileText, Sparkles, Hash, Search, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TooltipProvider } from '@/components/ui/tooltip'
import { SearchBar } from '@/components/search-bar'
import { NoteList } from '@/components/note-list'
import { NoteEditor } from '@/components/note-editor'
import { SettingsDialog } from '@/components/settings-dialog'
import { useNotesStore } from '@/store/notes-store'
import { Note } from '@/types'

export default function Home() {
  const { 
    notes, 
    selectedNote, 
    selectNote, 
    createNote, 
    loadNotes, 
    isLoading 
  } = useNotesStore()
  
  const [isMobile, setIsMobile] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      setShowSidebar(window.innerWidth >= 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleCreateNote = () => {
    const newNote = createNote('New Note')
    selectNote(newNote)
    if (isMobile) {
      setShowSidebar(false)
    }
  }

  const handleNoteSelect = (note: Note) => {
    selectNote(note)
    if (isMobile) {
      setShowSidebar(false)
    }
  }

  const handleBackToList = () => {
    setShowSidebar(true)
    if (isMobile) {
      selectNote(null)
    }
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <Brain className="h-12 w-12 mx-auto mb-4 animate-pulse text-primary" />
          <p>Loading your notes...</p>
        </div>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div className="h-screen flex bg-background">
        {/* Sidebar */}
        <motion.div
          initial={false}
          animate={{
            width: showSidebar ? (isMobile ? '100%' : '420px') : '0px',
            opacity: showSidebar ? 1 : 0
          }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="border-r bg-card/50 backdrop-blur-sm overflow-hidden shadow-lg"
        >
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <Brain className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                      AI Notes
                    </h1>
                    <p className="text-xs text-muted-foreground">Intelligent note-taking</p>
                  </div>
                </div>
                <SettingsDialog />
              </div>
              
              <Button onClick={handleCreateNote} className="w-full mb-4 h-11 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all duration-300">
                <Plus className="h-4 w-4 mr-2" />
                New Note
              </Button>
              
              <SearchBar />
            </div>

            {/* Notes List */}
            <div className="flex-1 overflow-auto">
              <NoteList onNoteSelect={handleNoteSelect} />
            </div>

            {/* Footer */}
            <div className="p-4 border-t bg-muted/20 text-center">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1 px-3 py-1 bg-muted/50 rounded-full">
                  <FileText className="h-3 w-3" />
                  <span className="font-medium">{notes.length}</span>
                  <span>notes</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {isMobile && selectedNote && (
            <div className="p-2 border-b">
              <Button variant="ghost" onClick={handleBackToList}>
                ← Back to Notes
              </Button>
            </div>
          )}
          
          <div className="flex-1">
            <NoteEditor 
              note={selectedNote} 
              onClose={isMobile ? handleBackToList : undefined}
            />
          </div>
        </div>

        {/* Welcome Screen for Desktop */}
        {!isMobile && !selectedNote && (
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="text-center max-w-2xl px-8"
            >
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
                <Brain className="relative h-32 w-32 mx-auto text-primary drop-shadow-2xl" />
              </div>
              
              <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Welcome to AI Notes
              </h2>
              
              <p className="text-xl text-muted-foreground mb-12 max-w-xl mx-auto leading-relaxed">
                A sophisticated note-taking app powered by AI. Create, organize, and enhance your notes with intelligent features.
              </p>
              
              <div className="space-y-8">
                <Button 
                  onClick={handleCreateNote} 
                  size="lg" 
                  className="h-14 px-8 text-lg bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105"
                >
                  <Plus className="h-6 w-6 mr-3" />
                  Create Your First Note
                </Button>
                
                <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto">
                  <div className="flex items-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-primary/10 hover:border-primary/20 transition-colors">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium">AI Summarization</span>
                  </div>
                  
                  <div className="flex items-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-primary/10 hover:border-primary/20 transition-colors">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Hash className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium">Smart Categories</span>
                  </div>
                  
                  <div className="flex items-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-primary/10 hover:border-primary/20 transition-colors">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Search className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium">Intelligent Search</span>
                  </div>
                  
                  <div className="flex items-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-primary/10 hover:border-primary/20 transition-colors">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium">Grammar Check</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}
