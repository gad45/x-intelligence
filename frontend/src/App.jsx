import React, { useState, useEffect, useMemo } from 'react'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('ai')
  
  // AI Tab State
  const [aiPosts, setAiPosts] = useState([])
  const [aiSelectedPosts, setAiSelectedPosts] = useState(new Set())
  const [aiSearchTerm, setAiSearchTerm] = useState('')
  const [aiFilterPrompt, setAiFilterPrompt] = useState('')
  const [aiFilteredPosts, setAiFilteredPosts] = useState([])
  const [aiSavedPrompts, setAiSavedPrompts] = useState([])
  const [aiBullets, setAiBullets] = useState([])
  const [aiNotes, setAiNotes] = useState('')
  
  // Ecommerce Tab State
  const [ecommercePosts, setEcommercePosts] = useState([])
  const [ecommerceSelectedPosts, setEcommerceSelectedPosts] = useState(new Set())
  const [ecommerceSearchTerm, setEcommerceSearchTerm] = useState('')
  const [ecommerceFilterPrompt, setEcommerceFilterPrompt] = useState('')
  const [ecommerceFilteredPosts, setEcommerceFilteredPosts] = useState([])
  const [ecommerceSavedPrompts, setEcommerceSavedPrompts] = useState([])
  const [ecommerceBullets, setEcommerceBullets] = useState([])
  const [ecommerceNotes, setEcommerceNotes] = useState('')
  
  // Trading Tab State
  const [tradingPosts, setTradingPosts] = useState([])
  const [tradingSelectedPosts, setTradingSelectedPosts] = useState(new Set())
  const [tradingSearchTerm, setTradingSearchTerm] = useState('')
  const [tradingFilterPrompt, setTradingFilterPrompt] = useState('')
  const [tradingFilteredPosts, setTradingFilteredPosts] = useState([])
  const [tradingSavedPrompts, setTradingSavedPrompts] = useState([])
  const [tradingBullets, setTradingBullets] = useState([])
  const [tradingNotes, setTradingNotes] = useState('')
  
  // Investing Tab State
  const [investingPosts, setInvestingPosts] = useState([])
  const [investingSelectedPosts, setInvestingSelectedPosts] = useState(new Set())
  const [investingSearchTerm, setInvestingSearchTerm] = useState('')
  const [investingFilterPrompt, setInvestingFilterPrompt] = useState('')
  const [investingFilteredPosts, setInvestingFilteredPosts] = useState([])
  const [investingSavedPrompts, setInvestingSavedPrompts] = useState([])
  const [investingBullets, setInvestingBullets] = useState([])
  const [investingNotes, setInvestingNotes] = useState('')
  
  // App Building Tab State
  const [appbuildingPosts, setAppbuildingPosts] = useState([])
  const [appbuildingSelectedPosts, setAppbuildingSelectedPosts] = useState(new Set())
  const [appbuildingSearchTerm, setAppbuildingSearchTerm] = useState('')
  const [appbuildingFilterPrompt, setAppbuildingFilterPrompt] = useState('')
  const [appbuildingFilteredPosts, setAppbuildingFilteredPosts] = useState([])
  const [appbuildingSavedPrompts, setAppbuildingSavedPrompts] = useState([])
  const [appbuildingBullets, setAppbuildingBullets] = useState([])
  const [appbuildingNotes, setAppbuildingNotes] = useState('')
  
  // Shared State
  const [loading, setLoading] = useState(false)
  const [agentLoading, setAgentLoading] = useState(false)
  const [error, setError] = useState(null)
  const [newPromptName, setNewPromptName] = useState('')
  const [showAddPrompt, setShowAddPrompt] = useState(false)
  
  // Current tab's state (computed)
  const getTabState = (tab) => {
    switch(tab) {
      case 'ai': return {
        posts: aiPosts, setPosts: setAiPosts,
        selectedPosts: aiSelectedPosts, setSelectedPosts: setAiSelectedPosts,
        searchTerm: aiSearchTerm, setSearchTerm: setAiSearchTerm,
        filterPrompt: aiFilterPrompt, setFilterPrompt: setAiFilterPrompt,
        filteredPosts: aiFilteredPosts, setFilteredPosts: setAiFilteredPosts,
        savedPrompts: aiSavedPrompts, setSavedPrompts: setAiSavedPrompts,
        bullets: aiBullets, setBullets: setAiBullets,
        notes: aiNotes, setNotes: setAiNotes
      }
      case 'ecommerce': return {
        posts: ecommercePosts, setPosts: setEcommercePosts,
        selectedPosts: ecommerceSelectedPosts, setSelectedPosts: setEcommerceSelectedPosts,
        searchTerm: ecommerceSearchTerm, setSearchTerm: setEcommerceSearchTerm,
        filterPrompt: ecommerceFilterPrompt, setFilterPrompt: setEcommerceFilterPrompt,
        filteredPosts: ecommerceFilteredPosts, setFilteredPosts: setEcommerceFilteredPosts,
        savedPrompts: ecommerceSavedPrompts, setSavedPrompts: setEcommerceSavedPrompts,
        bullets: ecommerceBullets, setBullets: setEcommerceBullets,
        notes: ecommerceNotes, setNotes: setEcommerceNotes
      }
      case 'trading': return {
        posts: tradingPosts, setPosts: setTradingPosts,
        selectedPosts: tradingSelectedPosts, setSelectedPosts: setTradingSelectedPosts,
        searchTerm: tradingSearchTerm, setSearchTerm: setTradingSearchTerm,
        filterPrompt: tradingFilterPrompt, setFilterPrompt: setTradingFilterPrompt,
        filteredPosts: tradingFilteredPosts, setFilteredPosts: setTradingFilteredPosts,
        savedPrompts: tradingSavedPrompts, setSavedPrompts: setTradingSavedPrompts,
        bullets: tradingBullets, setBullets: setTradingBullets,
        notes: tradingNotes, setNotes: setTradingNotes
      }
      case 'investing': return {
        posts: investingPosts, setPosts: setInvestingPosts,
        selectedPosts: investingSelectedPosts, setSelectedPosts: setInvestingSelectedPosts,
        searchTerm: investingSearchTerm, setSearchTerm: setInvestingSearchTerm,
        filterPrompt: investingFilterPrompt, setFilterPrompt: setInvestingFilterPrompt,
        filteredPosts: investingFilteredPosts, setFilteredPosts: setInvestingFilteredPosts,
        savedPrompts: investingSavedPrompts, setSavedPrompts: setInvestingSavedPrompts,
        bullets: investingBullets, setBullets: setInvestingBullets,
        notes: investingNotes, setNotes: setInvestingNotes
      }
      case 'appbuilding': return {
        posts: appbuildingPosts, setPosts: setAppbuildingPosts,
        selectedPosts: appbuildingSelectedPosts, setSelectedPosts: setAppbuildingSelectedPosts,
        searchTerm: appbuildingSearchTerm, setSearchTerm: setAppbuildingSearchTerm,
        filterPrompt: appbuildingFilterPrompt, setFilterPrompt: setAppbuildingFilterPrompt,
        filteredPosts: appbuildingFilteredPosts, setFilteredPosts: setAppbuildingFilteredPosts,
        savedPrompts: appbuildingSavedPrompts, setSavedPrompts: setAppbuildingSavedPrompts,
        bullets: appbuildingBullets, setBullets: setAppbuildingBullets,
        notes: appbuildingNotes, setNotes: setAppbuildingNotes
      }
      default: return getTabState('ai')
    }
  }
  
  const currentTab = getTabState(activeTab)
  const posts = currentTab.posts
  const setPosts = currentTab.setPosts
  const selectedPosts = currentTab.selectedPosts
  const setSelectedPosts = currentTab.setSelectedPosts
  const searchTerm = currentTab.searchTerm
  const setSearchTerm = currentTab.setSearchTerm
  const filterPrompt = currentTab.filterPrompt
  const setFilterPrompt = currentTab.setFilterPrompt
  const filteredPosts = currentTab.filteredPosts
  const setFilteredPosts = currentTab.setFilteredPosts
  const savedPrompts = currentTab.savedPrompts
  const setSavedPrompts = currentTab.setSavedPrompts
  const bullets = currentTab.bullets
  const setBullets = currentTab.setBullets
  const notes = currentTab.notes
  const setNotes = currentTab.setNotes

  useEffect(() => {
    fetchPosts()
    loadSavedPrompts()
  }, [activeTab])

  const loadSavedPrompts = () => {
    const storageKey = `x-triage-prompts-${activeTab}`
    const stored = localStorage.getItem(storageKey)
    
    if (stored) {
      try {
        setSavedPrompts(JSON.parse(stored))
      } catch (e) {
        console.error('Failed to load saved prompts:', e)
      }
    } else {
      // Initialize with default prompts based on tab
      const getDefaultPrompts = (tab) => {
        switch(tab) {
          case 'ai':
            return [
              { id: '1', name: 'AI Business Cases', prompt: 'Find posts about AI use cases for businesses and professionals with concrete examples' },
              { id: '2', name: 'Cost-Saving Automation', prompt: 'Show me posts about AI automation that can save businesses time and money' },
              { id: '3', name: 'Future AI Trends', prompt: 'Posts about future AI trends and predictions that professionals should prepare for' },
              { id: '4', name: 'AI Implementation', prompt: 'Find posts about practical AI implementation strategies and real-world results' },
              { id: '5', name: 'Industry Disruption', prompt: 'Show industry-specific AI disruptions with measurable impact and ROI' }
            ]
          case 'ecommerce':
            return [
              { id: '1', name: 'Marketing Strategies', prompt: 'Find posts about effective ecommerce marketing tactics and growth strategies' },
              { id: '2', name: 'Conversion Optimization', prompt: 'Show posts about increasing conversion rates and reducing cart abandonment' },
              { id: '3', name: 'Customer Retention', prompt: 'Posts about building customer loyalty and increasing lifetime value' },
              { id: '4', name: 'Platform Tips', prompt: 'Find practical tips for Shopify, Amazon, or other ecommerce platforms' },
              { id: '5', name: 'Scaling Business', prompt: 'Show strategies for scaling ecommerce operations and managing growth' }
            ]
          case 'trading':
            return [
              { id: '1', name: 'Technical Analysis', prompt: 'Find posts about technical analysis patterns and trading indicators that work' },
              { id: '2', name: 'Risk Management', prompt: 'Show posts about position sizing, stop losses, and risk management strategies' },
              { id: '3', name: 'Market Psychology', prompt: 'Posts about trading psychology, emotional control, and market sentiment' },
              { id: '4', name: 'Strategy Backtesting', prompt: 'Find posts about proven trading strategies with backtested results' },
              { id: '5', name: 'Day Trading Tips', prompt: 'Show practical day trading tips and setups from successful traders' }
            ]
          case 'investing':
            return [
              { id: '1', name: 'Value Investing', prompt: 'Find posts about value investing principles and undervalued opportunities' },
              { id: '2', name: 'Portfolio Strategy', prompt: 'Show posts about portfolio diversification and asset allocation strategies' },
              { id: '3', name: 'Long-term Growth', prompt: 'Posts about long-term investment opportunities and compound growth' },
              { id: '4', name: 'Market Analysis', prompt: 'Find posts about fundamental analysis and market research insights' },
              { id: '5', name: 'Dividend Investing', prompt: 'Show posts about dividend investing and passive income strategies' }
            ]
          case 'appbuilding':
            return [
              { id: '1', name: 'No-Code Tools', prompt: 'Find posts about no-code app building platforms and success stories' },
              { id: '2', name: 'MVP Development', prompt: 'Show posts about building minimum viable products and rapid prototyping' },
              { id: '3', name: 'User Acquisition', prompt: 'Posts about app marketing, user acquisition, and growth strategies' },
              { id: '4', name: 'Monetization', prompt: 'Find posts about app monetization strategies and revenue optimization' },
              { id: '5', name: 'Tech Stack', prompt: 'Show posts about choosing the right technology stack for app development' }
            ]
          default:
            return getDefaultPrompts('ai')
        }
      }
      
      const defaultPrompts = getDefaultPrompts(activeTab)
      
      setSavedPrompts(defaultPrompts)
      localStorage.setItem(storageKey, JSON.stringify(defaultPrompts))
    }
  }

  const fetchPosts = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/posts?type=${activeTab}`)
      if (!response.ok) throw new Error('Failed to fetch posts')
      const data = await response.json()
      
      // Sort posts by date - newest first
      const sortedData = data.sort((a, b) => {
        const dateA = new Date(a.createdAt)
        const dateB = new Date(b.createdAt)
        return dateB - dateA // Newest first
      })
      
      setPosts(sortedData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const searchedPosts = useMemo(() => {
    if (!searchTerm) return posts
    const term = searchTerm.toLowerCase()
    return posts.filter(post => 
      post.authorName.toLowerCase().includes(term) ||
      post.authorHandle.toLowerCase().includes(term) ||
      post.text.toLowerCase().includes(term)
    )
  }, [posts, searchTerm])

  const workingSet = useMemo(() => {
    if (selectedPosts.size === 0) return searchedPosts
    return searchedPosts.filter(post => selectedPosts.has(post.id))
  }, [searchedPosts, selectedPosts])

  const togglePostSelection = (postId) => {
    setSelectedPosts(prev => {
      const newSet = new Set(prev)
      if (newSet.has(postId)) {
        newSet.delete(postId)
      } else {
        newSet.add(postId)
      }
      return newSet
    })
  }

  const selectAll = () => {
    setSelectedPosts(new Set(searchedPosts.map(p => p.id)))
  }

  const clearSelection = () => {
    setSelectedPosts(new Set())
  }

  const savePrompt = () => {
    if (!filterPrompt.trim() || !newPromptName.trim()) return
    
    const newPrompt = {
      id: Date.now().toString(),
      name: newPromptName,
      prompt: filterPrompt
    }
    
    const updated = [...savedPrompts, newPrompt]
    setSavedPrompts(updated)
    localStorage.setItem(`x-triage-prompts-${activeTab}`, JSON.stringify(updated))
    setNewPromptName('')
    setShowAddPrompt(false)
  }

  const loadPrompt = (prompt) => {
    setFilterPrompt(prompt.prompt)
  }

  const deletePrompt = (promptId) => {
    const updated = savedPrompts.filter(p => p.id !== promptId)
    setSavedPrompts(updated)
    localStorage.setItem(`x-triage-prompts-${activeTab}`, JSON.stringify(updated))
  }

  const runFilterAgent = async () => {
    if (!filterPrompt.trim() || workingSet.length === 0) return
    
    setAgentLoading(true)
    setError(null)
    
    try {
      // Send request to backend
      const response = await fetch('/api/filter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ posts: workingSet, filterPrompt })
      })
      
      if (!response.ok) throw new Error('Failed to process filter')
      
      const results = await response.json()
      console.log('✅ Received filtered results:', results.length, 'posts')
      
      // Apply results directly
      setFilteredPosts(results)
      
    } catch (err) {
      setError(err.message)
    } finally {
      setAgentLoading(false)
    }
  }

  const addToEditor = (post) => {
    const bullet = `${post.authorName}: ${post.summary}`
    setBullets(prev => [...prev, bullet])
    setNotes(prev => prev + (prev ? '\n\n' : '') + `[${post.authorName}] ${post.reason}`)
  }

  const removeBullet = (index) => {
    setBullets(prev => prev.filter((_, i) => i !== index))
  }

  const moveBullet = (index, direction) => {
    setBullets(prev => {
      const newBullets = [...prev]
      const targetIndex = index + direction
      if (targetIndex >= 0 && targetIndex < newBullets.length) {
        [newBullets[index], newBullets[targetIndex]] = [newBullets[targetIndex], newBullets[index]]
      }
      return newBullets
    })
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
  }

  const exportMarkdown = () => {
    const content = `# X Triage Brief\n\n## Key Points\n\n${bullets.map(b => `- ${b}`).join('\n')}\n\n## Notes\n\n${notes}`
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `x-triage-${new Date().toISOString().split('T')[0]}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportJSON = () => {
    const data = { bullets, notes, timestamp: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `x-triage-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const highlightEvidence = (text, evidence) => {
    if (!evidence || evidence.length === 0) return text
    
    let result = text
    evidence.forEach(({ text: snippet, label }) => {
      const regex = new RegExp(`(${snippet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
      result = result.replace(regex, `<mark title="${label}">$1</mark>`)
    })
    return result
  }

  return (
    <div className="app">
      <div className="column scraped-posts">
        <h2>Scraped Posts</h2>
        <div className="controls">
          <input
            type="text"
            placeholder="Search posts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-box"
          />
          <button onClick={fetchPosts} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
        <div className="posts-list">
          {error && <div className="error">{error}</div>}
          {searchedPosts.map(post => (
            <div key={post.id} className="post-item">
              <input
                type="checkbox"
                checked={selectedPosts.has(post.id)}
                onChange={() => togglePostSelection(post.id)}
              />
              <div className="post-content">
                <div className="post-header">
                  <strong>{post.authorName}</strong>
                  <span className="handle">{post.authorHandle}</span>
                </div>
                <p className="post-text">{post.text.slice(0, 150)}...</p>
                <div className="post-meta">
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  <a href={post.url} target="_blank" rel="noopener">Open on X →</a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="column workspace">
        <h2>Workspace</h2>
        <textarea
          placeholder="Describe what posts to look for in natural language..."
          value={filterPrompt}
          onChange={(e) => setFilterPrompt(e.target.value)}
          className="filter-prompt"
        />
        <div className="preview">
          <h3>Working Set Preview</h3>
          <p>{workingSet.length} posts selected</p>
          {workingSet.slice(0, 3).map(post => (
            <div key={post.id} className="preview-item">
              {post.authorHandle}: {post.text.slice(0, 50)}...
            </div>
          ))}
          {workingSet.length > 3 && <p>... and {workingSet.length - 3} more</p>}
        </div>
        <div className="workspace-controls">
          <button onClick={runFilterAgent} disabled={agentLoading} className="primary">
            {agentLoading ? 'Processing...' : 'Run Filter Agent'}
          </button>
          <button onClick={selectAll}>Select All</button>
          <button onClick={clearSelection}>Clear Selection</button>
        </div>
        
        <div className="saved-prompts-section">
          <div className="saved-prompts-header">
            <h3>Saved Prompts</h3>
            <button 
              onClick={() => setShowAddPrompt(!showAddPrompt)} 
              className="add-prompt-btn"
              title="Save current prompt"
            >
              {showAddPrompt ? '×' : '+'}
            </button>
          </div>
          
          {showAddPrompt && (
            <div className="add-prompt-form">
              <input
                type="text"
                placeholder="Name this prompt..."
                value={newPromptName}
                onChange={(e) => setNewPromptName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && savePrompt()}
                className="prompt-name-input"
              />
              <button onClick={savePrompt} className="save-btn">Save</button>
            </div>
          )}
          
          <div className="saved-prompts-list">
            {savedPrompts.length === 0 ? (
              <p className="no-prompts">No saved prompts yet</p>
            ) : (
              savedPrompts.map(prompt => (
                <div key={prompt.id} className="saved-prompt-item">
                  <div 
                    className="prompt-content"
                    onClick={() => loadPrompt(prompt)}
                    title={prompt.prompt}
                  >
                    <span className="prompt-name">{prompt.name}</span>
                    <span className="prompt-preview">{prompt.prompt.slice(0, 50)}...</span>
                  </div>
                  <button 
                    onClick={() => deletePrompt(prompt.id)}
                    className="delete-prompt-btn"
                    title="Delete prompt"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="column important-picks">
        <h2>Important Picks</h2>
        <div className="picks-list">
          {filteredPosts.map(post => (
            <div key={post.id} className="pick-card">
              <div className="importance-badge">{post.importance}/5</div>
              <div className="card-header">
                <strong>{post.authorName}</strong>
                <span className="handle">{post.authorHandle}</span>
              </div>
              <div className="post-full-text">{post.fullText}</div>
              <div className="analysis-section">
                <h4>Why This Matters</h4>
                <p className="reason">{post.reason}</p>
              </div>
              <div className="tags">
                {post.tags?.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
              <div className="card-actions">
                <a href={post.url} target="_blank" rel="noopener">Open on X →</a>
                <button onClick={() => addToEditor(post)}>To Editor →</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="column editor">
        <h2>Editor</h2>
        <div className="editor-section">
          <h3>Bullets</h3>
          <div className="bullets-list">
            {bullets.map((bullet, index) => (
              <div key={index} className="bullet-item">
                <span>• {bullet}</span>
                <div className="bullet-controls">
                  <button onClick={() => moveBullet(index, -1)} disabled={index === 0}>↑</button>
                  <button onClick={() => moveBullet(index, 1)} disabled={index === bullets.length - 1}>↓</button>
                  <button onClick={() => removeBullet(index)}>×</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="editor-section">
          <h3>Notes</h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="notes-area"
            placeholder="Additional notes and commentary..."
          />
        </div>
        <div className="editor-controls">
          <button onClick={() => copyToClipboard(bullets.join('\n'))}>Copy Bullets</button>
          <button onClick={() => copyToClipboard(notes)}>Copy Notes</button>
          <button onClick={exportMarkdown}>Export MD</button>
          <button onClick={exportJSON}>Export JSON</button>
        </div>
      </div>
      
      <div className="tab-selector">
        <button 
          className={`tab-button ${activeTab === 'ai' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai')}
        >
          AI Posts
        </button>
        <button 
          className={`tab-button ${activeTab === 'ecommerce' ? 'active' : ''}`}
          onClick={() => setActiveTab('ecommerce')}
        >
          Ecommerce Tips
        </button>
        <button 
          className={`tab-button ${activeTab === 'trading' ? 'active' : ''}`}
          onClick={() => setActiveTab('trading')}
        >
          Trading Advice
        </button>
        <button 
          className={`tab-button ${activeTab === 'investing' ? 'active' : ''}`}
          onClick={() => setActiveTab('investing')}
        >
          Investing Advice
        </button>
        <button 
          className={`tab-button ${activeTab === 'appbuilding' ? 'active' : ''}`}
          onClick={() => setActiveTab('appbuilding')}
        >
          App Building
        </button>
      </div>
    </div>
  )
}

export default App