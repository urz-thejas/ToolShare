const Category = require('../models/Category');
const Tool = require('../models/Tool');
const User = require('../models/User');

const seedCategories = [
  { name: 'Power Tools', slug: 'power-tools', description: 'Drills, saws, sanders, grinders' },
  { name: 'Gardening', slug: 'gardening', description: 'Lawnmowers, trimmers, shovels, pruners' },
  { name: 'Ladders', slug: 'ladders', description: 'Step ladders, extension ladders, scaffolding' },
  { name: 'Cameras', slug: 'cameras', description: 'DSLRs, lenses, tripods, lighting equipment' },
  { name: 'Projectors', slug: 'projectors', description: 'HD projectors, portable screens, audio gear' },
  { name: 'Cleaning', slug: 'cleaning', description: 'Pressure washers, vacuum cleaners, carpet cleaners' },
  { name: 'Sports', slug: 'sports', description: 'Camping gear, bicycles, tennis rackets, kayaks' },
  { name: 'Vehicles', slug: 'vehicles', description: 'Trailers, roof racks, car diagnostic tools' },
];

const seedData = async () => {
  try {
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      await Category.insertMany(seedCategories);
      console.log('Seeded initial categories successfully.');
    }

    // Seed dummy owner & sample tools if no tools exist
    const toolCount = await Tool.countDocuments();
    if (toolCount === 0) {
      let sampleOwner = await User.findOne({ email: 'owner@toolshare.in' });
      if (!sampleOwner) {
        sampleOwner = await User.create({
          firebaseUid: 'seed_owner_uid_123',
          name: 'Rajesh Kumar',
          email: 'owner@toolshare.in',
          phone: '+91 98765 43210',
          role: 'user',
          isOwnerModeEnabled: true,
        });
      }

      const powerToolsCat = await Category.findOne({ slug: 'power-tools' });
      const gardeningCat = await Category.findOne({ slug: 'gardening' });
      const cleaningCat = await Category.findOne({ slug: 'cleaning' });
      const laddersCat = await Category.findOne({ slug: 'ladders' });

      if (powerToolsCat && gardeningCat) {
        await Tool.insertMany([
          {
            ownerId: sampleOwner._id,
            categoryId: powerToolsCat._id,
            name: 'Bosch Professional Cordless Drill GSB 18V-55',
            description: 'Powerful 18V impact driver and hammer drill. Includes 2x 4.0Ah Li-ion batteries, fast charger, and 50-piece bit set in hard case. Ideal for masonry, wood, and metal drilling.',
            images: ['https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80'],
            pricePerDay: 450,
            depositAmount: 1500,
            minRentalDays: 1,
            maxRentalDays: 14,
            status: 'active',
            location: { city: 'Bengaluru', address: 'Koramangala, 4th Block' },
            pickupInstructions: 'Available after 9 AM on weekdays. Contact via phone before arrival.',
            avgRating: 4.8,
            totalReviews: 12,
            viewCount: 145,
          },
          {
            ownerId: sampleOwner._id,
            categoryId: powerToolsCat._id,
            name: 'Makita Circular Saw 185mm 1800W',
            description: 'Heavy duty circular saw for clean wood cutting. Comes with guide fence and dust extraction adapter. Perfect for DIY furniture and carpentry.',
            images: ['https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80'],
            pricePerDay: 600,
            depositAmount: 2000,
            minRentalDays: 1,
            maxRentalDays: 7,
            status: 'active',
            location: { city: 'Bengaluru', address: 'Indiranagar' },
            avgRating: 4.6,
            totalReviews: 8,
            viewCount: 98,
          },
          {
            ownerId: sampleOwner._id,
            categoryId: gardeningCat._id,
            name: 'Kärcher High Pressure Washer K 3 Compact',
            description: '120 bar pressure washer for patio, car, and driveway cleaning. Includes Vario Power spray lance and dirt blaster nozzle.',
            images: ['https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80'],
            pricePerDay: 700,
            depositAmount: 2500,
            minRentalDays: 1,
            maxRentalDays: 5,
            status: 'active',
            location: { city: 'Bengaluru', address: 'HSR Layout' },
            avgRating: 4.9,
            totalReviews: 15,
            viewCount: 210,
          },
          {
            ownerId: sampleOwner._id,
            categoryId: laddersCat._id,
            name: 'Heavy Duty 12-in-1 Aluminium Folding Ladder 12ft',
            description: 'Multi-purpose ladder converts to step ladder, extension ladder, and scaffold. Supports up to 150kg. Rubber feet for safe stability.',
            images: ['https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80'],
            pricePerDay: 350,
            depositAmount: 1000,
            minRentalDays: 1,
            maxRentalDays: 10,
            status: 'active',
            location: { city: 'Bengaluru', address: 'Whitefield' },
            avgRating: 4.7,
            totalReviews: 6,
            viewCount: 88,
          },
        ]);
        console.log('Seeded sample tools successfully.');
      }
    }
  } catch (err) {
    console.error('Seed Error:', err.message);
  }
};

module.exports = seedData;
