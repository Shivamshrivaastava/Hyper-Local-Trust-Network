import { Router } from 'express';
import Item from '../models/item.js';
import User from '../models/user.js';
import { signPayload } from '../utils/crypto.js';

const router = Router();

const CATEGORIES = ['Tools', 'Electronics', 'Books', 'Furniture', 'Kitchen', 'Sports', 'Toys', 'Clothing', 'Gardening', 'Auto'];

const PRODUCTS_BY_CATEGORY = {
  Tools: ['Hammer', 'Drill', 'Saw', 'Wrench', 'Screwdriver', 'Level', 'Tape Measure', 'Chisel', 'Pliers', 'Mallet', 'File', 'Clamp', 'Vice', 'Hacksaw', 'Jigsaw', 'Router', 'Sander', 'Impact Driver', 'Circular Saw', 'Stud Finder'],
  Electronics: ['Laptop', 'Monitor', 'Keyboard', 'Mouse', 'Headphones', 'Speaker', 'Phone', 'Tablet', 'Charger', 'USB Cable', 'Power Bank', 'Router', 'Printer', 'Scanner', 'Camera', 'Projector', 'Microphone', 'Webcam', 'HDMI Cable', 'Adapter'],
  Books: ['Fiction Novel', 'Science Book', 'History Guide', 'Self-Help', 'Cookbook', 'Travel Guide', 'Biography', 'Mystery', 'Romance', 'Thriller', 'Fantasy', 'Poetry', 'Essay', 'Memoir', 'Children Book', 'Comic', 'Magazine', 'Dictionary', 'Atlas', 'Textbook'],
  Furniture: ['Chair', 'Table', 'Desk', 'Bookshelf', 'Sofa', 'Bed', 'Cabinet', 'Dresser', 'Nightstand', 'Ottoman', 'Bench', 'Stool', 'Wardrobe', 'Couch', 'Armchair', 'Writing Desk', 'Coffee Table', 'Side Table', 'Storage Box', 'Shelving Unit'],
  Kitchen: ['Blender', 'Mixer', 'Toaster', 'Microwave', 'Kettle', 'Pots', 'Pans', 'Knives', 'Cutting Board', 'Utensils', 'Plates', 'Bowls', 'Glasses', 'Cups', 'Fork', 'Spoon', 'Can Opener', 'Peeler', 'Grater', 'Colander'],
  Sports: ['Bicycle', 'Basketball', 'Football', 'Tennis Racket', 'Baseball Bat', 'Roller Skates', 'Skateboard', 'Surfboard', 'Yoga Mat', 'Dumbbells', 'Treadmill', 'Elliptical', 'Boxing Gloves', 'Helmet', 'Shin Guards', 'Running Shoes', 'Hiking Boots', 'Backpack', 'Tennis Ball', 'Jump Rope'],
  Toys: ['LEGO Set', 'Action Figure', 'Board Game', 'Puzzle', 'Doll', 'Toy Car', 'Model Kit', 'Video Game', 'Trading Cards', 'Plush Toy', 'Blocks', 'Ball', 'Yo-Yo', 'Kite', 'Frisbee', 'Bike Helmet', 'Skates', 'Scooter', 'Kite String', 'Remote Control Toy'],
  Clothing: ['T-Shirt', 'Jeans', 'Sweater', 'Jacket', 'Shoes', 'Socks', 'Hat', 'Scarf', 'Gloves', 'Shorts', 'Dress', 'Skirt', 'Pants', 'Coat', 'Suit', 'Tie', 'Belt', 'Underwear', 'Hoodie', 'Vest'],
  Gardening: ['Shovel', 'Rake', 'Hoe', 'Wheelbarrow', 'Pruning Shears', 'Watering Can', 'Garden Hose', 'Gloves', 'Pot', 'Seeds', 'Soil', 'Fertilizer', 'Compost', 'Trellis', 'Fence', 'Gate', 'Lawn Mower', 'Hedge Trimmer', 'Leaf Blower', 'Sprinkler'],
  Auto: ['Jack', 'Jumper Cables', 'Tire Gauge', 'Flashlight', 'Tool Kit', 'Oil', 'Filter', 'Spark Plugs', 'Battery', 'Wiper Blades', 'Floor Mat', 'Air Freshener', 'Tire Chain', 'Funnel', 'Degreaser', 'Polish', 'Wax', 'Sealant', 'Touch-up Paint', 'Door Lock']
};

