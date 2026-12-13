/**
 * Mock student marketplace listings used to seed SQLite.
 */
const mockListings = [
  {
    id: '1',
    title: 'Introduction to Algorithms (4th Edition)',
    price: 35,
    category: 'Textbooks',
    condition: 'Like New',
    sellerName: 'Sovann M.',
    campusArea: 'Engineering Building',
    status: 'Available',
    postedAt: '2026-12-12T09:30:00Z',
    description: 'Clean hardcover copy with no highlights or markings. Used for one semester.'
  },
  {
    id: '2',
    title: 'Desk Lamp with USB Charging Port',
    price: 12,
    category: 'Dorm & Desk',
    condition: 'Good',
    sellerName: 'Dara K.',
    campusArea: 'North Dorms',
    status: 'Available',
    postedAt: '2026-12-12T14:15:00Z',
    description: 'Three brightness levels, foldable arm, works well for late-night studying.'
  },
  {
    id: '3',
    title: 'Casio fx-991EX Scientific Calculator',
    price: 18,
    category: 'Electronics',
    condition: 'Good',
    sellerName: 'Nadia R.',
    campusArea: 'Science Quad',
    status: 'Available',
    postedAt: '2026-12-11T18:00:00Z',
    description: 'Approved for engineering and math exams. Includes protective slide cover.'
  },
  {
    id: '4',
    title: 'Aluminum Laptop Stand (Foldable)',
    price: 10,
    category: 'Accessories',
    condition: 'Like New',
    sellerName: 'Vicheka T.',
    campusArea: 'Main Library',
    status: 'Available',
    postedAt: '2026-12-11T11:20:00Z',
    description: 'Lightweight, fits 13–16 inch laptops, comes with cloth pouch.'
  },
  {
    id: '5',
    title: 'Campus Commuter Bicycle',
    price: 85,
    category: 'Transport',
    condition: 'Fair',
    sellerName: 'Bora L.',
    campusArea: 'Student Union',
    status: 'Reserved',
    postedAt: '2026-12-10T16:45:00Z',
    description: 'Recently oiled chain and working brakes. Includes U-lock.'
  },
  {
    id: '6',
    title: 'Graphing & Engineering Notebook Pack (3x)',
    price: 6,
    category: 'Stationery',
    condition: 'New',
    sellerName: 'Malis P.',
    campusArea: 'Design Studio',
    status: 'Available',
    postedAt: '2026-12-10T08:10:00Z',
    description: 'Three unopened A4 grid notebooks, 100 pages each.'
  }
];

module.exports = mockListings;
