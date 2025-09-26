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
import { LoadingScreen } from '@/components/ui/loading-screen'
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
  const [isInitialLoading, setIsInitialLoading] = useState(true)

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

  // Handle initial loading
  useEffect(() => {
    if (!isLoading) {
      // Add a small delay to show the loading screen for a better UX
      const timer = setTimeout(() => {
        setIsInitialLoading(false)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [isLoading])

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

  if (isLoading || isInitialLoading) {
    return <LoadingScreen message="Loading your notes..." />
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-background">
        {/* Sidebar */}
        <motion.div
          initial={false}
    
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="max-w-lg overflow-hidden border-r shadow-lg bg-card/50 backdrop-blur-sm"
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <Brain className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-transparent bg-gradient-to-r from-primary to-primary/70 bg-clip-text">
                      AI Notes application
                    </h1>
                  </div>
                </div>
                <SettingsDialog />
              </div>
              
              <Button onClick={handleCreateNote} className="w-full mb-4 transition-all duration-300 border shadow-lg border-primary/10 h-11 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary hover:shadow-xl">
                <Plus className="w-4 h-4 mr-2" />
                New Note
              </Button>
              
              <SearchBar />
            </div>

            {/* Notes List */}
            <div className="flex-1 overflow-auto">
              <NoteList onNoteSelect={handleNoteSelect} />
            </div>

            {/* Footer */}
            <div className="p-4 text-center border-t bg-muted/20">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-muted/50">
                  <FileText className="w-3 h-3" />
                  <span className="font-medium">{notes.length}</span>
                  <span>notes</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex flex-col flex-1">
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
          <div className="flex items-center justify-center flex-1 max-w-lg border-l border-primary/10 bg-gradient-to-br from-background via-background to-primary/5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="px-8 text-center"
            >
              <div className="relative mb-8">
                <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl"></div>
                <Brain className="relative w-32 h-32 mx-auto text-primary drop-shadow-2xl" />
              </div>
              
              <h2 className="mb-6 text-3xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text">
                Welcome to AI Notes
              </h2>
              
              <p className="max-w-xl mx-auto mb-12 text-base leading-relaxed text-muted-foreground">
                A sophisticated note-taking app powered by AI. Create, organize, and enhance your notes with intelligent features.
              </p>
              
              <div className="space-y-8">
                <Button 
                  onClick={handleCreateNote} 
                  size="lg" 
                  className="px-8 text-lg transition-all duration-500 transform border shadow-2xl h-14 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary hover:shadow-3xl border-primary/10 "
                >
                  <Plus className="w-6 h-6 mr-3" />
                  Create Your First Note
                </Button>
                
             
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}