// Seed endpoint
router.post('/seed', async (req, res) => {
  try {
    // Check if items already exist
    const existingCount = await Item.countDocuments();
    if (existingCount > 100) {
      return res.json({ message: 'Database already seeded', count: existingCount });
    }

    // Get or create test users
    let users = await User.find().limit(10);
    if (users.length === 0) {
      const testUsers = [];
      for (let i = 0; i < 10; i++) {
        const user = await User.create({
          username: `lender${i}`,
          displayName: `Lender ${i}`,
          publicKey: `key-${i}`,
          photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=user${i}`,
          role: 'lender'
        });
        testUsers.push(user);
      }
      users = testUsers;
    }

    // Generate 1000+ products
    const items = [];
    let productIndex = 0;
    const baseCoordinates = [-74.006, 40.7128]; // NYC coordinates

    for (const category of CATEGORIES) {
      const productNames = PRODUCTS_BY_CATEGORY[category] || [];
      const itemsPerCategory = Math.ceil(1000 / CATEGORIES.length);

      for (let i = 0; i < itemsPerCategory; i++) {
        const productName = productNames[i % productNames.length];
        const user = users[productIndex % users.length];
        const variantNumber = Math.floor(i / productNames.length) + 1;
        const title = variantNumber > 1 ? `${productName} #${variantNumber}` : productName;

        const item = {
          ownerId: user._id,
          ownerName: user.displayName,
          ownerPhoto: user.photoUrl,
          isAvailable: Math.random() > 0.2,
          verified: Math.random() > 0.3,
          availabilitySignature: signPayload(`${user._id}:${title}:${Date.now()}`),
          lastVerifiedAt: new Date(),
          location: {
            type: 'Point',
            coordinates: [
              baseCoordinates[0] + (Math.random() - 0.5) * 0.05,
              baseCoordinates[1] + (Math.random() - 0.5) * 0.05
            ]
          },
          radiusMeters: 1500,
          inventory: {
            type: 'item',
            title,
            description: `High-quality ${title} available for borrowing. In good condition and ready to use.`,
            quantity: Math.floor(Math.random() * 5) + 1,
            tags: [category.toLowerCase(), 'verified', 'neighbourhood'],
            metadata: { condition: 'good', lastUsed: new Date() }
          },
          category,
          visibility: 'neighbourhood'
        };

        items.push(item);
        productIndex++;
      }
    }

    // Insert all items in batches
    const batchSize = 100;
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      await Item.insertMany(batch);
    }

    res.json({ message: 'Database seeded successfully', count: items.length });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  const { lat, lng, radius = '1500', category, q } = req.query;
  const filter = { isAvailable: true, visibility: { $in: ['neighbourhood', 'public'] } };

  if (category) {
    filter.category = { $regex: `^${category}$`, $options: 'i' };
  }

  if (q) {
    filter['inventory.title'] = { $regex: q, $options: 'i' };
  }

  if (lat && lng) {
    filter.location = {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(radius)
      }
    };
  }

  const items = await Item.find(filter).limit(80).lean();
  return res.json(items);
});

// Get all products with pagination
router.get('/all', async (req, res) => {
  const { limit = '100', skip = '0', category, q } = req.query;
  const parsedLimit = Math.min(Number(limit) || 100, 2000);
  const parsedSkip = Number(skip) || 0;
  const filter = { visibility: { $in: ['neighbourhood', 'public'] } };

  if (category) {
    filter.category = { $regex: `^${category}$`, $options: 'i' };
  }

  if (q) {
    filter['inventory.title'] = { $regex: q, $options: 'i' };
  }

  const items = await Item.find(filter)
    .sort({ createdAt: -1 })
    .skip(parsedSkip)
    .limit(parsedLimit)
    .lean();
  
  const total = await Item.countDocuments(filter);
  return res.json({ items, total, limit: parsedLimit, skip: parsedSkip });
});

// Get products by category
router.get('/category/:category', async (req, res) => {
  const { category } = req.params;
  const { limit = '100', skip = '0', q } = req.query;
  const parsedLimit = Math.min(Number(limit) || 100, 2000);
  const parsedSkip = Number(skip) || 0;
  const filter = {
    category: { $regex: `^${category}$`, $options: 'i' },
    visibility: { $in: ['neighbourhood', 'public'] }
  };

  if (q) {
    filter['inventory.title'] = { $regex: q, $options: 'i' };
  }

  const items = await Item.find(filter)
    .sort({ createdAt: -1 })
    .skip(parsedSkip)
    .limit(parsedLimit)
    .lean();
  
  const total = await Item.countDocuments(filter);
  return res.json({ items, total, limit: parsedLimit, skip: parsedSkip });
});


router.post('/', async (req, res) => {
  const payload = req.body;
  const user = await User.findById(payload.ownerId).lean();
  if (!user) {
    return res.status(404).json({ error: 'Owner not found' });
  }

  const item = await Item.create({
    ...payload,
    ownerName: user.displayName,
    ownerPhoto: user.photoUrl,
    availabilitySignature: signPayload(`${payload.ownerId}:${payload.inventory.title}:${Date.now()}`),
    lastVerifiedAt: new Date(),
    location: {
      type: 'Point',
      coordinates: [payload.location.longitude, payload.location.latitude]
    }
  });

  res.status(201).json(item);
});

router.get('/:id', async (req, res) => {
  const item = await Item.findById(req.params.id).lean();
  if (!item) return res.status(404).json({ error: 'Item not found' });
  return res.json(item);
});

router.patch('/:id', async (req, res) => {
  const update = req.body;
  if (update.location) {
    update.location = { type: 'Point', coordinates: [update.location.longitude, update.location.latitude] };
  }
  const item = await Item.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
  if (!item) return res.status(404).json({ error: 'Item not found' });
  return res.json(item);
});

router.post('/:id/verify', async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const signaturePayload = `${item.ownerId}:${item.inventory.title}:${Date.now()}`;
  item.availabilitySignature = signPayload(signaturePayload);
  item.lastVerifiedAt = new Date();
  item.verified = true;
  await item.save();

  return res.json({ verified: true, availabilitySignature: item.availabilitySignature, lastVerifiedAt: item.lastVerifiedAt });
});

export default router;
