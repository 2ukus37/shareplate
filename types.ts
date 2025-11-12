export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  password?: string;
  role: 'donor' | 'receiver';
  verified: boolean;
}

export interface FoodPost {
  id:string;
  donor: User;
  title: string;
  description: string;
  imageUrl: string;
  quantity: number;
  unit: string;
  pickupTime: string;
  location: string;
  distance: string;
  status: 'available' | 'pending_pickup' | 'picked_up' | 'cancelled';
  expiryDate: string;
  claimant?: User;
  latitude?: number;
  longitude?: number;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  sources?: { title: string; uri: string }[];
}