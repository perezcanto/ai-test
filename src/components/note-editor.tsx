'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { 
  Save, 
  Sparkles, 
  Tag, 
  Pin, 
  PinOff, 
  BookOpen, 
  CheckCircle,
  Loader2,
  Lightbulb,
  Hash
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { useNotesStore } from '@/store/notes-store'
import { aiService } from '@/lib/ai-service'
import { debounce, wordCount, readingTime } from '@/lib/utils'
import { Note } from '@/types'

interface NoteEditorProps {
  note: Note | null
  onClose?: () => void
}

export function NoteEditor({ note, onClose }: NoteEditorProps) {
  const { updateNote, settings } = useNotesStore()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [loadingAction, setLoadingAction] = useState<string>('')
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [aiStatus, setAiStatus] = useState<string>('')

  // Auto-save functionality
  const debouncedSave = useCallback(
    debounce((noteId: string, updates: Partial<Note>) => {
      updateNote(noteId, updates)
      setLastSaved(new Date())
    }, settings.autoSaveInterval),
    [updateNote, settings.autoSaveInterval]
  )

  useEffect(() => {
    if (note) {
      setTitle(note.title)
      setContent(note.content)
      setTags(note.tags)
      setLastSaved(note.updatedAt)
    } else {
      setTitle('')
      setContent('')
      setTags([])
      setLastSaved(null)
    }
  }, [note])

  useEffect(() => {
    if (note && settings.autoSave && (title !== note.title || content !== note.content)) {
      debouncedSave(note.id, { title, content })
    }
  }, [title, content, note, settings.autoSave, debouncedSave])

  const handleSave = () => {
    if (!note) return
    updateNote(note.id, { title, content, tags })
    setLastSaved(new Date())
  }

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTag.trim()) {
      e.preventDefault()
      const tag = newTag.trim()
      if (!tags.includes(tag)) {
        const newTags = [...tags, tag]
        setTags(newTags)
        if (note) {
          updateNote(note.id, { tags: newTags })
        }
      }
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove)
    setTags(newTags)
    if (note) {
      updateNote(note.id, { tags: newTags })
    }
  }

  const handlePinToggle = () => {
    if (!note) return
    updateNote(note.id, { isPinned: !note.isPinned })
  }

  const generateAISummary = async () => {
    if (!note || !content.trim()) return
    setIsLoading(true)
    setLoadingAction('Generating AI summary...')
    setAiStatus('Analyzing content with advanced language models')
    
    try {
      const response = await aiService.summarizeText(content)
      if (response.success) {
        updateNote(note.id, { 
          summary: response.data,
          aiGenerated: { ...note.aiGenerated, summary: response.data }
        })
        setAiStatus('Summary generated successfully!')
        setTimeout(() => setAiStatus(''), 3000)
      }
    } catch (error) {
      console.error('Failed to generate summary:', error)
      setAiStatus('Failed to generate summary. Please try again.')
      setTimeout(() => setAiStatus(''), 3000)
    } finally {
      setIsLoading(false)
      setLoadingAction('')
    }
  }

  const generateContentSuggestions = async () => {
    if (!note || !content.trim()) return
    setIsLoading(true)
    setLoadingAction('Generating content suggestions...')
    setAiStatus('AI is analyzing your content for improvement opportunities')
    
    try {
      const response = await aiService.generateContentSuggestions(title, content)
      if (response.success) {
        setAiSuggestions(response.data)
        setShowSuggestions(true)
        setAiStatus('Content suggestions ready!')
        setTimeout(() => setAiStatus(''), 3000)
      }
    } catch (error) {
      console.error('Failed to generate suggestions:', error)
      setAiStatus('Failed to generate suggestions. Please try again.')
      setTimeout(() => setAiStatus(''), 3000)
    } finally {
      setIsLoading(false)
      setLoadingAction('')
    }
  }

  const categorizeNote = async () => {
    if (!note || !content.trim()) return
    setIsLoading(true)
    setLoadingAction('Categorizing note...')
    setAiStatus('AI is analyzing your content to determine the best category')
    
    try {
      const response = await aiService.categorizeNote(title, content)
      if (response.success) {
        updateNote(note.id, { category: response.data })
        setAiStatus(`Note categorized as: ${response.data}`)
        setTimeout(() => setAiStatus(''), 3000)
      }
    } catch (error) {
      console.error('Failed to categorize note:', error)
      setAiStatus('Failed to categorize note. Please try again.')
      setTimeout(() => setAiStatus(''), 3000)
    } finally {
      setIsLoading(false)
      setLoadingAction('')
    }
  }

  const checkGrammar = async () => {
    if (!note || !content.trim()) return
    setIsLoading(true)
    setLoadingAction('Checking grammar...')
    setAiStatus('AI is reviewing your text for grammar and style improvements')
    
    try {
      const response = await aiService.checkGrammar(content)
      if (response.success) {
        if (response.data !== 'No corrections needed.') {
          setContent(response.data)
          updateNote(note.id, { 
            content: response.data,
            aiGenerated: { ...note.aiGenerated, grammarChecked: true }
          })
          setAiStatus('Grammar corrections applied!')
        } else {
          setAiStatus('No corrections needed - your grammar is excellent!')
        }
        setTimeout(() => setAiStatus(''), 3000)
      }
    } catch (error) {
      console.error('Failed to check grammar:', error)
      setAiStatus('Failed to check grammar. Please try again.')
      setTimeout(() => setAiStatus(''), 3000)
    } finally {
      setIsLoading(false)
      setLoadingAction('')
    }
  }

  if (!note) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <div className="text-center">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Select a note to start editing</p>
        </div>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="h-full flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title..."
              className="text-lg font-semibold border-none bg-transparent px-0 focus-visible:ring-0"
            />
            {note.isPinned && <Pin className="h-4 w-4 text-primary" />}
          </div>
          
          <div className="flex items-center gap-2">
            {lastSaved && (
              <span className="text-xs text-muted-foreground">
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
            
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handlePinToggle}
                  className={note.isPinned ? 'text-primary' : ''}
                >
                  {note.isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {note.isPinned ? 'Unpin note' : 'Pin note'}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleSave}>
                  <Save className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Save note</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* AI Tools */}
        <div className="p-4 border-b bg-gradient-to-r from-muted/20 to-transparent">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={generateAISummary}
                disabled={isLoading || !aiService.hasValidAPI()}
                className="hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
              >
                {isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Summary
              </Button>
            </TooltipTrigger>
            <TooltipContent>Generate AI summary</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={generateContentSuggestions}
                disabled={isLoading || !aiService.hasValidAPI()}
                className="hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
              >
                <Lightbulb className="h-4 w-4" />
                Suggestions
              </Button>
            </TooltipTrigger>
            <TooltipContent>Get content suggestions</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={categorizeNote}
                disabled={isLoading || !aiService.hasValidAPI()}
                className="hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
              >
                <Hash className="h-4 w-4" />
                Categorize
              </Button>
            </TooltipTrigger>
            <TooltipContent>Auto-categorize note</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={checkGrammar}
                disabled={isLoading || !aiService.hasValidAPI()}
                className="hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
              >
                <CheckCircle className="h-4 w-4" />
                Grammar
              </Button>
            </TooltipTrigger>
            <TooltipContent>Check grammar</TooltipContent>
          </Tooltip>
            </div>
            
            {/* AI Status Indicator */}
            {(isLoading || aiStatus) && (
              <div className="flex items-center gap-2 text-sm">
                {isLoading && <LoadingSpinner size="sm" />}
                <span className={`${isLoading ? 'text-primary' : 'text-green-500'} font-medium`}>
                  {isLoading ? loadingAction : aiStatus}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex gap-4 p-4">
          <div className="flex-1 flex flex-col">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing your note..."
              className="flex-1 resize-none border-none bg-transparent p-0 text-base focus-visible:ring-0"
            />
            
            {/* Stats */}
            {settings.showWordCount && (
              <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                <span>{wordCount(content)} words</span>
                {settings.showReadingTime && (
                  <span>{readingTime(content)} min read</span>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-80 space-y-4">
            {/* Tags */}
            <Card>
              <CardHeader className="pb-3">
                <h3 className="font-medium flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Tags
                </h3>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-xs"
                    >
                      {tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="hover:text-destructive"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Add tag..."
                  className="text-sm"
                />
              </CardContent>
            </Card>

            {/* Category */}
            {note.category && (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    <span className="font-medium">Category:</span>
                    <span className="text-sm text-muted-foreground">{note.category}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Summary */}
            {note.summary && (
              <Card>
                <CardHeader className="pb-3">
                  <h3 className="font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    AI Summary
                  </h3>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{note.summary}</p>
                </CardContent>
              </Card>
            )}

            {/* AI Suggestions */}
            {showSuggestions && aiSuggestions.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <h3 className="font-medium flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" />
                    Suggestions
                  </h3>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {aiSuggestions.map((suggestion, index) => (
                      <li key={index} className="text-sm text-muted-foreground">
                        • {suggestion}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </TooltipProvider>
  )
}
