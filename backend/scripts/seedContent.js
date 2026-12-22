/* eslint-disable no-console */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const ensureSettings = require('../utils/ensureSettings');
const Program = require('../models/Program');
const Gallery = require('../models/Gallery');
const Impact = require('../models/Impact');

// Every seeded item below uses publicly available information from the official
// Africa New Life Ministries website or the branch history supplied by the owner.
// News, events, contact details, staff and financial figures are intentionally left empty.
const programs = [
  {
    title: 'Educational Sponsorship',
    slug: 'educational-sponsorship',
    category: 'Education',
    summary: 'Giving children the opportunity to learn, grow, and build a better future.',
    description:
      'Education is at the heart of our work in Bugesera. Through child sponsorship, students receive support with school fees, scholastic materials, uniforms, and the encouragement they need to stay in school.\n\nSponsorship also connects children to center days, camps, tutoring, and caring mentors. Our goal is not only to keep children in the classroom, but to help them discover their God-given potential and build a future filled with hope.',
    image: '/images/hero-boy.jpg',
    status: 'published',
    featured: true,
    order: 1,
  },
  {
    title: 'Growing Faith',
    slug: 'growing-faith',
    category: 'Church Ministry',
    summary: 'Sharing the Gospel and helping people grow in Christ.',
    description:
      "New Life Bible Church in Bugesera held its first service in September 2012, outdoors under a tent. The church building was completed in Fall 2015, and the church has continued to serve the community ever since.\n\nThrough worship, prayer, discipleship, and pastoral care, we want every person to know the love of Jesus Christ and to grow in a living faith that shapes their family, work, and community.",
    image: '/images/youth-group.jpg',
    status: 'published',
    featured: true,
    order: 2,
  },
  {
    title: 'Healthy Body',
    slug: 'healthy-body',
    category: 'Health',
    summary: 'Promoting health and well-being for stronger communities.',
    description:
      'Children cannot learn or thrive when their health needs are unmet. Our health work focuses on preventive care, community health checks, health education, and practical support for families.\n\nCommunity health workers and nurses help identify concerns early and connect children and families with the care they need. We also come alongside families facing medical costs that would otherwise be out of reach.',
    image: '/images/health-check.jpg',
    status: 'published',
    featured: true,
    order: 3,
  },
  {
    title: 'Community Development',
    slug: 'community-development',
    category: 'Community Development',
    summary: 'Building a hopeful and prosperous community.',
    description:
      'We believe lasting change happens when we work alongside local families, churches, and leaders. Community development includes food and care initiatives, household support, agricultural projects, and opportunities for families to build sustainable livelihoods.\n\nTogether, we are working toward a Bugesera where children are nourished, families are strengthened, and communities can flourish.',
    image: '/images/garden-children.jpg',
    status: 'published',
    featured: true,
    order: 4,
  },
];

const gallery = [
  {
    title: 'Learning with joy',
    imageUrl: '/images/hero-boy.jpg',
    description: 'A student smiling with classmates in a Bugesera classroom.',
    category: 'Education',
  },
  {
    title: 'Writing on the chalkboard',
    imageUrl: '/images/hero-girl.jpg',
    description: 'A young student practices her writing at the chalkboard.',
    category: 'Education',
  },
  {
    title: 'Focused in class',
    imageUrl: '/images/hero-students.jpg',
    description: 'Students concentrating on their schoolwork in class.',
    category: 'Education',
  },
  {
    title: 'Youth community gathering',
    imageUrl: '/images/youth-group.jpg',
    description: 'Young people gathered together outside a community building.',
    category: 'Community',
  },
  {
    title: 'A mother and her children',
    imageUrl: '/images/family.jpg',
    description: 'A mother sits with her two children in their school uniforms.',
    category: 'Children',
  },
  {
    title: 'Community health check',
    imageUrl: '/images/health-check.jpg',
    description: 'A nurse checks a child during a community health visit.',
    category: 'Community',
  },
  {
    title: 'Harvest from the garden',
    imageUrl: '/images/garden-children.jpg',
    description: 'Children holding fresh greens grown in a community garden.',
    category: 'Projects',
  },
  {
    title: 'The hills of Bugesera',
    imageUrl: '/images/bugesera-landscape.jpg',
    description: 'The landscape of Bugesera District, Rwanda.',
    category: 'Community',
  },
  {
    title: 'A farmer in Bugesera',
    imageUrl: '/images/woman-farmer.jpg',
    description: 'A smiling community member in a field in Bugesera.',
    category: 'Community',
  },
  {
    title: 'Fresh greens',
    imageUrl: '/images/boy-greens.jpg',
    description: 'A young student holding freshly harvested greens.',
    category: 'Projects',
  },
  {
    title: 'Tending the garden',
    imageUrl: '/images/garden-worker.png',
    description: 'A community member cares for a vegetable garden.',
    category: 'Projects',
  },
  {
    title: 'Keyhole garden',
    imageUrl: '/images/keyhole-garden.png',
    description: 'A keyhole garden used to grow nutritious vegetables.',
    category: 'Projects',
  },
  {
    title: 'Bugesera community',
    imageUrl: '/images/bugesera-community.jpg',
    description: 'A view of the community in Bugesera District.',
    category: 'Community',
  },
  {
    title: 'Children at school',
    imageUrl: '/images/children-strip.jpg',
    description: 'Children smiling together at school.',
    category: 'Children',
  },
];

const impactMetrics = [
  {
    metricName: 'Students sponsored in Bugesera',
    value: '1,700+',
    description:
      "More than 1,700 students are sponsored in the Bugesera community, according to Africa New Life Ministries' official Bugesera community profile.",
    order: 1,
    visible: true,
  },
];

async function main() {
  await connectDB();
  await ensureSettings();
  console.log('[seed] Site settings ready.');

  if ((await Program.countDocuments()) === 0) {
    await Program.insertMany(programs);
    console.log(`[seed] Added ${programs.length} published programs.`);
  } else {
    console.log('[seed] Programs already exist — skipped.');
  }

  if ((await Gallery.countDocuments()) === 0) {
    await Gallery.insertMany(gallery);
    console.log(`[seed] Added ${gallery.length} gallery photos.`);
  } else {
    console.log('[seed] Gallery already has content — skipped.');
  }

  if ((await Impact.countDocuments()) === 0) {
    await Impact.insertMany(impactMetrics);
    console.log(`[seed] Added ${impactMetrics.length} verified impact metric(s).`);
  } else {
    console.log('[seed] Impact metrics already exist — skipped.');
  }

  console.log('\n[seed] Done. News, events, contact details and giving details remain intentionally empty for the branch to add.');
}

main()
  .catch((error) => {
    console.error('[seed] Failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close().catch(() => {});
  });
