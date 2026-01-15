import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Zap, 
  Brain, 
  Target, 
  Crown, 
  ArrowRight, 
  Check,
  Star,
  MessageSquare,
  Lightbulb
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Psychology',
    description: 'Uses 6 proven psychological triggers: Fear, Logic, Greed, Status, Story, and Convenience',
  },
  {
    icon: Zap,
    title: 'Instant Generation',
    description: 'Get 6 unique marketing angles in seconds, not hours',
  },
  {
    icon: Target,
    title: 'Multi-Language Support',
    description: 'Automatically outputs in Egyptian Arabic or English based on your input',
  },
  {
    icon: MessageSquare,
    title: 'Copy & Share',
    description: 'One-click copy, export, and share directly to social media',
  },
  {
    icon: Crown,
    title: 'Compare Products',
    description: 'Generate angles for multiple products side-by-side',
  },
  {
    icon: Lightbulb,
    title: 'Save Favorites',
    description: 'Keep your best angles organized and accessible',
  },
];

const pricingPlans = [
  {
    name: 'Free',
    nameAr: 'مجاني',
    price: '$0',
    period: '/month',
    description: 'ابدأ مجاناً',
    features: [
      '10 generations / month',
      '6 angles per generation',
      'Basic history',
      'Copy & export',
    ],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Pro',
    nameAr: 'احترافي',
    price: '$19',
    period: '/month',
    description: 'للمسوقين المحترفين',
    features: [
      'Unlimited generations',
      'All 6 psychological angles',
      'Full history & favorites',
      'Product comparison mode',
      'Priority support',
      'Advanced audience targeting',
    ],
    cta: 'Go Pro',
    popular: true,
  },
  {
    name: 'Enterprise',
    nameAr: 'للشركات',
    price: '$99',
    period: '/month',
    description: 'للفرق والوكالات',
    features: [
      'Everything in Pro',
      'Team collaboration',
      'Custom AI training',
      'API access',
      'Dedicated support',
      'White-label option',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

const testimonials = [
  {
    name: 'أحمد محمود',
    role: 'Digital Marketer',
    content: 'الأداة دي غيرت طريقة كتابتي للإعلانات تماماً! بقيت أوفر وقت كتير.',
    avatar: '👨‍💼',
  },
  {
    name: 'Sara Hassan',
    role: 'Copywriter',
    content: 'Finally, an AI that understands Egyptian marketing psychology!',
    avatar: '👩‍💻',
  },
  {
    name: 'محمد علي',
    role: 'Agency Owner',
    content: 'فريقي كله بيستخدمها دلوقتي. النتايج مذهلة!',
    avatar: '👨‍🔧',
  },
];

export const Landing = () => {
  return (
    <div className="min-h-screen gradient-bg">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl text-foreground">AngleGen</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                Login
              </Button>
            </Link>
            <Link to="/auth">
              <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">AI-Powered Marketing Magic</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
              <span className="text-glow bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                6 Marketing Angles
              </span>
              <br />
              <span className="text-foreground">in seconds !</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Transform your product into 6 psychologically-powered marketing hooks using Fear, Logic, Greed, Status, Story, and Convenience triggers.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/auth">
                <Button size="lg" className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 glow-purple">
                  Start Generating Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <a href="#pricing">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg glass border-border/50 hover:border-primary/50">
                  View Pricing
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why AngleGen?
            </h2>
            <p className="text-muted-foreground text-lg">
              Everything you need to create high-converting marketing copy
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-6 hover:border-primary/50 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground text-lg">
              3 simple steps to marketing magic
            </p>
          </div>
          
          <div className="space-y-8">
            {[
              { step: 1, title: 'Enter Your Product', desc: 'Tell us about your product and target audience' },
              { step: 2, title: 'AI Generates Angles', desc: 'Our AI creates 6 unique psychological angles' },
              { step: 3, title: 'Copy & Convert', desc: 'Use your new hooks across all marketing channels' },
            ].map((item) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="flex items-start gap-6"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 glow-purple">
                  <span className="text-lg font-bold text-primary-foreground">{item.step}</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              What Users Say
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-6"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <p className="text-foreground mb-4">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{testimonial.avatar}</span>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Simple Pricing
            </h2>
            <p className="text-muted-foreground text-lg">
              Choose the plan that fits your needs
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`glass rounded-2xl p-8 relative ${
                  plan.popular ? 'border-primary glow-purple' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-gradient-to-r from-primary to-secondary text-primary-foreground text-sm font-semibold px-4 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-foreground mb-1">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{plan.nameAr}</p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-black text-foreground">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <p className="text-muted-foreground mt-2">{plan.description}</p>
                </div>
                
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-foreground">
                      <Check className="h-5 w-5 text-primary flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Link to="/auth">
                  <Button
                    className={`w-full h-12 font-semibold ${
                      plan.popular
                        ? 'bg-gradient-to-r from-primary to-secondary hover:opacity-90'
                        : 'bg-muted hover:bg-muted/80 text-foreground'
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Ready to Transform Your Marketing?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of marketers using AngleGen to create high-converting copy
            </p>
            <Link to="/auth">
              <Button size="lg" className="h-14 px-12 text-lg font-semibold bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 glow-purple animate-pulse-glow">
                Get Started Free
                <Sparkles className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">AngleGen</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © 2026 AngleGen. All rights reserved.
            <br />
            <a href="https://muhammedmekky.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Build By Muhammed Mekky
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
