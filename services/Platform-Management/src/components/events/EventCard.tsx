import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Event } from '@/types';
import { GlassCard } from '@/components/ui/glass-card';

interface EventCardProps {
  event: Event;
  index?: number;
}

export const EventCard = ({ event, index = 0 }: EventCardProps) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Link to={`/events/${event.id}`}>
        <GlassCard variant="hover" className="overflow-hidden h-full">
          <div className="relative h-48 overflow-hidden">
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute top-4 right-4 bg-gradient-primary text-white px-3 py-1 rounded-full text-sm font-semibold shadow-glass">
              {event.category}
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-1">
              {event.title}
            </h3>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{formatDate(event.date)} • {event.time}</span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="line-clamp-1">{event.venue}, {event.location}</span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Ticket className="h-4 w-4 text-primary" />
                <span>{event.capacity - event.ticketsSold} tickets left</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              <div>
                <span className="text-2xl font-bold text-primary">
                  ${event.price}
                </span>
              </div>
              <span className="text-sm font-medium text-primary">
                View Details →
              </span>
            </div>
          </div>
        </GlassCard>
      </Link>
    </motion.div>
  );
};
