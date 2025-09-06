import db from "#db/client";
import bcrypt from "bcrypt";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded with demo data.");

async function seed() {
  // Clear existing data in proper order (to handle foreign key constraints)
  await db.query("DELETE FROM ai_conversations CASCADE");
  await db.query("DELETE FROM ai_preferences CASCADE");
  await db.query("DELETE FROM daily_items CASCADE");
  await db.query("DELETE FROM game_scores CASCADE");
  await db.query("DELETE FROM journal_entries CASCADE");
  await db.query("DELETE FROM map CASCADE");
  await db.query("DELETE FROM mood_entries CASCADE");
  await db.query("DELETE FROM categories CASCADE");
  await db.query("DELETE FROM users CASCADE");

  // Create multiple demo users for better demonstration
  const hashedPassword = await bcrypt.hash("demo123", 10);
  
  const users = [];
  const demoUsers = [
    {
      name: "Sarah Chen",
      email: "sarah@example.com", 
      location: "37.7749,-122.4194", // San Francisco
    },
    {
      name: "Alex Rivera",
      email: "alex@example.com",
      location: "40.7128,-74.0060", // New York
    },
    {
      name: "Jordan Kim",
      email: "jordan@example.com", 
      location: "34.0522,-118.2437", // Los Angeles
    },
    {
      name: "Taylor Swift",
      email: "taylor@example.com",
      location: "37.7749,-122.4194", // San Francisco
    },
    {
      name: "Morgan Davis",
      email: "morgan@example.com",
      location: "41.8781,-87.6298", // Chicago
    }
  ];

  for (const userData of demoUsers) {
    const { rows: [user] } = await db.query(
      `INSERT INTO users (name, email, password, location, created_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userData.name, userData.email, hashedPassword, userData.location, new Date()]
    );
    users.push(user);
  }

  const [mainUser, ...otherUsers] = users;
  console.log(`👤 Created ${users.length} demo users (main: ${mainUser.name})`);

  // Create categories for better organization
  console.log("📁 Creating categories...");
  const categories = [];
  const categoryData = [
    { name: "Work & Career", feature_type: "general", user_id: mainUser.id },
    { name: "Health & Fitness", feature_type: "general", user_id: mainUser.id },
    { name: "Travel & Adventure", feature_type: "map", user_id: mainUser.id },
    { name: "Food & Dining", feature_type: "map", user_id: mainUser.id },
    { name: "Learning & Growth", feature_type: "journal", user_id: mainUser.id },
    { name: "Personal Reflections", feature_type: "journal", user_id: mainUser.id },
    { name: "Daily Inspiration", feature_type: "daily", user_id: mainUser.id },
    { name: "Tech News", feature_type: "daily", user_id: mainUser.id }
  ];

  for (const catData of categoryData) {
    const { rows: [category] } = await db.query(
      `INSERT INTO categories (name, feature_type, created_at, user_id)
       VALUES ($1, $2, NOW(), $3) RETURNING *`,
      [catData.name, catData.feature_type, catData.user_id]
    );
    categories.push(category);
  }

  const [workCat, healthCat, travelCat, foodCat, learningCat, personalCat, inspirationCat, techCat] = categories;

  // San Francisco Demo Locations for Presentation
  const demoLocations = [
    // Coffee & Work Spots
    {
      name: "Blue Bottle Coffee",
      latitude: 37.7849,
      longitude: -122.4094,
      address: "66 Mint St, San Francisco, CA",
      location_type: "coffee_work",
      rating: 5,
      notes:
        "Perfect for client meetings! Amazing single-origin pour-overs. Sarah's go-to spot for important conversations.",
      visited_date: "2024-11-15",
    },
    {
      name: "Ritual Coffee Roasters",
      latitude: 37.7749,
      longitude: -122.4194,
      address: "1026 Valencia St, San Francisco, CA",
      location_type: "coffee_work",
      rating: 4,
      notes:
        "Great wifi and atmosphere for deep work sessions. Can get busy after 10am.",
      visited_date: "2024-11-10",
    },
    {
      name: "The Mill",
      latitude: 37.7849,
      longitude: -122.4394,
      address: "736 Divisadero St, San Francisco, CA",
      location_type: "coffee_work",
      rating: 4,
      notes: "Instagram-worthy toast! Good for casual weekend work.",
      visited_date: "2024-11-08",
    },

    // Date Night Restaurants
    {
      name: "State Bird Provisions",
      latitude: 37.7849,
      longitude: -122.4394,
      address: "1529 Fillmore St, San Francisco, CA",
      location_type: "date_night",
      rating: 5,
      notes:
        "INCREDIBLE dim sum style service! Make reservations weeks ahead. Perfect for special occasions.",
      visited_date: "2024-10-20",
    },
    {
      name: "Atelier Crenn",
      latitude: 37.7749,
      longitude: -122.4494,
      address: "3127 Fillmore St, San Francisco, CA",
      location_type: "date_night",
      rating: 5,
      notes:
        "Michelin starred poetry on a plate. Anniversary dinner was unforgettable. $$$",
      visited_date: "2024-09-15",
    },
    {
      name: "Zuni Cafe",
      latitude: 37.7749,
      longitude: -122.4194,
      address: "1658 Market St, San Francisco, CA",
      location_type: "date_night",
      rating: 4,
      notes:
        "Classic SF dining. The roasted chicken for two is legendary. Great for first dates.",
      visited_date: "2024-11-01",
    },

    // Weekend Brunch Spots
    {
      name: "Tartine Bakery",
      latitude: 37.761,
      longitude: -122.4194,
      address: "600 Guerrero St, San Francisco, CA",
      location_type: "weekend_brunch",
      rating: 5,
      notes:
        "Best croissants in the city! Long lines but worth it. Get there early on weekends.",
      visited_date: "2024-11-12",
    },
    {
      name: "Zazie",
      latitude: 37.7649,
      longitude: -122.4494,
      address: "941 Cole St, San Francisco, CA",
      location_type: "weekend_brunch",
      rating: 4,
      notes:
        "French bistro vibes in Cole Valley. Great eggs benedict and bottomless mimosas.",
      visited_date: "2024-11-05",
    },
    {
      name: "Plow",
      latitude: 37.7549,
      longitude: -122.4094,
      address: "1299 18th St, San Francisco, CA",
      location_type: "weekend_brunch",
      rating: 4,
      notes:
        "Huge portions! The lemon ricotta pancakes are amazing. Cash only.",
      visited_date: "2024-10-28",
    },

    // Places to Visit (Want to Go)
    {
      name: "SFMOMA",
      latitude: 37.7857,
      longitude: -122.4011,
      address: "151 3rd St, San Francisco, CA",
      location_type: "want_to_go",
      rating: null,
      notes:
        "Friend recommended the contemporary art collection. Check for special exhibitions.",
      visited_date: null,
    },
    {
      name: "Alcatraz Island",
      latitude: 37.8267,
      longitude: -122.423,
      address: "Alcatraz Island, San Francisco, CA",
      location_type: "want_to_go",
      rating: null,
      notes:
        "Classic SF tourist spot that I still haven't done! Book the night tour for something different.",
      visited_date: null,
    },
    {
      name: "Foreign Cinema",
      latitude: 37.757,
      longitude: -122.4194,
      address: "2534 Mission St, San Francisco, CA",
      location_type: "want_to_go",
      rating: null,
      notes:
        "Movie screenings + dinner! Looks perfect for a unique date night.",
      visited_date: null,
    },

    // Standard categories
    {
      name: "Golden Gate Park",
      latitude: 37.7694,
      longitude: -122.4862,
      address: "Golden Gate Park, San Francisco, CA",
      location_type: "been_there",
      rating: 5,
      notes:
        "Perfect for weekend runs and picnics. The Japanese Tea Garden is peaceful.",
      visited_date: "2024-11-03",
    },
    {
      name: "Fisherman's Wharf",
      latitude: 37.808,
      longitude: -122.4177,
      address: "Fisherman's Wharf, San Francisco, CA",
      location_type: "been_there",
      rating: 3,
      notes: "Touristy but fun for out-of-town visitors. Sea lions are cute!",
      visited_date: "2024-10-15",
    },
  ];

  // Insert demo locations with category references
  console.log("📍 Creating demo map locations...");

  for (const location of demoLocations) {
    let categoryId = null;
    // Assign appropriate categories based on location type
    if (location.location_type === 'coffee_work') categoryId = workCat.id;
    else if (['date_night', 'weekend_brunch'].includes(location.location_type)) categoryId = foodCat.id;
    else if (['been_there', 'want_to_go'].includes(location.location_type)) categoryId = travelCat.id;

    await db.query(
      `INSERT INTO map (user_id, name, latitude, longitude, address, location_type, rating, notes, visited_date, category_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())`,
      [
        mainUser.id,
        location.name,
        location.latitude,
        location.longitude,
        location.address,
        location.location_type,
        location.rating,
        location.notes,
        location.visited_date,
        categoryId
      ]
    );
  }

  // Add comprehensive mood entries for multiple users (last 4 weeks)
  console.log("😊 Creating mood history for multiple users...");
  
  // Generate mood data for the past 4 weeks for better demonstration
  const today = new Date();
  const moodEntries = [];

  // Create mood patterns for each user
  users.forEach((user, userIndex) => {
    for (let i = 0; i < 28; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      // Create different mood patterns for each user
      let moodValue;
      if (userIndex === 0) { // Sarah - generally positive with some variability
        moodValue = Math.floor(Math.random() * 3) + 5 + (i % 7 === 0 ? 1 : 0); // 5-8 range, higher on "weekends"
      } else if (userIndex === 1) { // Alex - more consistent
        moodValue = Math.floor(Math.random() * 2) + 6; // 6-7 range
      } else { // Others - various patterns
        moodValue = Math.floor(Math.random() * 4) + 4; // 4-7 range
      }
      
      moodValue = Math.min(8, Math.max(1, moodValue)); // Ensure within 1-8 range
      moodEntries.push({ user_id: user.id, mood: moodValue, date: dateStr });
    }
  });

  for (const moodEntry of moodEntries) {
    await db.query(
      `INSERT INTO mood_entries (user_id, mood_value, mood_date, created_at)
       VALUES ($1, $2, $3, NOW())`,
      [moodEntry.user_id, moodEntry.mood, moodEntry.date]
    );
  }

  // Add diverse journal entries with categories
  console.log("📝 Creating journal entries...");
  const journalEntries = [
    {
      title: "Amazing Client Meeting at Blue Bottle",
      content: "Had the most productive client meeting today at Blue Bottle on Mint St. The atmosphere was perfect - professional but relaxed. The client loved the single-origin pour-over recommendation and we ended up signing the contract! This spot is definitely going into my 'client meetings' category. The barista even remembered my usual order.",
      tags: "work, coffee, success, client-meetings",
      timestamp: "2024-11-15",
      category_id: workCat.id,
      user_id: mainUser.id
    },
    {
      title: "Weekend Brunch Discovery",
      content: "Tried Plow for brunch today and OH MY GOD the lemon ricotta pancakes were incredible! The portions are huge - definitely sharing next time. It's cash only which caught me off guard, but totally worth it. Adding this to my weekend brunch rotation. The line was long but moved quickly.",
      tags: "food, brunch, weekend, discovery",
      timestamp: "2024-10-28",
      category_id: personalCat.id,
      user_id: mainUser.id
    },
    {
      title: "Anniversary at Atelier Crenn",
      content: "Celebrated our anniversary at Atelier Crenn tonight. Every course was like a piece of art - I actually teared up during the dessert course. The 'poetry on a plate' description is no joke. Expensive but absolutely worth it for special occasions. Already thinking about when we can go back.",
      tags: "anniversary, fine-dining, special-occasion, romantic",
      timestamp: "2024-09-15",
      category_id: personalCat.id,
      user_id: mainUser.id
    },
    {
      title: "Learning React Native",
      content: "Started diving deep into React Native today. The cross-platform development capabilities are impressive! Built my first mobile app component and deployed it to both iOS and Android simulators. The hot reload feature is a game-changer for development speed. Planning to build a personal finance tracker app next.",
      tags: "learning, programming, react-native, mobile-development",
      timestamp: "2024-11-10",
      category_id: learningCat.id,
      user_id: mainUser.id
    },
    {
      title: "Morning Run Reflection",
      content: "Completed a 5K run through Golden Gate Park this morning. The fog was just lifting and the view was absolutely stunning. Running has become my meditation - it's where I do my best thinking. Today I had a breakthrough idea for the client project. Sometimes the best solutions come when you step away from the screen.",
      tags: "running, health, inspiration, golden-gate-park",
      timestamp: "2024-11-08",
      category_id: healthCat.id,
      user_id: mainUser.id
    },
    {
      title: "Career Growth Goals",
      content: "Been reflecting on my career trajectory lately. Want to focus more on leadership opportunities and mentoring junior developers. Applied for the Senior Technical Lead position today - fingers crossed! Also planning to speak at the upcoming tech conference about sustainable coding practices.",
      tags: "career, goals, leadership, speaking",
      timestamp: "2024-11-05",
      category_id: workCat.id,
      user_id: mainUser.id
    },
    {
      title: "Gratitude Practice",
      content: "Starting each day by writing down 3 things I'm grateful for. Today: 1) The amazing weather in SF, 2) Supportive family and friends, 3) The opportunity to work on meaningful projects. This simple practice is already shifting my mindset to be more positive and present.",
      tags: "gratitude, mindfulness, daily-practice, positivity",
      timestamp: "2024-11-03",
      category_id: personalCat.id,
      user_id: mainUser.id
    }
  ];

  for (const entry of journalEntries) {
    await db.query(
      `INSERT INTO journal_entries (user_id, title, content, tags, entry_timestamp, category_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [entry.user_id, entry.title, entry.content, entry.tags, entry.timestamp, entry.category_id]
    );
  }

  // Add game scores for leaderboard demonstration
  console.log("🎮 Creating game scores and leaderboard data...");
  const gameScores = [
    // Memory game scores (lower is better)
    { user_id: mainUser.id, game_key: 'memory', best_time_ms: 8500, attempts: 12 },
    { user_id: otherUsers[0].id, game_key: 'memory', best_time_ms: 7200, attempts: 8 },
    { user_id: otherUsers[1].id, game_key: 'memory', best_time_ms: 9800, attempts: 15 },
    { user_id: otherUsers[2].id, game_key: 'memory', best_time_ms: 6900, attempts: 6 },
    { user_id: otherUsers[3].id, game_key: 'memory', best_time_ms: 11200, attempts: 20 },
    
    // Reaction game scores (lower is better)
    { user_id: mainUser.id, game_key: 'reaction', best_time_ms: 285, attempts: 25 },
    { user_id: otherUsers[0].id, game_key: 'reaction', best_time_ms: 195, attempts: 18 },
    { user_id: otherUsers[1].id, game_key: 'reaction', best_time_ms: 340, attempts: 10 },
    { user_id: otherUsers[2].id, game_key: 'reaction', best_time_ms: 220, attempts: 30 },
    { user_id: otherUsers[3].id, game_key: 'reaction', best_time_ms: 380, attempts: 8 }
  ];

  for (const score of gameScores) {
    await db.query(
      `INSERT INTO game_scores (user_id, game_key, best_time_ms, attempts, updated_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [score.user_id, score.game_key, score.best_time_ms, score.attempts]
    );
  }

  // Add daily items for the "Daily Dose" feature
  console.log("📚 Creating daily items for inspiration and learning...");
  const dailyItems = [
    {
      title: "10 Essential VS Code Extensions for React Developers",
      url: "https://dev.to/react-extensions-2024",
      description: "Boost your React development workflow with these must-have VS Code extensions. From code snippets to debugging tools.",
      is_favorite: true,
      category_id: techCat.id,
      user_id: mainUser.id
    },
    {
      title: "The Science of Habit Formation",
      url: "https://example.com/habits",
      description: "Understanding how habits form in the brain and practical strategies for building positive routines that stick.",
      is_favorite: false,
      category_id: inspirationCat.id,
      user_id: mainUser.id
    },
    {
      title: "5-Minute Meditation for Busy Professionals",
      url: "https://mindfulness.com/quick-meditation",
      description: "Quick mindfulness practices that can be done anywhere. Perfect for reducing stress during busy workdays.",
      is_favorite: true,
      category_id: inspirationCat.id,
      user_id: mainUser.id
    },
    {
      title: "JavaScript Performance Optimization Techniques",
      url: "https://webdev.com/js-optimization",
      description: "Advanced techniques for optimizing JavaScript applications. Learn about lazy loading, code splitting, and memory management.",
      is_favorite: false,
      category_id: techCat.id,
      user_id: mainUser.id
    },
    {
      title: "The Power of Compound Interest",
      url: "https://finance101.com/compound-interest",
      description: "Why starting early with investments can dramatically impact your financial future. Real examples and calculations included.",
      is_favorite: true,
      category_id: inspirationCat.id,
      user_id: mainUser.id
    },
    {
      title: "Database Design Best Practices for Scalable Applications",
      url: "https://dbdesign.dev/scalability",
      description: "Learn how to design database schemas that can handle millions of users. Indexing, normalization, and partitioning strategies.",
      is_favorite: false,
      category_id: techCat.id,
      user_id: mainUser.id
    }
  ];

  for (const item of dailyItems) {
    await db.query(
      `INSERT INTO daily_items (title, url, description, is_favorite, category_id, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [item.title, item.url, item.description, item.is_favorite, item.category_id, item.user_id]
    );
  }

  // Add sample AI conversations and preferences
  console.log("🤖 Creating AI conversation history and preferences...");
  
  // Sample conversation for Sarah Chen
  const sampleConversations = [
    {
      user_id: mainUser.id,
      conversation_id: `conv_${Date.now() - 86400000}_${mainUser.id}`, // Yesterday
      messages: [
        {
          role: 'user',
          content: 'Hi! I\'ve been feeling pretty good lately. Can you help me understand my mood patterns?',
          tokens_used: 45
        },
        {
          role: 'assistant', 
          content: 'Hello Sarah! It\'s wonderful to hear you\'ve been feeling good! Based on your recent mood entries, I can see you\'ve had consistently positive moods over the past week, averaging around 6.5 out of 8. Your mood seems to peak on weekends and after your journal writing sessions. This suggests that self-reflection and downtime are really beneficial for your wellbeing. Would you like me to suggest some activities that might help maintain this positive trend?',
          tokens_used: 120
        },
        {
          role: 'user',
          content: 'Yes, that would be great! What activities do you recommend?',
          tokens_used: 25
        },
        {
          role: 'assistant',
          content: 'Based on your activity patterns, here are some personalized suggestions: 1) Continue your regular journaling - I notice your mood is often higher on days you write. 2) Try exploring new locations for your map - you haven\'t added any this week and discovery seems to energize you. 3) Challenge yourself with brain games - your reaction time scores show you perform well when you\'re in a positive mood state. 4) Consider morning walks in Golden Gate Park since you mentioned enjoying runs there. These activities align with what already brings you joy!',
          tokens_used: 180
        }
      ]
    },
    {
      user_id: mainUser.id,
      conversation_id: `conv_${Date.now() - 3600000}_${mainUser.id}`, // 1 hour ago
      messages: [
        {
          role: 'user',
          content: 'I want to improve my memory game scores. Any tips?',
          tokens_used: 20
        },
        {
          role: 'assistant',
          content: 'Great goal! Looking at your current memory game stats, you have an 8.5 second best time with 12 attempts. Here are some strategies to improve: 1) Play when you\'re most alert (your mood data shows you\'re sharpest in the mornings). 2) Practice pattern recognition by studying the cards for a few extra seconds before flipping. 3) Use spatial memory - associate card positions with locations you know well. 4) Stay consistent - daily practice for just 5 minutes can significantly improve your times. You\'re already in the top 50% of players, so with focused practice, you could easily break into the top 25%!',
          tokens_used: 150
        }
      ]
    }
  ];

  // Insert conversation messages
  for (const conversation of sampleConversations) {
    for (const message of conversation.messages) {
      await db.query(
        `INSERT INTO ai_conversations (user_id, conversation_id, message_role, message_content, tokens_used, context_included, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW() - INTERVAL '${conversation.messages.indexOf(message)} minutes')`,
        [
          conversation.user_id,
          conversation.conversation_id,
          message.role,
          message.content,
          message.tokens_used,
          message.role === 'assistant'
        ]
      );
    }
  }

  // Add AI preferences for users
  const aiPreferences = [
    {
      user_id: mainUser.id,
      preference_key: 'chat_personality',
      preference_value: {
        tone: 'encouraging',
        formality: 'casual',
        focus_areas: ['mood_tracking', 'productivity', 'personal_growth']
      }
    },
    {
      user_id: mainUser.id,
      preference_key: 'context_settings',
      preference_value: {
        include_mood_data: true,
        include_journal_data: true,
        include_location_data: false,
        include_game_stats: true,
        context_depth_days: 7
      }
    },
    {
      user_id: mainUser.id,
      preference_key: 'notification_preferences',
      preference_value: {
        daily_insights: true,
        mood_trend_alerts: true,
        goal_reminders: true,
        achievement_celebrations: true
      }
    },
    {
      user_id: otherUsers[0].id,
      preference_key: 'chat_personality',
      preference_value: {
        tone: 'professional',
        formality: 'formal',
        focus_areas: ['productivity', 'goal_tracking']
      }
    }
  ];

  for (const pref of aiPreferences) {
    await db.query(
      `INSERT INTO ai_preferences (user_id, preference_key, preference_value, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())`,
      [pref.user_id, pref.preference_key, JSON.stringify(pref.preference_value)]
    );
  }

  console.log(`✅ Enhanced demo data created successfully!`);
  console.log(`   👥 ${users.length} demo users`);
  console.log(`   📁 ${categories.length} categories`);
  console.log(`   📍 ${demoLocations.length} map locations`);
  console.log(`   😊 ${moodEntries.length} mood entries (4 weeks across all users)`);
  console.log(`   📝 ${journalEntries.length} journal entries`);
  console.log(`   🎮 ${gameScores.length} game scores (leaderboard ready)`);
  console.log(`   📚 ${dailyItems.length} daily inspiration items`);
  console.log(`   🤖 ${sampleConversations.length} AI conversation histories`);
  console.log(`   ⚙️ ${aiPreferences.length} AI preference profiles`);
  console.log(`\n🎯 Demo Login Credentials:`);
  console.log(`   Primary: sarah@example.com / demo123`);
  console.log(`   Others: alex@example.com, jordan@example.com, taylor@example.com, morgan@example.com / demo123`);
  console.log(`\n🌟 Features Demonstrated:`);
  console.log(`   📍 Interactive map with categorized locations`);
  console.log(`   😊 Multi-user mood tracking with 4-week history`);
  console.log(`   📝 Organized journal entries with categories`);
  console.log(`   🎮 Brain games with competitive leaderboards`);
  console.log(`   📚 Daily dose with curated content`);
  console.log(`   🤖 AI assistant with conversation history & preferences`);
  console.log(`   💰 Live financial data (stocks, crypto, exchange rates)`);
  console.log(`   📰 Real-time news integration`);
  console.log(`   🌦️ Weather data for user locations`);
}
