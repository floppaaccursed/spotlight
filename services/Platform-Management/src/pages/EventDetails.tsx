import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Clock, ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { mockEvents } from '@/data/mockEvents';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiService } from '@/services/api';
import { Event } from '@/types';

const EventDetails = () => {
  const { id } = useParams();
  const mockEvent = useMemo(() => mockEvents.find((e) => e.id === id), [id]);
  const [event, setEvent] = useState<Event | null>(mockEvent || null);
  const [loading, setLoading] = useState(!mockEvent);
  const [error, setError] = useState<string | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [ticketQuantity, setTicketQuantity] = useState(1);

  useEffect(() => {
    if (mockEvent || !id) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError(null);
        const fetchedEvent = await apiService.getEvent(id);
        if (isMounted) {
          setEvent(fetchedEvent);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load event');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    return () => {
      isMounted = false;
    };
  }, [id, mockEvent]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-20 px-4 text-center">
          <p className="text-muted-foreground">Loading event details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!event || error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-20 px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">{error ? 'Something went wrong' : 'Event Not Found'}</h1>
          {error && <p className="text-muted-foreground mb-4">{error}</p>}
          <Link to="/events">
            <GradientButton>Browse Events</GradientButton>
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const totalPrice = event.price * ticketQuantity;
  const availableTickets = Math.max(event.capacity - event.ticketsSold, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Back Button */}
          <Link to="/events">
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Events
            </motion.button>
          </Link>

          {/* Event Image */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative h-96 rounded-xl overflow-hidden mb-8 shadow-glow"
          >
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
            <div className="absolute bottom-8 left-8">
              <span className="inline-block bg-gradient-primary text-white px-4 py-2 rounded-full text-sm font-semibold shadow-glass mb-4">
                {event.category}
              </span>
              <h1 className="text-5xl font-bold text-white mb-2">{event.title}</h1>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Event Info */}
              <GlassCard className="p-8">
                <h2 className="text-2xl font-bold text-foreground mb-6">Event Details</h2>
                
                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-primary p-3 rounded-lg">
                      <Calendar className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Date</p>
                      <p className="font-semibold text-foreground">{formatDate(event.date)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-primary p-3 rounded-lg">
                      <Clock className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-semibold text-foreground">{event.time}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-primary p-3 rounded-lg">
                      <MapPin className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-semibold text-foreground">{event.venue}</p>
                      <p className="text-sm text-muted-foreground">{event.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-primary p-3 rounded-lg">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Capacity</p>
                      <p className="font-semibold text-foreground">
                        {availableTickets} tickets available
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border/50 pt-6">
                  <h3 className="text-xl font-bold text-foreground mb-4">About This Event</h3>
                  <p className="text-muted-foreground leading-relaxed">{event.description}</p>
                </div>
              </GlassCard>

              {/* Organizer Info */}
              <GlassCard className="p-8">
                <h3 className="text-xl font-bold text-foreground mb-4">Organized By</h3>
                <p className="text-lg font-semibold text-primary">{event.organizerName}</p>
              </GlassCard>
            </div>

            {/* Booking Card */}
            <div className="lg:col-span-1">
              <GlassCard className="p-8 sticky top-24">
                <div className="mb-6">
                  <p className="text-sm text-muted-foreground mb-2">Price per ticket</p>
                  <p className="text-4xl font-bold text-primary">${event.price}</p>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <Label htmlFor="quantity" className="text-sm font-medium mb-2 block">
                      Number of Tickets
                    </Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      max={availableTickets}
                      value={ticketQuantity}
                      onChange={(e) => setTicketQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="bg-background/50"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-border/50">
                    <span className="font-semibold">Total</span>
                    <span className="text-2xl font-bold text-primary">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                <GradientButton
                  size="lg"
                  className="w-full"
                  onClick={() => setShowCheckout(true)}
                  disabled={availableTickets === 0}
                >
                  {availableTickets > 0 ? 'Buy Tickets' : 'Sold Out'}
                </GradientButton>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  Secure checkout • Instant confirmation
                </p>
              </GlassCard>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="bg-card/95 backdrop-blur-glass">
          <DialogHeader>
            <DialogTitle className="text-2xl">Complete Your Purchase</DialogTitle>
            <DialogDescription>
              You're purchasing {ticketQuantity} {ticketQuantity === 1 ? 'ticket' : 'tickets'} for {event.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-gradient-subtle p-4 rounded-lg">
              <div className="flex justify-between mb-2">
                <span>Tickets ({ticketQuantity}x)</span>
                <span className="font-semibold">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Service Fee</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t border-border/50">
                <span>Total</span>
                <span className="text-primary">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="your@email.com" />
              </div>
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" />
              </div>
            </div>

            <GradientButton
              size="lg"
              className="w-full"
              onClick={() => {
                setShowCheckout(false);
                // In a real app, this would process payment
                alert('Payment successful! Check your email for confirmation.');
              }}
            >
              Confirm Purchase
            </GradientButton>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default EventDetails;
