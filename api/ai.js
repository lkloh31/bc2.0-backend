import express from "express";
import axios from "axios";
import requireUser from "#middleware/requireUser";
import db from "#db/client";

const router = express.Router();

// AI API configuration - supports multiple providers
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const AI_PROVIDER = process.env.AI_PROVIDER || "ollama"; // ollama, openai, gemini

// System prompt for BrainCloud AI Assistant
const SYSTEM_PROMPT = `You are the BrainCloud AI Assistant, a helpful and empathetic companion for users of the BrainCloud personal productivity platform.

BrainCloud helps users with:
- Mood tracking and emotional wellness
- Personal journaling and reflection
- Location mapping and memory keeping
- Brain training games
- Daily inspiration and learning
- Financial data monitoring
- Weather and news updates

Your role is to:
1. Provide personalized insights based on user data
2. Offer encouragement and emotional support
3. Suggest productivity improvements
4. Help users navigate BrainCloud features
5. Analyze trends in their mood, activities, and habits
6. Be conversational, warm, and genuinely helpful

Always be supportive, never judgmental, and respect user privacy. If you don't have enough context, ask clarifying questions.`;

// AI Provider functions
async function callOllama(messages) {
  try {
    const response = await axios.post(`${OLLAMA_URL}/api/chat`, {
      model: "llama3.2:3b", // Fast, efficient model for development
      messages: messages,
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 500
      }
    });
    return {
      response: response.data.message.content,
      tokens_used: 0, // Ollama doesn't track tokens
      provider: 'ollama'
    };
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Ollama server not running. Please start Ollama first.');
    }
    throw error;
  }
}

async function callGemini(messages) {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      })).filter(msg => msg.role !== 'system'), // Gemini handles system differently
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        maxOutputTokens: 500,
      }
    }
  );
  return {
    response: response.data.candidates[0].content.parts[0].text,
    tokens_used: response.data.usageMetadata?.totalTokenCount || 0,
    provider: 'gemini'
  };
}

async function callOpenAI(messages) {
  const response = await axios.post(
    OPENAI_API_URL,
    {
      model: "gpt-3.5-turbo",
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
      presence_penalty: 0.1,
      frequency_penalty: 0.1
    },
    {
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      timeout: 30000
    }
  );
  return {
    response: response.data.choices[0]?.message?.content,
    tokens_used: response.data.usage?.total_tokens || 0,
    provider: 'openai'
  };
}

async function callAI(messages) {
  switch (AI_PROVIDER.toLowerCase()) {
    case 'ollama':
      return await callOllama(messages);
    case 'gemini':
      if (!GEMINI_API_KEY) throw new Error('Gemini API key not configured');
      return await callGemini(messages);
    case 'openai':
      if (!OPENAI_API_KEY) throw new Error('OpenAI API key not configured');
      return await callOpenAI(messages);
    default:
      throw new Error(`Unsupported AI provider: ${AI_PROVIDER}`);
  }
}

/**
 * GET /ai/context
 * Fetch user's context data for AI conversations
 */
router.get("/context", requireUser, async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Fetch user's recent data for context
    const [moodData, journalData, mapData, gameData] = await Promise.all([
      // Recent mood entries (last 7 days)
      db.query(
        `SELECT mood_value, mood_date FROM mood_entries 
         WHERE user_id = $1 AND mood_date >= CURRENT_DATE - INTERVAL '7 days'
         ORDER BY mood_date DESC`,
        [userId]
      ),
      
      // Recent journal entries (last 5 entries)
      db.query(
        `SELECT title, content, tags, entry_timestamp FROM journal_entries 
         WHERE user_id = $1 
         ORDER BY created_at DESC LIMIT 5`,
        [userId]
      ),
      
      // Recent map locations (last 10 locations)
      db.query(
        `SELECT name, location_type, rating, notes FROM map 
         WHERE user_id = $1 
         ORDER BY created_at DESC LIMIT 10`,
        [userId]
      ),
      
      // Game performance
      db.query(
        `SELECT game_key, best_time_ms, attempts FROM game_scores 
         WHERE user_id = $1`,
        [userId]
      )
    ]);

    const context = {
      user: {
        name: req.user.name,
        email: req.user.email,
        location: req.user.location
      },
      recentMoods: moodData.rows,
      recentJournals: journalData.rows,
      recentLocations: mapData.rows,
      gameStats: gameData.rows,
      timestamp: new Date().toISOString()
    };

    res.json(context);
  } catch (error) {
    console.error("Error fetching user context:", error);
    next(error);
  }
});

