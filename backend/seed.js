require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");
const User     = require("./models/User");
const Post     = require("./models/Post");
const Story    = require("./models/Story");
const Message  = require("./models/Message");

const IMGS = [
  "https://picsum.photos/600/600?random=1",
  "https://picsum.photos/600/600?random=2",
  "https://picsum.photos/600/600?random=3",
  "https://picsum.photos/600/600?random=4",
  "https://picsum.photos/600/600?random=5",
  "https://picsum.photos/600/600?random=6",
  "https://picsum.photos/600/600?random=7",
  "https://picsum.photos/600/600?random=8",
  "https://picsum.photos/600/600?random=9",
  "https://picsum.photos/600/600?random=10",
  "https://picsum.photos/600/600?random=11",
  "https://picsum.photos/600/600?random=12",
  "https://picsum.photos/600/600?random=13",
  "https://picsum.photos/600/600?random=14",
  "https://picsum.photos/600/600?random=15",
];

const STORY_IMGS = [
  "https://picsum.photos/400/700?random=21",
  "https://picsum.photos/400/700?random=22",
  "https://picsum.photos/400/700?random=23",
  "https://picsum.photos/400/700?random=24",
  "https://picsum.photos/400/700?random=25",
  "https://picsum.photos/400/700?random=26",
];

const VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
];

const CAPTIONS = [
  "Golden hour hits different ✨",
  "Just vibing 🌊",
  "Living my best life 💫",
  "Good vibes only 🔥",
  "Caught this moment 📸",
  "No filter needed 🌸",
  "Weekend mood 😎",
  "This view though 🏔️",
  "Making memories 💖",
  "Spontaneous adventures 🗺️",
  "Coffee first ☕",
  "Sunset chaser 🌅",
  "City lights 🌆",
  "Nature therapy 🌿",
  "Main character energy 👑",
];

