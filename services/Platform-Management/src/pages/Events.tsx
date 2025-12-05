import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { EventCard } from '@/components/events/EventCard';
import { Input } from '@/components/ui/input';
import { mockEvents, categories } from '@/data/mockEvents';
import { apiService } from '@/services/api';
import { Event } from '@/types';

const Events = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [remoteEvents, setRemoteEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiService.getEvents();
        if (!isMounted) {
          return;
        }

        const items = response.items ?? [];
        const sanitized = items.map((event) => ({
          ...event,
          image: event.image || 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?w=800&q=80',
          ticketsSold: event.ticketsSold ?? 0,
        }));
        setRemoteEvents(sanitized);
      } catch (err) {
        if (!isMounted) {
          return;
        }
        console.error('Failed to load events', err);
        setError(err instanceof Error ? err.message : 'Unable to load events');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchEvents();

    return () => {
      isMounted = false;
    };
  }, [refreshIndex]);

  const allEvents = useMemo(() => {
    const combined = [...remoteEvents, ...mockEvents];
    return combined.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [remoteEvents]);

  const filteredEvents = allEvents.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 px-4">
        <div className="container mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Discover Events
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Find your next unforgettable experience
            </p>
          </motion.div>

          {/* Search and Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12 space-y-6"
          >
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg bg-card/60 backdrop-blur-glass border-border/50"
              />
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-3 justify-center">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-primary text-white shadow-glow'
                      : 'bg-card/60 backdrop-blur-glass text-foreground hover:bg-card border border-border/50'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Feedback state */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 text-muted-foreground"
            >
              Loading the latest events...
            </motion.div>
          )}

          {error && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <p className="text-destructive mb-4">{error}</p>
              <button
                onClick={() => setRefreshIndex((value) => value + 1)}
                className="px-6 py-3 rounded-lg bg-gradient-primary text-white font-semibold"
              >
                Try Again
              </button>
            </motion.div>
          )}

          {!isLoading && !error && (
            <>
              {/* Results Count */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-muted-foreground mb-8"
              >
                {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'} found
              </motion.p>

              {/* Events Grid */}
              {filteredEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredEvents.map((event, index) => (
                    <EventCard key={event.id} event={event} index={index} />
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20"
                >
                  <p className="text-xl text-muted-foreground">
                    No events found. Try adjusting your search or filters.
                  </p>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Events;
