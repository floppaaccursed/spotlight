import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Calendar, DollarSign, Users, TrendingUp } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { mockEvents } from '@/data/mockEvents';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<'events' | 'sales' | 'settings'>('events');

  // Mock user events (filter mockEvents to show only user's events)
  const userEvents = mockEvents.slice(0, 3);

  const stats = [
    { label: 'Total Events', value: '12', icon: Calendar, color: 'from-purple-500 to-blue-500' },
    { label: 'Tickets Sold', value: '1,234', icon: Users, color: 'from-blue-500 to-cyan-500' },
    { label: 'Revenue', value: '$45,678', icon: DollarSign, color: 'from-cyan-500 to-teal-500' },
    { label: 'Growth', value: '+23%', icon: TrendingUp, color: 'from-teal-500 to-green-500' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  <span className="bg-gradient-primary bg-clip-text text-transparent">
                    Organizer Dashboard
                  </span>
                </h1>
                <p className="text-muted-foreground">Manage your events and track performance</p>
              </div>
              <Link to="/dashboard/create-event">
                <GradientButton size="lg">
                  <Plus className="mr-2 h-5 w-5" />
                  Create Event
                </GradientButton>
              </Link>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard variant="hover" className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`bg-gradient-to-br ${stat.color} p-3 rounded-lg shadow-glass`}>
                      <stat.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-foreground mb-1">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-border/50">
            {(['events', 'sales', 'settings'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-2 font-semibold capitalize transition-colors relative ${
                  activeTab === tab ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-primary"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'events' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-foreground mb-6">My Events</h2>
              {userEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {userEvents.map((event) => (
                    <GlassCard key={event.id} variant="hover" className="overflow-hidden">
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-1">
                          {event.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          {new Date(event.date).toLocaleDateString()}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            <p className="text-muted-foreground">Tickets Sold</p>
                            <p className="font-bold text-primary">{event.ticketsSold} / {event.capacity}</p>
                          </div>
                          <Link to={`/events/${event.id}`}>
                            <GradientButton variant="ghost" size="sm">
                              View
                            </GradientButton>
                          </Link>
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ) : (
                <GlassCard className="p-12 text-center">
                  <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-foreground mb-2">No events yet</h3>
                  <p className="text-muted-foreground mb-6">Create your first event to get started</p>
                  <Link to="/dashboard/create-event">
                    <GradientButton>
                      <Plus className="mr-2 h-5 w-5" />
                      Create Event
                    </GradientButton>
                  </Link>
                </GlassCard>
              )}
            </motion.div>
          )}

          {activeTab === 'sales' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <GlassCard className="p-12 text-center">
                <DollarSign className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold text-foreground mb-2">Sales Analytics</h3>
                <p className="text-muted-foreground">Detailed sales reports and analytics coming soon</p>
              </GlassCard>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <GlassCard className="p-8">
                <h3 className="text-xl font-bold text-foreground mb-6">Account Settings</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Organization Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 rounded-lg bg-background/50 border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="My Events Company"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Contact Email</label>
                    <input
                      type="email"
                      className="w-full px-4 py-2 rounded-lg bg-background/50 border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="contact@example.com"
                    />
                  </div>
                  <GradientButton>Save Changes</GradientButton>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