const REEL_CAPTIONS = [
  "POV: Perfect day ✨ #viral",
  "This got me 😂 #fyp",
  "Can't stop watching 🔥 #trending",
  "Vibes only 💜 #connexus",
  "Watch till the end 👀 #reels",
  "Obsessed with this 😍 #explore",
  "Tag someone 🏷️ #fun",
  "Too real 😭 #relatable",
  "Pure serotonin 💚 #happy",
  "This is everything 🌟 #viral",
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/connexus");
  console.log("✅ Connected to MongoDB");

  await User.deleteMany({});
  await Post.deleteMany({});
  await Story.deleteMany({});
  await Message.deleteMany({});
  console.log("🗑  Cleared old data");

  const pw = await bcrypt.hash("password123", 10);

  const usersRaw = [
    { username:"rahul",  email:"rahul@demo.com",  pfp:"https://i.pravatar.cc/150?u=rahul",  bio:"📸 Photography is my soul" },
    { username:"anu",    email:"anu@demo.com",    pfp:"https://i.pravatar.cc/150?u=anu",    bio:"✨ Living my best life every day" },
    { username:"kiran",  email:"kiran@demo.com",  pfp:"https://i.pravatar.cc/150?u=kiran",  bio:"🎨 Artist | Creator | Dreamer" },
    { username:"priya",  email:"priya@demo.com",  pfp:"https://i.pravatar.cc/150?u=priya",  bio:"🌸 Food blogger & travel addict" },
    { username:"arjun",  email:"arjun@demo.com",  pfp:"https://i.pravatar.cc/150?u=arjun",  bio:"🏋️ Fitness | Hustle | Grind" },
    { username:"meera",  email:"meera@demo.com",  pfp:"https://i.pravatar.cc/150?u=meera",  bio:"🎵 Music is life 🎶" },
    { username:"dev",    email:"dev@demo.com",    pfp:"https://i.pravatar.cc/150?u=dev",    bio:"💻 Full stack dev & coffee addict" },
    { username:"sara",   email:"sara@demo.com",   pfp:"https://i.pravatar.cc/150?u=sara",   bio:"🌺 Spreading good vibes only" },
    { username:"rohit",  email:"rohit@demo.com",  pfp:"https://i.pravatar.cc/150?u=rohit",  bio:"⚽ Football | Travel | Food" },
    { username:"nisha",  email:"nisha@demo.com",  pfp:"https://i.pravatar.cc/150?u=nisha",  bio:"🦋 Fashion & lifestyle curator" },
  ];

  const users = await User.insertMany(usersRaw.map(u => ({ ...u, password: pw })));
  console.log("👤 Created " + users.length + " users");

  // Everyone follows everyone
  for (var i = 0; i < users.length; i++) {
    var following = users.filter(function(_, j) { return j !== i; }).map(function(u) { return u._id; });
    var followers = users.filter(function(_, j) { return j !== i; }).map(function(u) { return u._id; });
    await User.findByIdAndUpdate(users[i]._id, { following: following, followers: followers });
  }
  console.log("👥 Everyone follows everyone");

  // 5 posts per user = 50 posts
  var posts = [];
  for (var i = 0; i < users.length; i++) {
    for (var j = 0; j < 5; j++) {
      var imgIdx = (i * 5 + j) % IMGS.length;
      var likers = users.filter(function(_, k) { return k !== i; }).slice(0, 4).map(function(u) { return u._id; });
      var c1 = users[(i + 1) % users.length];
      var c2 = users[(i + 2) % users.length];
      var c3 = users[(i + 3) % users.length];
      posts.push({
        owner:   users[i]._id,
        url:     IMGS[imgIdx],
        type:    "post",
        caption: CAPTIONS[(i * 5 + j) % CAPTIONS.length],
        likes:   likers,
        comments: [
          { user: c1._id, username: c1.username, pfp: c1.pfp, text: "Fire post! 🔥" },
          { user: c2._id, username: c2.username, pfp: c2.pfp, text: "Love this so much 💖" },
          { user: c3._id, username: c3.username, pfp: c3.pfp, text: "Absolutely stunning ✨" },
        ],
      });
    }
  }
  await Post.insertMany(posts);
  console.log("📸 Created " + posts.length + " posts");

  // 10 reels
  var reels = [];
  for (var i = 0; i < VIDEOS.length; i++) {
    var owner  = users[i % users.length];
    var likers = users.filter(function(u) { return u._id.toString() !== owner._id.toString(); }).slice(0, 5).map(function(u) { return u._id; });
    reels.push({
      owner:   owner._id,
      url:     VIDEOS[i],
      type:    "reel",
      caption: REEL_CAPTIONS[i],
      likes:   likers,
      comments: [
        { user: users[(i + 1) % users.length]._id, username: users[(i + 1) % users.length].username, pfp: users[(i + 1) % users.length].pfp, text: "Can't stop watching 🔥" },
        { user: users[(i + 2) % users.length]._id, username: users[(i + 2) % users.length].username, pfp: users[(i + 2) % users.length].pfp, text: "This is insane 😍" },
      ],
    });
  }
  await Post.insertMany(reels);
  console.log("🎬 Created " + reels.length + " reels");

  // Stories
  for (var i = 0; i < users.length; i++) {
    await Story.create({
      owner:     users[i]._id,
      images:    [STORY_IMGS[i % STORY_IMGS.length], STORY_IMGS[(i + 1) % STORY_IMGS.length]],
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
  }
  console.log("📖 Created " + users.length + " story groups");

  // Messages
  var msgPairs = [
    { from: 0, to: 1, texts: ["Hey Anu! 👋 How's it going?", "Your latest post was fire 🔥", "When are we meeting up?"] },
    { from: 1, to: 0, texts: ["Rahul!! I'm doing great 😊", "Aww thank you so much 🥹", "This weekend maybe? 🥳"] },
    { from: 2, to: 0, texts: ["Bro your photography skills are insane!", "We should do a collab 📸", "I have a cool concept in mind"] },
    { from: 0, to: 2, texts: ["Thanks Kiran that means a lot 🙏", "100% down for a collab!", "DM me the details"] },
    { from: 3, to: 1, texts: ["Girl your stories are everything 😍", "That food reel was amazing 🍕", "Which restaurant was that?"] },
    { from: 1, to: 3, texts: ["Omg right?! 😂", "It's called Spice Garden in Koramangala", "We should go together!!"] },
    { from: 4, to: 2, texts: ["That gym post was so motivating 💪", "What's your routine bro?", "I need to get back on track"] },
    { from: 2, to: 4, texts: ["Thanks man! Push Pull Legs split", "3 days on 1 day off", "Start light and build up"] },
    { from: 5, to: 3, texts: ["Priya your food content is amazing 🍜", "Do you have a blog?", "I want to try all your recipes!"] },
    { from: 6, to: 7, texts: ["Sara your aesthetic is incredible 🌺", "What filter do you use?", "Your feed is so cohesive 😍"] },
    { from: 7, to: 6, texts: ["Dev! Thank you so much 🥹", "I mostly use VSCO with A4 filter", "Consistency is key 🔑"] },
    { from: 8, to: 9, texts: ["Nisha your fashion sense is amazing 🔥", "Where do you shop mostly?", "Love your latest outfit post"] },
    { from: 9, to: 8, texts: ["Rohit!! You are so sweet 😊", "Mostly Zara and local boutiques", "Thank you!! That was my fav outfit"] },
  ];

  for (var p = 0; p < msgPairs.length; p++) {
    var pair = msgPairs[p];
    for (var t = 0; t < pair.texts.length; t++) {
      await Message.create({
        from: users[pair.from]._id,
        to:   users[pair.to]._id,
        type: "text",
        text: pair.texts[t],
      });
    }
  }
  console.log("💬 Created demo messages");

  console.log("\n✅ SEED COMPLETE!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Login with any account — password is: password123");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  for (var i = 0; i < users.length; i++) {
    console.log("  👤 " + users[i].username + " | 📧 " + users[i].email);
  }
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("\n🗄️  Check MongoDB Compass:");
  console.log("   Connect: mongodb://localhost:27017");
  console.log("   Database: connexus");
  console.log("   Collections: users, posts, stories, messages");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(function(err) {
  console.error("❌ Seed error:", err);
  process.exit(1);
});