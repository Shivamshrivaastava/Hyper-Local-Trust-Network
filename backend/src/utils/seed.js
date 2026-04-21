import User from '../models/user.js';
import Item from '../models/item.js';
import { signPayload } from './crypto.js';

const categories = [
  'tools',
  'electronics',
  'kitchen',
  'fitness',
  'garden',
  'party',
  'office',
  'baby',
  'pets',
  'auto'
];

const productSamples = {
  tools: ['Cordless Drill', 'Multi-Tool', 'Electric Sander', 'Ladder', 'Handyman Kit'],
  electronics: ['Phone Charger', 'Bluetooth Speaker', 'Projector', 'Camera', 'Headphones'],
  kitchen: ['Air Fryer', 'Coffee Maker', 'Blender', 'Knife Set', 'Cast Iron Pan'],
  fitness: ['Yoga Mat', 'Dumbbell Set', 'Resistance Bands', 'Jump Rope', 'Exercise Bike'],
  garden: ['Lawn Mower', 'Hedge Trimmer', 'Garden Hose', 'Potting Bench', 'Wheelbarrow'],
  party: ['Portable Speaker', 'String Lights', 'Cooler Box', 'Champagne Flutes', 'Party Tent'],
  office: ['Standing Desk', 'Laptop Stand', 'Office Chair', 'Printer', 'Desk Lamp'],
  baby: ['Stroller', 'Baby Monitor', 'Car Seat', 'High Chair', 'Changing Pad'],
  pets: ['Pet Carrier', 'Dog Leash', 'Cat Tree', 'Pet Fountain', 'Pet Camera'],
  auto: ['Jump Starter', 'Tire Inflator', 'Roof Rack', 'Car Vacuum', 'GPS Mount']
};

const owners = [
  { username: 'alex', displayName: 'Alex Harper', photoUrl: 'https://i.pravatar.cc/150?img=1' },
  { username: 'maya', displayName: 'Maya Chen', photoUrl: 'https://i.pravatar.cc/150?img=2' },
  { username: 'jordan', displayName: 'Jordan Lee', photoUrl: 'https://i.pravatar.cc/150?img=3' },
  { username: 'sam', displayName: 'Sam Patel', photoUrl: 'https://i.pravatar.cc/150?img=4' },
  { username: 'tina', displayName: 'Tina Brown', photoUrl: 'https://i.pravatar.cc/150?img=5' },
  { username: 'noah', displayName: 'Noah Davis', photoUrl: 'https://i.pravatar.cc/150?img=6' },
  { username: 'leah', displayName: 'Leah Kim', photoUrl: 'https://i.pravatar.cc/150?img=7' },
  { username: 'lucas', displayName: 'Lucas Rivera', photoUrl: 'https://i.pravatar.cc/150?img=8' },
  { username: 'nina', displayName: 'Nina Alvarez', photoUrl: 'https://i.pravatar.cc/150?img=9' },
  { username: 'diego', displayName: 'Diego Martin', photoUrl: 'https://i.pravatar.cc/150?img=10' }
];

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choose(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function buildDescription(category, title) {
  return `Shared ${category} gear for neighbourhood use — ${title} available for short-term lending.`;
}

function randomLocation() {
  const baseLat = 40.73061;
  const baseLng = -73.935242;
  return {
    type: 'Point',
    coordinates: [
      baseLng + (Math.random() - 0.5) * 0.25,
      baseLat + (Math.random() - 0.5) * 0.2
    ]
  };
}

export async function seedDatabase() {
  const currentItemCount = await Item.countDocuments();
  if (currentItemCount >= 1000) {
    console.log(`Database already has ${currentItemCount} items. Skipping seed.`);
    return;
  }

  const userCount = await User.countDocuments();
  if (userCount < owners.length) {
    await User.deleteMany({});
    await User.insertMany(
      owners.map((owner) => ({
        ...owner,
        publicKey: `PUBLIC_KEY_${owner.username.toUpperCase()}`,
        role: choose(['borrower', 'lender'])
      }))
    );
  }

  const users = await User.find().lean();
  if (!users.length) {
    throw new Error('Unable to create or load seed users');
  }

  const itemsToCreate = 1000 - currentItemCount;
  const newItems = [];

  for (let index = 0; index < itemsToCreate; index += 1) {
    const category = categories[index % categories.length];
    const title = choose(productSamples[category]);
    const owner = users[index % users.length];
    const inventory = {
      type: category,
      title,
      description: buildDescription(category, title),
      quantity: getRandomInt(1, 5),
      tags: [category, 'local', 'shared'],
      metadata: { condition: choose(['new', 'good', 'well-used']), brand: choose(['Generic', 'Community', 'UrbanShare']) }
    };

    const payload = `${owner._id}:${title}:${Date.now()}`;
    newItems.push({
      ownerId: owner._id,
      ownerName: owner.displayName,
      ownerPhoto: owner.photoUrl,
      isAvailable: true,
      verified: true,
      availabilitySignature: signPayload(payload),
      lastVerifiedAt: new Date(),
      location: randomLocation(),
      inventory,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      category,
      visibility: 'public'
    });
  }

  await Item.insertMany(newItems);
  console.log(`Seeded ${itemsToCreate} products across ${categories.length} categories.`);
}
