import { Event } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/v1';

// Mock JWT token for development - in production, this would come from authentication
const MOCK_JWT_TOKEN = 'mock-jwt-token-for-development';

interface ApiResponse<T> {
  items?: T[];
  page?: number;
  per_page?: number;
}

interface TicketType {
  id: string;
  name: string;
  price: number;
  currency: string;
  available?: number;
}

interface TicketReservation {
  ticketTypeId: string;
  quantity: number;
}

interface ReservationResponse {
  reservedId: string;
  expiresAt: string;
  remaining: number;
}

interface CreateEventPayload {
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  image?: string | null;
  price: number;
  capacity: number;
  category: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MOCK_JWT_TOKEN}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async getEvents(
    searchQuery?: string,
    page: number = 1,
    perPage: number = 20
  ): Promise<ApiResponse<Event>> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (searchQuery) {
      params.append('q', searchQuery);
    }

    return this.request<ApiResponse<Event>>(`/events?${params}`);
  }

  async getEvent(eventId: string): Promise<Event> {
    const response = await this.request<{ event: Event }>(`/events/${eventId}`);
    return response.event;
  }

  async createEvent(payload: CreateEventPayload): Promise<Event> {
    return this.request<Event>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async reserveTickets(
    eventId: string,
    reservation: TicketReservation
  ): Promise<ReservationResponse> {
    return this.request<ReservationResponse>(`/events/${eventId}/reserve`, {
      method: 'POST',
      body: JSON.stringify(reservation),
    });
  }
}

export const apiService = new ApiService();
export type { TicketType, TicketReservation, ReservationResponse, CreateEventPayload };

