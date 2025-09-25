'use client'

import React, { useState } from 'react'
import { Settings, Key, Download, Upload, Trash2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useNotesStore } from '@/store/notes-store'
import { aiService } from '@/lib/ai-service'
import { storage } from '@/lib/storage'

export function SettingsDialog() {
  const { notes, settings, updateSettings, loadNotes } = useNotesStore()
  const [apiKey, setApiKey] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const handleSaveAPIKey = () => {
    aiService.setAPIKey(apiKey)
    setApiKey('')
  }

  const handleExportNotes = (format: 'json' | 'txt' | 'md') => {
    const exported = storage.exportNotes(notes, format)
    const blob = new Blob([exported], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `notes-export.${format}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportNotes = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const importedNotes = storage.importNotes(content, 'json')
        
        if (importedNotes.length > 0) {
          const existingNotes = storage.getNotes()
          const allNotes = [...importedNotes, ...existingNotes]
          storage.saveNotes(allNotes)
          loadNotes()
          alert(`Successfully imported ${importedNotes.length} notes!`)
        }
      } catch (error) {
        alert('Failed to import notes. Please check the file format.')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to delete all notes and settings? This cannot be undone.')) {
      localStorage.clear()
      loadNotes()
      setIsOpen(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Manage your app preferences and data
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* AI Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                AI Features Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <div className="mt-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <p className="font-medium text-green-400 mb-1 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    Real AI Connected
                  </p>
                  <p className="text-xs">
                    Using Groq's lightning-fast LLaMA 3 model for all AI features including summarization, content suggestions, categorization, and grammar checking.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* App Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>App Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto-save</p>
                  <p className="text-sm text-muted-foreground">
                    Automatically save changes while typing
                  </p>
                </div>
                <Button
                  variant={settings.autoSave ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => updateSettings({ autoSave: !settings.autoSave })}
                >
                  {settings.autoSave ? 'On' : 'Off'}
                </Button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show word count</p>
                  <p className="text-sm text-muted-foreground">
                    Display word count in editor
                  </p>
                </div>
                <Button
                  variant={settings.showWordCount ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => updateSettings({ showWordCount: !settings.showWordCount })}
                >
                  {settings.showWordCount ? 'On' : 'Off'}
                </Button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show reading time</p>
                  <p className="text-sm text-muted-foreground">
                    Display estimated reading time
                  </p>
                </div>
                <Button
                  variant={settings.showReadingTime ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => updateSettings({ showReadingTime: !settings.showReadingTime })}
                >
                  {settings.showReadingTime ? 'On' : 'Off'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Data Management */}
          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-medium mb-2">Export Notes</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportNotes('json')}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    JSON
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportNotes('txt')}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Text
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportNotes('md')}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Markdown
                  </Button>
                </div>
              </div>
              
              <div>
                <p className="font-medium mb-2">Import Notes</p>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportNotes}
                    className="hidden"
                    id="import-file"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('import-file')?.click()}
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    Import JSON
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Only JSON files exported from this app are supported
                </p>
              </div>
              
              <div className="pt-4 border-t">
                <p className="font-medium mb-2 text-destructive">Danger Zone</p>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleClearAllData}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear All Data
                </Button>
                <p className="text-xs text-muted-foreground mt-1">
                  This will permanently delete all notes and settings
                </p>
              </div>
            </CardContent>
          </Card>

          {/* App Info */}
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground space-y-1">
                <p><strong>AI Notes App</strong> v1.0.0</p>
                <p>A sophisticated note-taking app with AI-powered features</p>
                <p>Built with Next.js, TypeScript, and Tailwind CSS</p>
                <p className="pt-2">
                  <strong>Total Notes:</strong> {notes.length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
