"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  HandHelping, 
  MessageCircle, 
  Heart,
  ArrowLeft,
  TrendingUp,
  CheckCircle,
  XCircle,
  Eye,
  MoreVertical,
  Download,
  Filter
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const mockPosts = [
  {
    id: 1,
    type: "Request",
    title: "Need help with grocery shopping",
    user: "Sarah Johnson",
    category: "Groceries",
    location: "Downtown, 0.5 mi",
    status: "pending",
    date: "2024-01-15"
  },
  {
    id: 2,
    type: "Offer",
    title: "Offering math tutoring services",
    user: "Michael Chen",
    category: "Tutoring",
    location: "Westside, 1.2 mi",
    status: "approved",
    date: "2024-01-14"
  },
  {
    id: 3,
    type: "Request",
    title: "Help moving furniture",
    user: "Emily Rodriguez",
    category: "Home Repair",
    location: "Eastside, 2.1 mi",
    status: "pending",
    date: "2024-01-14"
  },
  {
    id: 4,
    type: "Offer",
    title: "Can provide transportation",
    user: "David Park",
    category: "Transportation",
    location: "Northside, 3.5 mi",
    status: "approved",
    date: "2024-01-13"
  },
  {
    id: 5,
    type: "Request",
    title: "Looking for pet sitter",
    user: "Lisa Anderson",
    category: "Pet Care",
    location: "Southside, 1.8 mi",
    status: "pending",
    date: "2024-01-13"
  }
];

const mockUsers = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    role: "Seeker",
    posts: 3,
    status: "active",
    joined: "2024-01-10"
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@email.com",
    role: "Helper",
    posts: 5,
    status: "active",
    joined: "2024-01-08"
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    role: "Both",
    posts: 7,
    status: "active",
    joined: "2024-01-05"
  },
  {
    id: 4,
    name: "David Park",
    email: "david.p@email.com",
    role: "Helper",
    posts: 4,
    status: "active",
    joined: "2024-01-12"
  }
];

const categoryData = [
  { name: "Groceries", count: 156, percentage: 28 },
  { name: "Transportation", count: 124, percentage: 22 },
  { name: "Tutoring", count: 98, percentage: 18 },
  { name: "Pet Care", count: 87, percentage: 16 },
  { name: "Home Repair", count: 65, percentage: 12 },
  { name: "Others", count: 22, percentage: 4 }
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"posts" | "users">("posts");

  const handleApprove = (id: number) => {
    console.log("Approved post:", id);
  };

  const handleRemove = (id: number) => {
    console.log("Removed post:", id);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary fill-primary" />
              <span className="text-xl font-bold">Admin Dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Link href="/dashboard">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <HandHelping className="h-6 w-6 text-blue-600" />
              </div>
              <Badge variant="secondary" className="text-xs">
                <TrendingUp className="h-3 w-3 mr-1" />
                +12%
              </Badge>
            </div>
            <div className="text-3xl font-bold mb-1">1,247</div>
            <div className="text-sm text-muted-foreground">Total Requests</div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <Badge variant="secondary" className="text-xs">
                <TrendingUp className="h-3 w-3 mr-1" />
                +8%
              </Badge>
            </div>
            <div className="text-3xl font-bold mb-1">892</div>
            <div className="text-sm text-muted-foreground">Total Offers</div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <Badge variant="secondary" className="text-xs">
                <TrendingUp className="h-3 w-3 mr-1" />
                +15%
              </Badge>
            </div>
            <div className="text-3xl font-bold mb-1">3,241</div>
            <div className="text-sm text-muted-foreground">Active Users</div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-orange-600" />
              </div>
              <Badge variant="secondary" className="text-xs">
                <TrendingUp className="h-3 w-3 mr-1" />
                +22%
              </Badge>
            </div>
            <div className="text-3xl font-bold mb-1">5,892</div>
            <div className="text-sm text-muted-foreground">Total Messages</div>
          </Card>
        </div>

        {/* Category Analytics */}
        <Card className="p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Most Common Help Categories</h2>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              This Month
            </Button>
          </div>
          
          <div className="space-y-4">
            {categoryData.map((category, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{category.name}</span>
                  <span className="text-muted-foreground">{category.count} requests</span>
                </div>
                <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all"
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Management Tabs */}
        <Card className="overflow-hidden">
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab("posts")}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === "posts"
                    ? "border-b-2 border-primary text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Manage Posts
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === "users"
                    ? "border-b-2 border-primary text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Manage Users
              </button>
            </div>
          </div>

          {activeTab === "posts" ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mockPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={post.type === "Request" ? "default" : "secondary"}>
                          {post.type}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium">{post.title}</div>
                        <div className="text-xs text-muted-foreground">{post.location}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {post.user}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {post.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge 
                          variant={post.status === "approved" ? "default" : "secondary"}
                          className={post.status === "pending" ? "bg-yellow-100 text-yellow-800" : ""}
                        >
                          {post.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {post.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          {post.status === "pending" && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleApprove(post.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleRemove(post.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Posts
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {mockUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-sm">{user.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="secondary">{user.role}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {user.posts}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          {user.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {user.joined}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}