import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShoppingBag, Info, Phone } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="container py-20 md:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            <div className="flex flex-col gap-6">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                Welcome to Our Store
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl max-w-2xl">
                Discover our curated collection of premium products. Quality, style, and value in every item we offer.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/products">
                  <Button size="lg" className="gap-2">
                    Browse Products <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/about">
                  <Button size="lg" variant="outline" className="gap-2">
                    Learn More <Info className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl shadow-2xl">
              <img
                src="/assets/generated/hero-image.dim_1200x600.png"
                alt="Hero"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-20">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="flex flex-col items-center text-center gap-4 p-6 rounded-lg bg-card border border-border/50 hover:border-primary/50 transition-colors">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <ShoppingBag className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Quality Products</h3>
            <p className="text-muted-foreground">
              Carefully selected items that meet our high standards for quality and value.
            </p>
          </div>

          <div className="flex flex-col items-center text-center gap-4 p-6 rounded-lg bg-card border border-border/50 hover:border-primary/50 transition-colors">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Info className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Expert Service</h3>
            <p className="text-muted-foreground">
              Our knowledgeable team is here to help you find exactly what you need.
            </p>
          </div>

          <div className="flex flex-col items-center text-center gap-4 p-6 rounded-lg bg-card border border-border/50 hover:border-primary/50 transition-colors">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Phone className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Easy Contact</h3>
            <p className="text-muted-foreground">
              Get in touch with us anytime. We're here to answer your questions.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 border-y border-border/40">
        <div className="container py-20">
          <div className="flex flex-col items-center text-center gap-6 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Ready to Explore?
            </h2>
            <p className="text-lg text-muted-foreground">
              Browse our complete product catalog and find your perfect match.
            </p>
            <Link to="/products">
              <Button size="lg" className="gap-2">
                View All Products <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
