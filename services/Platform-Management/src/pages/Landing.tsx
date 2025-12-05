import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, Search, Ticket, Users } from 'lucide-react';
import { GradientButton } from '@/components/ui/gradient-button';
import { GlassCard } from '@/components/ui/glass-card';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import heroBackground from '@/assets/hero-background.jpg';

const Landing = () => {
  const features = [
    {
      icon: Search,
      title: 'Discover Events',
      description: 'Browse thousands of events from concerts to conferences, all in one place.',
    },
    {
      icon: Ticket,
      title: 'Buy Tickets',
      description: 'Secure, seamless ticket purchasing with instant confirmation and digital passes.',
    },
    {
      icon: Users,
      title: 'Host Your Own',
      description: 'Create and manage your own events with our powerful organizer tools.',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${heroBackground})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-gradient-hero opacity-90" />
        
        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="inline-block mb-6"
            >
              <Sparkles className="h-12 w-12 text-yellow-300" />
            </motion.div>

            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Your Events.
              <br />
              <span className="bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
                Your Stage.
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-white/90 mb-12 max-w-2xl mx-auto">
              Discover unforgettable experiences, connect with your community, and create moments that matter.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/events">
                <GradientButton size="lg" className="w-full sm:w-auto">
                  Browse Events
                </GradientButton>
              </Link>
              <Link to="/dashboard">
                <GradientButton variant="outline" size="lg" className="w-full sm:w-auto bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white hover:text-primary">
                  Host an Event
                </GradientButton>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Everything You Need
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From discovery to execution, Spotlight provides all the tools for amazing events.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <GlassCard variant="hover" className="p-8 text-center h-full">
                  <div className="bg-gradient-primary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-glow">
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <GlassCard className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-hero opacity-95" />
            <div className="relative z-10 p-12 md:p-20 text-center">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Ready to Get Started?
              </h2>
              <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                Join thousands of event creators and attendees on Spotlight.
              </p>
              <Link to="/login">
                <GradientButton size="lg" className="bg-white text-primary hover:shadow-glow">
                  Create Your Account
                </GradientButton>
              </Link>
            </div>
          </GlassCard>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;
