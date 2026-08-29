require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Group = require('../models/Group');
const User = require('../models/User');

const categories = [
  { name: 'Entertainment', slug: 'entertainment', icon: 'film', order: 1 },
  { name: 'Study & Education', slug: 'study', icon: 'school', order: 2 },
  { name: 'Crypto & Finance', slug: 'crypto', icon: 'currency_bitcoin', order: 3 },
  { name: 'Gaming', slug: 'gaming', icon: 'sports_esports', order: 4 },
  { name: 'Business & Marketing', slug: 'business', icon: 'business_center', order: 5 },
  { name: 'Jobs & Careers', slug: 'jobs', icon: 'work', order: 6 },
  { name: 'Technology & Coding', slug: 'tech', icon: 'code', order: 7 },
  { name: 'Buy & Sell', slug: 'buysell', icon: 'shopping_cart', order: 8 },
];

const sampleGroups = [
  {
    title: 'Flutter & Dart Global Developers',
    description: 'Official community hub for Flutter developers, source code sharing, and tutorials.',
    platform: 'whatsapp',
    categorySlug: 'tech',
    inviteUrl: 'https://chat.whatsapp.com/Jk9912L0MNoPqRsTuVwXyZ',
    country: 'GLOBAL',
    language: 'English',
    isFeatured: true,
    clicksCount: 342,
    rules: 'Only Flutter, Dart, and Mobile development discussions.',
    tags: ['flutter', 'dart', 'coding', 'app-development'],
  },
  {
    title: 'Crypto Traders & Market Signals',
    description: 'Real-time Bitcoin, Ethereum & Altcoin technical analysis, daily news and macro trends.',
    platform: 'telegram',
    categorySlug: 'crypto',
    inviteUrl: 'https://t.me/cryptomarketsignalsdaily',
    country: 'GLOBAL',
    language: 'English',
    isFeatured: true,
    clicksCount: 890,
    rules: 'No financial advice. Do your own research (DYOR).',
    tags: ['crypto', 'bitcoin', 'trading', 'finance'],
  },
  {
    title: 'CSS & UI/UX Design Inspirations',
    description: 'Modern web UI designs, mobile app wireframes, and design resources shared daily.',
    platform: 'instagram',
    categorySlug: 'entertainment',
    inviteUrl: 'https://instagram.com/uidesign_inspirations_hub',
    country: 'GLOBAL',
    language: 'English',
    isFeatured: false,
    clicksCount: 215,
    rules: 'Respect creators. Credit original designers.',
    tags: ['design', 'uiux', 'creativity', 'inspiration'],
  },
  {
    title: 'Remote IT Jobs & Freelancing Community',
    description: 'Daily verified remote job postings for software engineers, designers, and copywriters.',
    platform: 'whatsapp',
    categorySlug: 'jobs',
    inviteUrl: 'https://chat.whatsapp.com/Kp7891AbCdEfGhIjKlMnOp',
    country: 'GLOBAL',
    language: 'English',
    isFeatured: true,
    clicksCount: 512,
    rules: 'Direct job postings only. No spam agencies.',
    tags: ['jobs', 'remote', 'freelance', 'careers'],
  },
  {
    title: 'PUBG Mobile & BGMI Esports Squad',
    description: 'Daily custom rooms, scrims, tournament registrations and squad recruitments.',
    platform: 'whatsapp',
    categorySlug: 'gaming',
    inviteUrl: 'https://chat.whatsapp.com/Lq1234BcDeFgHiJkLmNoPq',
    country: 'PK',
    language: 'Urdu/English',
    isFeatured: false,
    clicksCount: 678,
    rules: 'No toxic behavior. Fair play only.',
    tags: ['gaming', 'pubg', 'esports', 'scrims'],
  },
  {
    title: 'Entrepreneurs & Startup Founders Network',
    description: 'Connect with startup founders, investors, and ecommerce business owners.',
    platform: 'facebook',
    categorySlug: 'business',
    inviteUrl: 'https://facebook.com/groups/globalentrepreneursnetwork',
    country: 'GLOBAL',
    language: 'English',
    isFeatured: false,
    clicksCount: 189,
    rules: 'No unauthorized direct selling or MLM schemes.',
    tags: ['business', 'startups', 'entrepreneurship', 'networking'],
  },
  {
    title: 'University Students & Exam Prep',
    description: 'Collaborative study groups, study notes sharing, and exam preparation assistance.',
    platform: 'telegram',
    categorySlug: 'study',
    inviteUrl: 'https://t.me/universitystudyhubglobal',
    country: 'IN',
    language: 'English',
    isFeatured: false,
    clicksCount: 295,
    rules: 'Educational material sharing only.',
    tags: ['study', 'exams', 'education', 'books'],
  },
  {
    title: 'Daily Meme Vault & Humor Hub',
    description: 'Top trending internet humor, reels, and funny memes updated 24/7.',
    platform: 'snapchat',
    categorySlug: 'entertainment',
    inviteUrl: 'https://snapchat.com/add/dailymemevault',
    country: 'GLOBAL',
    language: 'English',
    isFeatured: false,
    clicksCount: 440,
    rules: 'Strictly PG-13 humor. No NSFW or offensive memes.',
    tags: ['memes', 'humor', 'entertainment', 'reels'],
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/socialnet';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('Connected! Clearing existing data...');

    await Category.deleteMany({});
    await Group.deleteMany({});
    await User.deleteMany({ role: 'admin' });

    console.log('Inserting default categories...');
    const createdCategories = await Category.insertMany(categories);
    console.log(`✓ Inserted ${createdCategories.length} categories.`);

    // Map categories by slug
    const categoryMap = {};
    createdCategories.forEach((cat) => {
      categoryMap[cat.slug] = cat._id;
    });

    console.log('Inserting default admin account...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@socialnet.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminSecurePassword123!';
    await User.create({
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log(`✓ Created Admin user: ${adminEmail}`);

    console.log('Inserting sample groups...');
    const groupsToInsert = sampleGroups.map((grp) => {
      const { categorySlug, ...rest } = grp;
      return {
        ...rest,
        category: categoryMap[categorySlug] || createdCategories[0]._id,
        status: 'active',
      };
    });

    const createdGroups = await Group.insertMany(groupsToInsert);
    console.log(`✓ Inserted ${createdGroups.length} starter groups.`);

    console.log('==========================================');
    console.log(' Database Seeded Successfully!');
    console.log(' Admin: ' + adminEmail);
    console.log('==========================================');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDB();
