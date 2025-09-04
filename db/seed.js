import db from "#db/client";
import bcrypt from "bcrypt";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded with demo data.");

async function seed() {
  // Clear existing data
  await db.query("DELETE FROM map CASCADE");
  await db.query("DELETE FROM journal_entries CASCADE");
  await db.query("DELETE FROM mood_entries CASCADE");
  await db.query("DELETE FROM users CASCADE");

  // Create demo user
  const hashedPassword = await bcrypt.hash("demo123", 10);
  const {
    rows: [user],
  } = await db.query(
    `
    INSERT INTO users (name, email, password, location, created_at)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `,
    [
      "Sarah Chen",
      "sarah@example.com",
      hashedPassword,
      "37.7749,-122.4194",
      new Date(),
    ]
  );

  console.log(`👤 Created demo user: ${user.name} (ID: ${user.id})`);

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

  // Insert demo locations
  console.log("📍 Creating demo map locations...");

  for (const location of demoLocations) {
    await db.query(
      `
      INSERT INTO map (user_id, name, latitude, longitude, address, location_type, rating, notes, visited_date, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
    `,
      [
        user.id,
        location.name,
        location.latitude,
        location.longitude,
        location.address,
        location.location_type,
        location.rating,
        location.notes,
        location.visited_date,
      ]
    );
  }

  // Add some mood entries for the last 2 weeks
  console.log("😊 Creating mood history...");
  const moodData = [
    { date: "2024-11-20", mood: 6 }, // Happy - had great coffee meeting
    { date: "2024-11-19", mood: 5 }, // Calm
    { date: "2024-11-18", mood: 7 }, // Loved - amazing date night
    { date: "2024-11-17", mood: 4 }, // Neutral
    { date: "2024-11-16", mood: 6 }, // Happy - productive day
    { date: "2024-11-15", mood: 8 }, // Thrilled - client meeting went great
    { date: "2024-11-14", mood: 5 }, // Calm
    { date: "2024-11-13", mood: 3 }, // Tired
    { date: "2024-11-12", mood: 6 }, // Happy - great brunch
    { date: "2024-11-11", mood: 4 }, // Neutral
    { date: "2024-11-10", mood: 6 }, // Happy
    { date: "2024-11-09", mood: 5 }, // Calm
    { date: "2024-11-08", mood: 6 }, // Happy
    { date: "2024-11-07", mood: 7 }, // Loved - weekend vibes
  ];

  for (const mood of moodData) {
    await db.query(
      `
      INSERT INTO mood_entries (user_id, mood_value, mood_date, created_at)
      VALUES ($1, $2, $3, NOW())
    `,
      [user.id, mood.mood, mood.date]
    );
  }

  // Add some journal entries
  console.log("📝 Creating journal entries...");
  const journalEntries = [
    {
      title: "Amazing Client Meeting at Blue Bottle",
      content:
        "Had the most productive client meeting today at Blue Bottle on Mint St. The atmosphere was perfect - professional but relaxed. The client loved the single-origin pour-over recommendation and we ended up signing the contract! This spot is definitely going into my 'client meetings' category. The barista even remembered my usual order.",
      tags: "work, coffee, success, client-meetings",
      timestamp: "2024-11-15",
    },
    {
      title: "Weekend Brunch Discovery",
      content:
        "Tried Plow for brunch today and OH MY GOD the lemon ricotta pancakes were incredible! The portions are huge - definitely sharing next time. It's cash only which caught me off guard, but totally worth it. Adding this to my weekend brunch rotation. The line was long but moved quickly.",
      tags: "food, brunch, weekend, discovery",
      timestamp: "2024-10-28",
    },
    {
      title: "Anniversary at Atelier Crenn",
      content:
        "Celebrated our anniversary at Atelier Crenn tonight. Every course was like a piece of art - I actually teared up during the dessert course. The 'poetry on a plate' description is no joke. Expensive but absolutely worth it for special occasions. Already thinking about when we can go back.",
      tags: "anniversary, fine-dining, special-occasion, romantic",
      timestamp: "2024-09-15",
    },
  ];

  for (const entry of journalEntries) {
    await db.query(
      `
      INSERT INTO journal_entries (user_id, title, content, tags, entry_timestamp, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
    `,
      [user.id, entry.title, entry.content, entry.tags, entry.timestamp]
    );
  }

  console.log(`✅ Demo data created successfully!`);
  console.log(`   📍 ${demoLocations.length} map locations`);
  console.log(`   😊 ${moodData.length} mood entries`);
  console.log(`   📝 ${journalEntries.length} journal entries`);
  console.log(`\n🎯 Demo Login Credentials:`);
  console.log(`   Email: sarah@example.com`);
  console.log(`   Password: demo123`);
  console.log(`\n📍 Map will center on San Francisco with curated locations`);
}
