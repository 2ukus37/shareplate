import { User, FoodPost } from './types';

export const mockUsersDb: User[] = [
  { id: 'user-1', name: 'Corner Bakery', avatarUrl: 'https://images.unsplash.com/photo-1568254183919-78a4f43a2877?w=100&h=100&fit=crop&q=80', email: 'bakery@test.com', password: 'password123', role: 'donor', verified: true },
  { id: 'user-2', name: 'Fresh Foods Grocer', avatarUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&h=100&fit=crop&q=80', email: 'grocer@test.com', password: 'password123', role: 'donor', verified: true },
  { id: 'user-3', name: 'Maria\'s Kitchen', avatarUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=100&h=100&fit=crop&q=80', email: 'maria@test.com', password: 'password123', role: 'donor', verified: true },
  { id: 'user-current', name: 'Alex', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&q=80', email: 'alex@test.com', password: 'password123', role: 'receiver', verified: true },
];

const getFutureDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
}

export const mockFoodPosts: FoodPost[] = [
  {
    id: 'post-1',
    donor: mockUsersDb[0],
    title: 'Box of Assorted Pastries',
    description: 'A dozen delicious pastries, including croissants and danishes. Perfect for breakfast.',
    imageUrl: 'https://images.unsplash.com/photo-1582293041079-7814c2f12063?w=600&h=400&fit=crop&q=80',
    quantity: 12,
    unit: 'pastries',
    pickupTime: 'Today, 4:00 PM - 6:00 PM',
    location: '123 Main St, Los Angeles',
    distance: '0.5 miles away',
    status: 'available',
    expiryDate: getFutureDate(2),
    latitude: 34.0522,
    longitude: -118.2437,
  },
  {
    id: 'post-2',
    donor: mockUsersDb[1],
    title: 'Fresh Organic Salads',
    description: 'Three containers of mixed green salads with vinaigrette. Freshly made today.',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop&q=80',
    quantity: 3,
    unit: 'containers',
    pickupTime: 'Today, until 8:00 PM',
    location: '456 Oak Ave, Los Angeles',
    distance: '1.2 miles away',
    status: 'available',
    expiryDate: getFutureDate(1),
    latitude: 34.056,
    longitude: -118.245,
  },
  {
    id: 'post-3',
    donor: mockUsersDb[2],
    title: 'Hearty Lentil Soup',
    description: 'A large pot of homemade vegetarian lentil soup. Bring your own container. Serves 4-6.',
    imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=600&h=400&fit=crop&q=80',
    quantity: 6,
    unit: 'servings',
    pickupTime: 'Today, 6:00 PM - 7:00 PM',
    location: '789 Pine Ln, Apt 2B, Los Angeles',
    distance: '2.5 miles away',
    status: 'available',
    expiryDate: getFutureDate(3),
    latitude: 34.049,
    longitude: -118.25,
  },
  {
    id: 'post-4',
    donor: mockUsersDb[0],
    title: 'Sourdough Bread Loaves',
    description: 'Two freshly baked sourdough loaves. Baked this morning.',
    imageUrl: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a8e2d6?w=600&h=400&fit=crop&q=80',
    quantity: 0,
    unit: 'loaves',
    pickupTime: 'Now - 5:00 PM',
    location: '123 Main St, Los Angeles',
    distance: '0.5 miles away',
    status: 'picked_up',
    claimant: mockUsersDb[3],
    expiryDate: getFutureDate(-1), // Expired yesterday
    latitude: 34.0522,
    longitude: -118.2437,
  },
];