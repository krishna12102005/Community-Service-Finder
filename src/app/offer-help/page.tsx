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
import { Checkbox } from "@/components/ui/checkbox";
import { Heart, ArrowLeft, MapPin, AlertCircle, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

const categories = [
  { value: "groceries", label: "🛒 Groceries" },
  { value: "transportation", label: "🚗 Transportation" },
  { value: "pet-care", label: "🐕 Pet Care" },
  { value: "home-repair", label: "🔧 Home Repair" },
  { value: "tutoring", label: "📚 Tutoring" },
  { value: "tech-support", label: "💻 Tech Support" },
  { value: "elderly-care", label: "👵 Elderly Care" },
  { value: "gardening", label: "🌱 Gardening" },
  { value: "moving", label: "📦 Moving/Packing" },
  { value: "other", label: "📋 Other" },
];

const availabilityOptions = [
  "Monday Morning",
  "Monday Afternoon",
  "Monday Evening",
  "Tuesday Morning",
  "Tuesday Afternoon",
  "Tuesday Evening",
  "Wednesday Morning",
  "Wednesday Afternoon",
  "Wednesday Evening",
  "Thursday Morning",
  "Thursday Afternoon",
  "Thursday Evening",
  "Friday Morning",
  "Friday Afternoon",
  "Friday Evening",
  "Weekend",
];

export default function OfferHelpPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    skills: "",
    experience: "",
    radius: "5",
    availability: [] as string[],
    verified: false,
  });

  const handleChange = (name: string, value: string | boolean | string[]) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAvailabilityToggle = (day: string) => {
    const newAvailability = formData.availability.includes(day)
      ? formData.availability.filter((d) => d !== day)
      : [...formData.availability, day];
    handleChange("availability", newAvailability);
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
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
              <h1 className="text-3xl font-bold mb-2">Offer Help</h1>
              <p className="text-muted-foreground">
                Share your skills and time to help others in your community. Your contribution
                makes a real difference!
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">
                  Offer Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="e.g., Offering free tech support and computer help"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Make it clear what service you're offering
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
                  placeholder="Describe the help you can provide, your expertise, any limitations or preferences, and what makes you qualified to help..."
                  rows={6}
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Be specific about what you can and cannot help with
                </p>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">
                  Primary Category <span className="text-destructive">*</span>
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

              {/* Skills & Qualifications */}
              <div className="space-y-2">
                <Label htmlFor="skills">
                  Skills & Qualifications <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="skills"
                  name="skills"
                  placeholder="e.g., Licensed electrician, 10 years experience, CPR certified"
                  value={formData.skills}
                  onChange={(e) => handleChange("skills", e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  List relevant certifications, licenses, or qualifications
                </p>
              </div>

              {/* Experience */}
              <div className="space-y-2">
                <Label htmlFor="experience">Experience Level</Label>
                <Select
                  value={formData.experience}
                  onValueChange={(value) => handleChange("experience", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner (0-2 years)</SelectItem>
                    <SelectItem value="intermediate">Intermediate (3-5 years)</SelectItem>
                    <SelectItem value="experienced">Experienced (6-10 years)</SelectItem>
                    <SelectItem value="expert">Expert (10+ years)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Location & Radius */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">
                    Your Location <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="location"
                      name="location"
                      placeholder="City, State"
                      className="pl-10"
                      value={formData.location}
                      onChange={(e) => handleChange("location", e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="radius">Service Radius</Label>
                  <Select
                    value={formData.radius}
                    onValueChange={(value) => handleChange("radius", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="How far can you travel?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 mile</SelectItem>
                      <SelectItem value="5">5 miles</SelectItem>
                      <SelectItem value="10">10 miles</SelectItem>
                      <SelectItem value="25">25 miles</SelectItem>
                      <SelectItem value="50">50+ miles</SelectItem>
                      <SelectItem value="remote">Remote/Online only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-2">
                <Label>Availability (Select all that apply)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  {availabilityOptions.map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <Checkbox
                        id={option}
                        checked={formData.availability.includes(option)}
                        onCheckedChange={() => handleAvailabilityToggle(option)}
                      />
                      <Label htmlFor={option} className="text-sm cursor-pointer">
                        {option}
                      </Label>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Selected: {formData.availability.length} time slots
                </p>
              </div>

              {/* Verification */}
              <div className="border rounded-lg p-4 bg-amber-50">
                <div className="flex items-start gap-3">
                  <Star className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-amber-900 mb-2">
                      Get Verified (Recommended)
                    </h4>
                    <p className="text-sm text-amber-800 mb-3">
                      Verified helpers get 3x more responses. Upload credentials or complete
                      background check to increase trust.
                    </p>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="verified"
                        checked={formData.verified}
                        onCheckedChange={(checked) =>
                          handleChange("verified", checked as boolean)
                        }
                      />
                      <Label htmlFor="verified" className="text-sm cursor-pointer">
                        I want to get verified (optional)
                      </Label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-medium mb-1">Helper Guidelines:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Only offer help you're qualified and comfortable providing</li>
                    <li>Be honest about your availability and limitations</li>
                    <li>Communicate clearly and respond promptly to requests</li>
                    <li>Follow through on commitments you make</li>
                    <li>Report any inappropriate behavior to platform admins</li>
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
                  {isLoading ? "Publishing..." : "Publish Offer"}
                </Button>
              </div>
            </form>
          </Card>

          {/* Benefits Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <Card className="p-4 bg-green-50">
              <div className="text-3xl mb-2">❤️</div>
              <h4 className="font-semibold mb-1">Make an Impact</h4>
              <p className="text-xs text-muted-foreground">
                Your help directly improves lives in your community
              </p>
            </Card>
            <Card className="p-4 bg-blue-50">
              <div className="text-3xl mb-2">🤝</div>
              <h4 className="font-semibold mb-1">Build Connections</h4>
              <p className="text-xs text-muted-foreground">
                Meet neighbors and create lasting relationships
              </p>
            </Card>
            <Card className="p-4 bg-purple-50">
              <div className="text-3xl mb-2">⭐</div>
              <h4 className="font-semibold mb-1">Earn Recognition</h4>
              <p className="text-xs text-muted-foreground">
                Build your reputation with reviews and badges
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}