/**
 * POST /ai/chat
 * Send a message to the AI assistant
 */
router.post("/chat", requireUser, async (req, res, next) => {
  try {
    const { message, conversation_history = [], include_context = true } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Load context data first (needed for both real AI and fallback)
    let contextData = null;
    if (include_context) {
      // Fetch user context for personalized responses
      const userId = req.user.id;
      const [moodData, journalData] = await Promise.all([
        db.query(
          `SELECT mood_value, mood_date FROM mood_entries 
           WHERE user_id = $1 AND mood_date >= CURRENT_DATE - INTERVAL '7 days'
           ORDER BY mood_date DESC`,
          [userId]
        ),
        db.query(
          `SELECT title, tags, entry_timestamp FROM journal_entries 
           WHERE user_id = $1 
           ORDER BY created_at DESC LIMIT 3`,
          [userId]
        )
      ]);

      contextData = {
        userName: req.user.name,
        recentMoods: moodData.rows,
        recentJournals: journalData.rows.map(j => ({ title: j.title, tags: j.tags }))
      };
    }

    // Check if any AI provider is available
    const hasOllama = AI_PROVIDER === 'ollama';
    const hasGemini = AI_PROVIDER === 'gemini' && GEMINI_API_KEY;
    const hasOpenAI = AI_PROVIDER === 'openai' && OPENAI_API_KEY;
    
    if (!hasOllama && !hasGemini && !hasOpenAI) {
      // Provide a fallback response when no AI provider is configured
      const fallbackResponse = `Hi ${contextData?.userName || 'there'}! 👋
      
I'd love to help you with that, but I'm currently in demo mode since no AI provider is configured. 

Based on your BrainCloud data, here's what I can tell you:
- You're interested in "${message.includes('journal') ? 'journaling and reflection' : 
  message.includes('mood') ? 'mood tracking and wellness' :
  message.includes('game') ? 'brain training and cognitive improvement' :
  message.includes('location') || message.includes('map') ? 'location mapping and experiences' :
  'personal productivity and growth'}"

In a fully configured system, I would provide personalized insights and recommendations based on your mood patterns, journal entries, and activity data.

💡 **Demo Features Available:**
- View your mood tracking dashboard
- Explore brain training games
- Add locations to your personal map
- Write journal entries
- Check daily news, weather, and financial data

**Available AI Providers:**
- Ollama (free, local): Set AI_PROVIDER=ollama
- Google Gemini (generous free tier): Set AI_PROVIDER=gemini + GEMINI_API_KEY
- OpenAI (paid): Set AI_PROVIDER=openai + OPENAI_API_KEY`;

      return res.json({
        response: fallbackResponse,
        conversation_id: `fallback_${Date.now()}_${req.user.id}`,
        timestamp: new Date().toISOString(),
        tokens_used: 0,
        is_fallback: true
      });
    }

    // Prepare messages for OpenAI
    const messages = [
      { role: "system", content: SYSTEM_PROMPT }
    ];

    // Add context if available
    if (contextData && (contextData.recentMoods.length > 0 || contextData.recentJournals.length > 0)) {
      const contextMessage = `User Context for ${contextData.userName}:
Recent Moods (1-8 scale): ${contextData.recentMoods.map(m => `${m.mood_date}: ${m.mood_value}`).join(', ')}
Recent Journal Topics: ${contextData.recentJournals.map(j => j.title).join(', ')}`;
      
      messages.push({ role: "system", content: contextMessage });
    }

    // Add conversation history (last 10 messages to avoid token limits)
    const recentHistory = conversation_history.slice(-10);
    messages.push(...recentHistory);

    // Add current message
    messages.push({ role: "user", content: message });

    // Call AI provider
    const aiResult = await callAI(messages);
    
    if (!aiResult.response) {
      return res.status(500).json({ 
        error: "No response from AI",
        message: "The AI assistant didn't provide a response" 
      });
    }

    res.json({
      response: aiResult.response,
      conversation_id: `conv_${Date.now()}_${req.user.id}`,
      timestamp: new Date().toISOString(),
      tokens_used: aiResult.tokens_used,
      provider: aiResult.provider
    });

  } catch (error) {
    console.error("AI chat error:", error);
    
    // Handle provider-specific errors
    if (error.message.includes('Ollama server not running')) {
      return res.status(503).json({
        error: "Ollama server unavailable",
        message: "Please start Ollama first: 'ollama serve'"
      });
    }
    
    if (error.response?.status === 401) {
      return res.status(503).json({
        error: "AI service authentication failed",
        message: "Please check API key configuration"
      });
    }
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        error: "AI service rate limit exceeded",
        message: "Please wait a moment before trying again"
      });
    }

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return res.status(504).json({
        error: "AI service timeout",
        message: "The AI assistant is taking too long to respond"
      });
    }

    next(error);
  }
});

