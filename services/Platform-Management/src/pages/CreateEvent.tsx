import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Upload } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { categories } from '@/data/mockEvents';
import { apiService } from '@/services/api';
import { useToast } from '@/components/ui/use-toast';

const CreateEvent = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formValues, setFormValues] = useState({
    title: '',
    description: '',
    category: categories.find((cat) => cat !== 'All') || 'Music',
    date: '',
    time: '',
    venue: '',
    location: '',
    capacity: '',
    price: '',
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (field: keyof typeof formValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await apiService.createEvent({
        title: formValues.title,
        description: formValues.description,
        category: formValues.category,
        date: formValues.date,
        time: formValues.time,
        venue: formValues.venue,
        location: formValues.location,
        capacity: Number(formValues.capacity),
        price: Number(formValues.price),
        image: imagePreview,
      });

      toast({
        title: 'Event created',
        description: 'Your event has been published and is now visible in Browse Events.',
      });
      navigate('/events');
    } catch (err) {
      console.error('Failed to create event', err);
      toast({
        title: 'Unable to save event',
        description: err instanceof Error ? err.message : 'Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Back Button */}
          <Link to="/dashboard">
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Dashboard
            </motion.button>
          </Link>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl font-bold mb-4">
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Create New Event
              </span>
            </h1>
            <p className="text-muted-foreground">
              Fill in the details to create your amazing event
            </p>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GlassCard className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Image Upload */}
                <div>
                  <Label htmlFor="image">Event Image</Label>
                  <div className="mt-2">
                    {imagePreview ? (
                      <div className="relative h-64 rounded-lg overflow-hidden">
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImagePreview(null)}
                          className="absolute top-4 right-4 bg-destructive text-destructive-foreground px-4 py-2 rounded-lg"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border/50 rounded-lg cursor-pointer hover:border-primary transition-colors">
                        <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                        <span className="text-sm text-muted-foreground">Click to upload image</span>
                        <input
                          id="image"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageChange}
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <Label htmlFor="title">Event Title</Label>
                  <Input
                    id="title"
                    placeholder="Summer Music Festival 2025"
                    required
                    className="bg-background/50"
                    value={formValues.title}
                    onChange={handleChange('title')}
                  />
                </div>

                {/* Description */}
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Tell people what makes your event special..."
                    rows={5}
                    required
                    className="bg-background/50"
                    value={formValues.description}
                    onChange={handleChange('description')}
                  />
                </div>

                {/* Category */}
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    required
                    className="w-full px-4 py-2 rounded-lg bg-background/50 border border-border/50 focus:outline-none focus:ring-2 focus:ring-primary"
                    value={formValues.category}
                    onChange={handleChange('category')}
                  >
                    {categories.filter(c => c !== 'All').map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date and Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      required
                      className="bg-background/50"
                      value={formValues.date}
                      onChange={handleChange('date')}
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      required
                      className="bg-background/50"
                      value={formValues.time}
                      onChange={handleChange('time')}
                    />
                  </div>
                </div>

                {/* Venue and Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="venue">Venue Name</Label>
                    <Input
                      id="venue"
                      placeholder="Central Park Amphitheater"
                      required
                      className="bg-background/50"
                      value={formValues.venue}
                      onChange={handleChange('venue')}
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">City, State</Label>
                    <Input
                      id="location"
                      placeholder="New York, NY"
                      required
                      className="bg-background/50"
                      value={formValues.location}
                      onChange={handleChange('location')}
                    />
                  </div>
                </div>

                {/* Capacity and Price */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="capacity">Capacity</Label>
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      placeholder="500"
                      required
                      className="bg-background/50"
                      value={formValues.capacity}
                      onChange={handleChange('capacity')}
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Ticket Price ($)</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="29.99"
                      required
                      className="bg-background/50"
                      value={formValues.price}
                      onChange={handleChange('price')}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <GradientButton
                    type="submit"
                    size="lg"
                    className="w-full"
                    isLoading={isSubmitting}
                  >
                    Create Event
                  </GradientButton>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CreateEvent;
