"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  HandHelping, 
  MessageCircle, 
  Search, 
  UserPlus, 
  CheckCircle,
  Heart,
  TrendingUp,
  MapPin
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [stats, setStats] = useState({
    totalHelpers: 0,
    requestsFulfilled: 0,
    activeUsers: 0
  });

  useEffect(() => {
    // Animate counters
    const animateValue = (start: number, end: number, duration: number, setter: (val: number) => void) => {
      let startTimestamp: number | null = null;
      const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setter(Math.floor(progress * (end - start) + start));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    };

    animateValue(0, 12547, 2000, (val) => setStats(prev => ({ ...prev, totalHelpers: val })));
    animateValue(0, 8392, 2000, (val) => setStats(prev => ({ ...prev, requestsFulfilled: val })));
    animateValue(0, 3241, 2000, (val) => setStats(prev => ({ ...prev, activeUsers: val })));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="border-b bg-white/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary fill-primary" />
            <span className="text-xl font-bold">Community Service Finder</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/auth/signup">
              <Button>Sign Up</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4" variant="secondary">
              <TrendingUp className="h-3 w-3 mr-1" />
              Growing Community Platform
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Help Your Community, One Action at a Time
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Connect with neighbors who need help or offer your skills to make a difference. 
              Building stronger communities through mutual support.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/request-help">
                <Button size="lg" className="text-lg px-8 py-6">
                  <Search className="mr-2 h-5 w-5" />
                  Request Help
                </Button>
              </Link>
              <Link href="/offer-help">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                  <HandHelping className="mr-2 h-5 w-5" />
                  Offer Help
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-y">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">
                {stats.totalHelpers.toLocaleString()}+
              </div>
              <div className="text-muted-foreground">Active Helpers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">
                {stats.requestsFulfilled.toLocaleString()}+
              </div>
              <div className="text-muted-foreground">Requests Fulfilled</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">
                {stats.activeUsers.toLocaleString()}+
              </div>
              <div className="text-muted-foreground">Active Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">
              Get started in three simple steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Step 1 */}
            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 mb-6">
                <UserPlus className="h-8 w-8" />
              </div>
              <div className="text-2xl font-bold mb-2">1. Create Account</div>
              <p className="text-muted-foreground">
                Sign up and choose your role - request help, offer help, or both!
              </p>
            </Card>

            {/* Step 2 */}
            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 text-purple-600 mb-6">
                <MapPin className="h-8 w-8" />
              </div>
              <div className="text-2xl font-bold mb-2">2. Post or Browse</div>
              <p className="text-muted-foreground">
                Post a help request or browse nearby offers to support your neighbors.
              </p>
            </Card>

            {/* Step 3 */}
            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-6">
                <CheckCircle className="h-8 w-8" />
              </div>
              <div className="text-2xl font-bold mb-2">3. Connect & Help</div>
              <p className="text-muted-foreground">
                Message users, coordinate details, and make a positive impact together.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Popular Categories</h2>
            <p className="text-xl text-muted-foreground">
              Find help in various areas of community support
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              { name: "Groceries", icon: "🛒" },
              { name: "Transportation", icon: "🚗" },
              { name: "Pet Care", icon: "🐕" },
              { name: "Home Repair", icon: "🔧" },
              { name: "Tutoring", icon: "📚" },
              { name: "Tech Support", icon: "💻" },
              { name: "Elderly Care", icon: "👵" },
              { name: "Gardening", icon: "🌱" }
            ].map((category) => (
              <Card 
                key={category.name}
                className="p-6 text-center hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="text-4xl mb-2">{category.icon}</div>
                <div className="font-medium">{category.name}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of community members helping each other every day.
          </p>
          <Link href="/auth/signup">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Heart className="h-5 w-5 text-white fill-white" />
                <span className="text-white font-bold">CSF</span>
              </div>
              <p className="text-sm">
                Building stronger communities through mutual support and kindness.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
                <li><Link href="/request-help" className="hover:text-white">Request Help</Link></li>
                <li><Link href="/offer-help" className="hover:text-white">Offer Help</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Safety Guidelines</a></li>
                <li><a href="#" className="hover:text-white">Contact Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white">Community Guidelines</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            © 2024 Community Service Finder. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}