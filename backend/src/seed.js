// Seeds the store with a handful of demo "courses". The .mp4 files are
// Google's public GTV sample-bucket videos (open test assets, safe to embed
// for a demo) standing in for real lecture recordings — swap the `src`
// field for your own hosted/streamed lecture files in production.
const db = require('./db');

const VIDEOS = [
  {
    title: 'React Hooks, State & the Component Lifecycle',
    category: 'Web Development',
    instructor: 'Priya Menon',
    description:
      'A practical walkthrough of useState, useEffect and custom hooks, with patterns for keeping components predictable.',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: 596,
    accent: 'gold',
  },
  {
    title: 'Designing REST APIs with Node & Express',
    category: 'Backend & APIs',
    instructor: 'Arjun Rao',
    description:
      'Route design, middleware, error handling and versioning conventions for APIs that are pleasant to consume.',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: 653,
    accent: 'teal',
  },
  {
    title: 'Database Modelling: Relational vs Document Stores',
    category: 'Databases',
    instructor: 'Fatima Sheikh',
    description:
      'When to reach for normalized tables versus flexible documents, illustrated with a real schema migration.',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: 15,
    accent: 'rose',
  },
  {
    title: 'Automation Testing Fundamentals with Playwright',
    category: 'Testing & QA',
    instructor: 'Devansh Kulkarni',
    description:
      'Writing resilient end-to-end tests: selectors, waits, fixtures and running a suite in CI.',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: 15,
    accent: 'gold',
  },
  {
    title: 'Reading a Balance Sheet Like an Analyst',
    category: 'Finance & Business',
    instructor: 'Meera Iyer',
    description:
      'Assets, liabilities and equity in plain language, with a walkthrough of a real listed company filing.',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    duration: 60,
    accent: 'teal',
  },
  {
    title: 'System Design Primer: Scaling a Read-Heavy App',
    category: 'Computer Science',
    instructor: 'Karan Bhatt',
    description:
      'Caching layers, read replicas and CDNs — the first five decisions to make when traffic grows.',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    duration: 888,
    accent: 'rose',
  },
];

function seed() {
  const existing = db.videos.all();
  if (existing.length > 0) {
    console.log(`Seed skipped — ${existing.length} videos already in store.`);
    return;
  }
  VIDEOS.forEach((v) => db.videos.insert(v));
  console.log(`Seeded ${VIDEOS.length} videos.`);
}

if (require.main === module) {
  seed();
}

module.exports = seed;
