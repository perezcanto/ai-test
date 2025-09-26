import Groq from 'groq-sdk'
import { AIResponse } from '@/types'

class AIService {
  private groq: Groq | null = null
  private apiKey: string = ''
  private useMockAI: boolean = false // Always use real AI
  
  // Groq API key from environment
  private readonly DEFAULT_GROQ_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY || 'YOUR_GROQ_API_KEY_HERE'

  constructor() {
    this.initializeAPI()
  }

  private initializeAPI() {
    // Use the configured API key
    this.apiKey = this.DEFAULT_GROQ_KEY
    this.useMockAI = false
    
    this.groq = new Groq({
      apiKey: this.apiKey,
      dangerouslyAllowBrowser: true
    })
  }

  setAPIKey(apiKey: string) {
    this.apiKey = apiKey
    this.useMockAI = !apiKey || apiKey === 'gsk_YOUR_GROQ_API_KEY_HERE'
    
    if (typeof window !== 'undefined') {
      if (apiKey) {
        localStorage.setItem('ai-api-key', apiKey)
      } else {
        localStorage.removeItem('ai-api-key')
      }
    }
    
    if (this.apiKey && !this.useMockAI) {
      this.groq = new Groq({
        apiKey: this.apiKey,
        dangerouslyAllowBrowser: true
      })
    }
  }

  hasValidAPI(): boolean {
    return !!this.apiKey && !!this.groq
  }


  async summarizeText(text: string): Promise<AIResponse> {
    if (!this.hasValidAPI()) {
      return { success: false, error: 'No API key configured' }
    }

    try {
      const response = await this.groq!.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that creates concise, meaningful summaries of text content. Keep summaries under 100 words and focus on the main points."
          },
          {
            role: "user",
            content: `Please summarize the following text:\n\n${text}`
          }
        ],
        max_tokens: 150,
        temperature: 0.3,
      })

      const summary = response.choices[0]?.message?.content?.trim()
      return { success: true, data: summary }
    } catch (error: any) {
      console.error('AI summarization error:', error)
      return { 
        success: false, 
        error: error.message || 'Failed to generate summary'
      }
    }
  }

  async generateContentSuggestions(title: string, content: string): Promise<AIResponse> {
    if (!this.hasValidAPI()) {
      return { success: false, error: 'No API key configured' }
    }

    try {
      const response = await this.groq!.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a creative writing assistant. Provide 3-5 brief, actionable suggestions to improve or expand the given content. Each suggestion should be one sentence."
          },
          {
            role: "user",
            content: `Title: ${title}\n\nContent: ${content}\n\nPlease provide suggestions to improve this content:`
          }
        ],
        max_tokens: 200,
        temperature: 0.7,
      })

      const suggestions = response.choices[0]?.message?.content?.trim()
      const suggestionList = suggestions?.split('\n').filter(s => s.trim()).map(s => s.replace(/^\d+\.\s*/, '')) || []
      return { success: true, data: suggestionList }
    } catch (error: any) {
      console.error('AI suggestions error:', error)
      return { 
        success: false, 
        error: error.message || 'Failed to generate suggestions'
      }
    }
  }

  async categorizeNote(title: string, content: string): Promise<AIResponse> {
    if (!this.hasValidAPI()) {
      return { success: false, error: 'No API key configured' }
    }

    try {
      const response = await this.groq!.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a classification assistant. Analyze the given note and suggest ONE appropriate category from these options: Work, Personal, Ideas, Research, Learning, Projects, Health, Finance, Travel, or Other. Respond with just the category name."
          },
          {
            role: "user",
            content: `Title: ${title}\n\nContent: ${content}`
          }
        ],
        max_tokens: 10,
        temperature: 0.1,
      })

      const category = response.choices[0]?.message?.content?.trim()
      return { success: true, data: category }
    } catch (error: any) {
      console.error('AI categorization error:', error)
      return { 
        success: false, 
        error: error.message || 'Failed to categorize note'
      }
    }
  }

  async generateTitle(content: string): Promise<AIResponse> {
    if (!this.hasValidAPI()) {
      return { success: false, error: 'No API key configured' }
    }

    try {
      const response = await this.groq!.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a title generator. Create a concise, descriptive title (maximum 60 characters) based on the given content. The title should capture the main topic or theme. Return only the title without quotes or additional text."
          },
          {
            role: "user",
            content: content
          }
        ],
        max_tokens: 20,
        temperature: 0.7,
      })

      const title = response.choices[0]?.message?.content?.trim()
      return { success: true, data: title }
    } catch (error: any) {
      console.error('AI title generation error:', error)
      return { 
        success: false, 
        error: error.message || 'Failed to generate title'
      }
    }
  }

  async checkGrammar(text: string): Promise<AIResponse> {
    if (!this.hasValidAPI()) {
      return { success: false, error: 'No API key configured' }
    }

    try {
      const response = await this.groq!.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a grammar and style checker. Review the text and provide a corrected version if needed. If the text is already correct, respond with 'No corrections needed.' Otherwise, provide only the corrected text without explanations."
          },
          {
            role: "user",
            content: text
          }
        ],
        max_tokens: Math.min(1000, text.length * 2),
        temperature: 0.1,
      })

      const correctedText = response.choices[0]?.message?.content?.trim()
      return { success: true, data: correctedText }
    } catch (error: any) {
      console.error('AI grammar check error:', error)
      return { 
        success: false, 
        error: error.message || 'Failed to check grammar'
      }
    }
  }

  async enhanceSearch(query: string, noteContents: string[]): Promise<AIResponse> {
    if (!this.hasValidAPI()) {
      return { success: false, error: 'No API key configured' }
    }

    try {
      const response = await this.groq!.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a search assistant. Given a search query and a list of note contents, return the indices (0-based) of the most relevant notes in order of relevance. Respond with only comma-separated numbers, e.g., '2,0,5'"
          },
          {
            role: "user",
            content: `Search query: ${query}\n\nNote contents:\n${noteContents.map((content, index) => `${index}: ${content.substring(0, 200)}...`).join('\n\n')}`
          }
        ],
        max_tokens: 100,
        temperature: 0.1,
      })

      const indices = response.choices[0]?.message?.content?.trim()
        .split(',')
        .map(i => parseInt(i.trim()))
        .filter(i => !isNaN(i)) || []
      
      return { success: true, data: indices }
    } catch (error: any) {
      console.error('AI search enhancement error:', error)
      return { 
        success: false, 
        error: error.message || 'Failed to enhance search'
      }
    }
  }
}

export const aiService = new AIService()
