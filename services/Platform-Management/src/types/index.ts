export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  image: string;
  price: number;
  capacity: number;
  category: string;
  organizerId: string;
  organizerName: string;
  ticketsSold: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'attendee' | 'organizer';
  avatar?: string;
}

export interface Ticket {
  id: string;
  eventId: string;
  userId: string;
  purchaseDate: string;
  quantity: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
}

export interface CreateEventFormData {
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  capacity: number;
  price: number;
  category: string;
  image: File | null;
}
