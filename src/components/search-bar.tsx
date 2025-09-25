'use client'

import React, { useState, useEffect } from 'react'
import { Search, X, Filter, SortAsc, Grid, List, Sparkles } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useNotesStore } from '@/store/notes-store'
import { debounce } from '@/lib/utils'
import { aiService } from '@/lib/ai-service'

export function SearchBar() {
  const {
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    viewMode,
    setViewMode,
    filterOptions,
    setFilterOptions,
    notes
  } = useNotesStore()

  const [localQuery, setLocalQuery] = useState(searchQuery)
  const [showFilters, setShowFilters] = useState(false)
  const [isAISearching, setIsAISearching] = useState(false)

  // Debounced search
  const debouncedSearch = React.useCallback(
    debounce((query: string) => {
      setSearchQuery(query)
    }, 300),
    [setSearchQuery]
  )

  useEffect(() => {
    debouncedSearch(localQuery)
  }, [localQuery, debouncedSearch])

  const handleClearSearch = () => {
    setLocalQuery('')
    setSearchQuery('')
  }

  const handleAISearch = async () => {
    if (!localQuery.trim() || !aiService.hasValidAPI()) return
    
    setIsAISearching(true)
    try {
      const noteContents = notes.map(note => `${note.title} ${note.content}`)
      const response = await aiService.enhanceSearch(localQuery, noteContents)
      
      if (response.success && response.data.length > 0) {
        // This would ideally reorder the notes based on AI relevance
        // For now, we'll just perform the regular search
        setSearchQuery(localQuery)
      }
    } catch (error) {
      console.error('AI search failed:', error)
    } finally {
      setIsAISearching(false)
    }
  }

  const sortOptions = [
    { value: 'updated', label: 'Last Updated' },
    { value: 'created', label: 'Date Created' },
    { value: 'title', label: 'Title' },
  ]

  return (
    <div className="space-y-4">
      {/* Main Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Search notes..."
            className="pl-10 pr-10"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.shiftKey) {
                handleAISearch()
              }
            }}
          />
          {localQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6"
              onClick={handleClearSearch}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={handleAISearch}
          disabled={!localQuery.trim() || !aiService.hasValidAPI() || isAISearching}
          title="AI-powered search (Shift+Enter)"
        >
          <Sparkles className={`h-4 w-4 ${isAISearching ? 'animate-pulse' : ''}`} />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="h-4 w-4" />
        </Button>

        <div className="flex items-center border rounded-md">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="icon"
            className="rounded-r-none"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="icon"
            className="rounded-l-none"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {/* Sort Options */}
              <div>
                <label className="text-sm font-medium mb-2 block">Sort by</label>
                <div className="flex gap-2">
                  {sortOptions.map((option) => (
                    <Button
                      key={option.value}
                      variant={sortOption === option.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSortOption(option.value as any)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Quick Filters */}
              <div>
                <label className="text-sm font-medium mb-2 block">Quick Filters</label>
                <div className="flex gap-2">
                  <Button
                    variant={filterOptions.isPinned === true ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => 
                      setFilterOptions({ 
                        isPinned: filterOptions.isPinned === true ? undefined : true 
                      })
                    }
                  >
                    Pinned Only
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilterOptions({ 
                      tags: [],
                      category: undefined,
                      isPinned: undefined,
                      dateRange: undefined
                    })}
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>

              {/* Active Filters Display */}
              {(filterOptions.tags.length > 0 || filterOptions.category || filterOptions.isPinned !== undefined) && (
                <div>
                  <label className="text-sm font-medium mb-2 block">Active Filters</label>
                  <div className="flex flex-wrap gap-2">
                    {filterOptions.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs"
                      >
                        #{tag}
                        <button
                          onClick={() => setFilterOptions({
                            tags: filterOptions.tags.filter(t => t !== tag)
                          })}
                          className="hover:text-primary/70"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    
                    {filterOptions.category && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-xs">
                        Category: {filterOptions.category}
                        <button
                          onClick={() => setFilterOptions({ category: undefined })}
                          className="hover:text-secondary-foreground/70"
                        >
                          ×
                        </button>
                      </span>
                    )}
                    
                    {filterOptions.isPinned === true && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-accent text-accent-foreground rounded-md text-xs">
                        Pinned
                        <button
                          onClick={() => setFilterOptions({ isPinned: undefined })}
                          className="hover:text-accent-foreground/70"
                        >
                          ×
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Tips */}
      {localQuery && (
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <Sparkles className="h-3 w-3" />
          <span>Tip: Use Shift+Enter for AI-powered search</span>
        </div>
      )}
    </div>
  )
}
