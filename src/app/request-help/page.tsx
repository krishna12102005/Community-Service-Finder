"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Heart, ArrowLeft, MapPin, AlertCircle, Calendar } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const categories = [
  { value: "groceries", label: "🛒 Groceries", icon: "groceries" },
  { value: "transportation", label: "🚗 Transportation", icon: "transportation" },
  { value: "pet-care", label: "🐕 Pet Care", icon: "pet-care" },
  { value: "home-repair", label: "🔧 Home Repair", icon: "home-repair" },
  { value: "tutoring", label: "📚 Tutoring", icon: "tutoring" },
  { value: "tech-support", label: "💻 Tech Support", icon: "tech-support" },
  { value: "elderly-care", label: "👵 Elderly Care", icon: "elderly-care" },
  { value: "gardening", label: "🌱 Gardening", icon: "gardening" },
  { value: "moving", label: "📦 Moving/Packing", icon: "moving" },
  { value: "other", label: "📋 Other", icon: "other" },
];

export default function RequestHelpPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    urgency: "medium",
    date: "",
    time: "",
    compensation: "none",
    contactMethod: "message",
  });

  const handleChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Navigation */}
      <nav className="border-b bg-white/50 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2">
              <ArrowLeft className="h-5 w-5" />
              <Heart className="h-6 w-6 text-primary fill-primary" />
              <span className="text-xl font-bold">Community Service Finder</span>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost">Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Form Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <Card className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Request Help</h1>
              <p className="text-muted-foreground">
                Tell us what you need help with and we'll connect you with community members
                who can assist.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">
                  Request Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="e.g., Need help with grocery shopping this weekend"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Keep it clear and concise (50-100 characters recommended)
                </p>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">
                  Detailed Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Provide more details about what you need help with, any specific requirements, and what would be most helpful..."
                  rows={6}
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Be specific about your needs, timing, and any important details
                </p>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleChange("category", value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">
                  Location <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="location"
                    name="location"
                    placeholder="Enter your city and state (e.g., Seattle, WA)"
                    className="pl-10"
                    value={formData.location}
                    onChange={(e) => handleChange("location", e.target.value)}
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  This helps us find helpers near you
                </p>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Preferred Date</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      className="pl-10"
                      value={formData.date}
                      onChange={(e) => handleChange("date", e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Preferred Time</Label>
                  <Input
                    id="time"
                    name="time"
                    type="time"
                    value={formData.time}
                    onChange={(e) => handleChange("time", e.target.value)}
                  />
                </div>
              </div>

              {/* Urgency Level */}
              <div className="space-y-2">
                <Label>
                  Urgency Level <span className="text-destructive">*</span>
                </Label>
                <RadioGroup
                  value={formData.urgency}
                  onValueChange={(value) => handleChange("urgency", value)}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="low" id="low" />
                    <Label htmlFor="low" className="flex-1 cursor-pointer">
                      <div className="font-medium">🟢 Low - Flexible timing</div>
                      <div className="text-xs text-muted-foreground">
                        Can wait a week or more
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="medium" id="medium" />
                    <Label htmlFor="medium" className="flex-1 cursor-pointer">
                      <div className="font-medium">🟡 Medium - Within a few days</div>
                      <div className="text-xs text-muted-foreground">
                        Needed within 3-7 days
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="high" id="high" />
                    <Label htmlFor="high" className="flex-1 cursor-pointer">
                      <div className="font-medium">🔴 High - Urgent</div>
                      <div className="text-xs text-muted-foreground">
                        Needed within 24-48 hours
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Compensation */}
              <div className="space-y-2">
                <Label htmlFor="compensation">Compensation (Optional)</Label>
                <Select
                  value={formData.compensation}
                  onValueChange={(value) => handleChange("compensation", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select compensation type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No compensation</SelectItem>
                    <SelectItem value="payment">Will pay for service</SelectItem>
                    <SelectItem value="exchange">Service exchange</SelectItem>
                    <SelectItem value="donation">Donation to charity</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Contact Method */}
              <div className="space-y-2">
                <Label htmlFor="contactMethod">Preferred Contact Method</Label>
                <Select
                  value={formData.contactMethod}
                  onValueChange={(value) => handleChange("contactMethod", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select contact method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="message">Platform Messaging</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-medium mb-1">Safety Tips:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Meet in public places when possible</li>
                    <li>Let someone know when you're meeting a helper</li>
                    <li>Trust your instincts - if something feels off, it probably is</li>
                    <li>Use platform messaging to keep a record of conversations</li>
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Link href="/dashboard" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" className="flex-1" disabled={isLoading}>
                  {isLoading ? "Posting..." : "Post Request"}
                </Button>
              </div>
            </form>
          </Card>

          {/* Preview Section */}
          <Card className="p-6 mt-6 bg-gray-50">
            <h3 className="font-semibold mb-2">💡 Tips for Better Responses</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Be clear and specific about what you need</li>
              <li>• Include relevant details like size, weight, or special requirements</li>
              <li>• Mention if you have any preferences or restrictions</li>
              <li>• Be honest about urgency level to get appropriate responses</li>
              <li>• Respond promptly to helpers who reach out</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}