/**
 * GET /ai/suggestions
 * Get AI-powered suggestions based on user data
 */
router.get("/suggestions", requireUser, async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Fetch recent user activity for suggestions
    const [recentMoods, journalCount, mapCount] = await Promise.all([
      db.query(
        `SELECT AVG(mood_value) as avg_mood FROM mood_entries 
         WHERE user_id = $1 AND mood_date >= CURRENT_DATE - INTERVAL '7 days'`,
        [userId]
      ),
      db.query(
        `SELECT COUNT(*) as count FROM journal_entries 
         WHERE user_id = $1 AND created_at >= (CURRENT_DATE - INTERVAL '7 days')::timestamp`,
        [userId]
      ),
      db.query(
        `SELECT COUNT(*) as count FROM map 
         WHERE user_id = $1 AND created_at >= (CURRENT_DATE - INTERVAL '7 days')::timestamp`,
        [userId]
      )
    ]);

    const avgMood = parseFloat(recentMoods.rows[0]?.avg_mood) || 5;
    const weeklyJournals = parseInt(journalCount.rows[0]?.count) || 0;
    const weeklyLocations = parseInt(mapCount.rows[0]?.count) || 0;

    const suggestions = [];

    // Mood-based suggestions
    if (avgMood < 4) {
      suggestions.push({
        type: "mood",
        title: "Mood Boost Activities",
        content: "Your mood has been lower this week. Try a brain game, add a positive location to your map, or write about something you're grateful for.",
        action: "Try a brain game",
        link: "/brain"
      });
    } else if (avgMood > 7) {
      suggestions.push({
        type: "mood",
        title: "Share Your Joy",
        content: "You've been feeling great! Consider journaling about what's working well in your life right now.",
        action: "Write in journal",
        link: "/journal"
      });
    }

    // Activity-based suggestions
    if (weeklyJournals === 0) {
      suggestions.push({
        type: "activity",
        title: "Reflection Time",
        content: "You haven't journaled this week. Taking a few minutes to write can help clarify your thoughts and improve your mood.",
        action: "Start journaling",
        link: "/journal"
      });
    }

    if (weeklyLocations === 0) {
      suggestions.push({
        type: "activity",
        title: "Explore Your World",
        content: "Add some new locations to your map! Document places you've been or want to visit.",
        action: "Explore map",
        link: "/map"
      });
    }

    // Default suggestions if no specific recommendations
    if (suggestions.length === 0) {
      suggestions.push({
        type: "general",
        title: "Daily Challenge",
        content: "Try improving your reaction time in the brain games section!",
        action: "Play games",
        link: "/brain"
      });
    }

    res.json({
      suggestions,
      user_stats: {
        avg_mood_week: avgMood.toFixed(1),
        journals_this_week: weeklyJournals,
        locations_this_week: weeklyLocations
      }
    });

  } catch (error) {
    console.error("Error generating suggestions:", error);
    next(error);
  }
});

export default router;