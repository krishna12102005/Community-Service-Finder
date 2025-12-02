"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Heart,
  Search,
  MapPin,
  Clock,
  MessageCircle,
  Plus,
  User,
  LogOut,
  Settings,
  Filter,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { PostDetailsDialog } from "@/components/post-details-dialog";
import { NotificationsDropdown } from "@/components/notifications-dropdown";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// Mock data for help requests
const mockRequests = [
  {
    id: 1,
    title: "Need help with grocery shopping",
    description: "Looking for someone to help pick up groceries from the local store. I have mobility issues and would appreciate the assistance.",
    category: "Groceries",
    location: "Downtown, Seattle",
    urgency: "high",
    postedBy: "Sarah Johnson",
    postedByAvatar: "https://i.pravatar.cc/150?img=1",
    timeAgo: "2 hours ago",
    distance: "0.5 miles away",
    status: "open",
  },
  {
    id: 2,
    title: "Pet sitting needed for weekend",
    description: "Going out of town this weekend and need someone to watch my friendly golden retriever. He's well-behaved and loves people!",
    category: "Pet Care",
    location: "Capitol Hill, Seattle",
    urgency: "medium",
    postedBy: "Mike Chen",
    postedByAvatar: "https://i.pravatar.cc/150?img=2",
    timeAgo: "5 hours ago",
    distance: "1.2 miles away",
    status: "open",
  },
  {
    id: 3,
    title: "Math tutoring for high school student",
    description: "My daughter needs help with calculus homework. Looking for a patient tutor for 2-3 sessions per week.",
    category: "Tutoring",
    location: "Ballard, Seattle",
    urgency: "low",
    postedBy: "Emily Davis",
    postedByAvatar: "https://i.pravatar.cc/150?img=3",
    timeAgo: "1 day ago",
    distance: "2.8 miles away",
    status: "open",
  },
];

// Mock data for help offers
const mockOffers = [
  {
    id: 1,
    title: "Offering free home repair services",
    description: "Licensed handyman offering free minor repairs to seniors and families in need. Plumbing, electrical, carpentry available.",
    category: "Home Repair",
    location: "Fremont, Seattle",
    postedBy: "David Martinez",
    postedByAvatar: "https://i.pravatar.cc/150?img=4",
    timeAgo: "3 hours ago",
    distance: "1.5 miles away",
    rating: 4.9,
    completedJobs: 47,
    status: "available",
  },
  {
    id: 2,
    title: "Free tech support and computer help",
    description: "Software engineer offering help with computer issues, software installation, and basic tech support. Remote or in-person available.",
    category: "Tech Support",
    location: "University District, Seattle",
    postedBy: "Alex Kim",
    postedByAvatar: "https://i.pravatar.cc/150?img=5",
    timeAgo: "6 hours ago",
    distance: "3.1 miles away",
    rating: 5.0,
    completedJobs: 23,
    status: "available",
  },
  {
    id: 3,
    title: "Transportation assistance available",
    description: "Retired teacher offering rides to medical appointments, grocery stores, or other essential errands. Flexible schedule.",
    category: "Transportation",
    location: "Green Lake, Seattle",
    postedBy: "Patricia Wilson",
    postedByAvatar: "https://i.pravatar.cc/150?img=6",
    timeAgo: "1 day ago",
    distance: "2.2 miles away",
    rating: 4.8,
    completedJobs: 31,
    status: "available",
  },
];

// Mock data for user's own posts
const myPosts = [
  {
    id: 1,
    title: "Gardening help needed",
    type: "request",
    status: "active",
    responses: 5,
    views: 23,
    postedAt: "2 days ago",
  },
  {
    id: 2,
    title: "Offering web design services",
    type: "offer",
    status: "active",
    responses: 12,
    views: 67,
    postedAt: "1 week ago",
  },
];

// Mock messages
const mockMessages = [
  {
    id: 1,
    name: "Sarah Johnson",
    avatar: "https://i.pravatar.cc/150?img=1",
    lastMessage: "Thanks for offering to help! When would be a good time?",
    time: "10 min ago",
    unread: true,
  },
  {
    id: 2,
    name: "Mike Chen",
    avatar: "https://i.pravatar.cc/150?img=2",
    lastMessage: "Perfect! See you on Saturday morning.",
    time: "2 hours ago",
    unread: false,
  },
  {
    id: 3,
    name: "Emily Davis",
    avatar: "https://i.pravatar.cc/150?img=3",
    lastMessage: "Can you do Monday and Wednesday evenings?",
    time: "1 day ago",
    unread: true,
  },
];

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("requests");
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [selectedPostType, setSelectedPostType] = useState<"request" | "offer">("request");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/auth/login");
    }
  }, [session, isPending, router]);

  const handleOfferHelp = (request: any) => {
    if (!session?.user) {
      toast.error("Please log in to offer help");
      router.push("/auth/login");
      return;
    }
    
    setSelectedPost(request);
    setSelectedPostType("request");
    setIsDialogOpen(true);
  };

  const handleRequestService = (offer: any) => {
    if (!session?.user) {
      toast.error("Please log in to request service");
      router.push("/auth/login");
      return;
    }
    
    setSelectedPost(offer);
    setSelectedPostType("offer");
    setIsDialogOpen(true);
  };

  const handleSignOut = async () => {
    // Add sign out logic here
    router.push("/");
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "default";
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <Heart className="h-6 w-6 text-primary fill-primary" />
                <span className="text-xl font-bold">CSF</span>
              </Link>

              <div className="hidden md:flex items-center gap-2 max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search requests or offers..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/request-help">
                <Button variant="outline" className="hidden md:flex">
                  <Plus className="mr-2 h-4 w-4" />
                  Request Help
                </Button>
              </Link>
              <Link href="/offer-help">
                <Button className="hidden md:flex">
                  <Plus className="mr-2 h-4 w-4" />
                  Offer Help
                </Button>
              </Link>

              <NotificationsDropdown />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar>
                      <AvatarImage src={session.user.image || "https://i.pravatar.cc/150?img=12"} />
                      <AvatarFallback>{session.user.name?.[0] || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{session.user.name}</p>
                      <p className="text-xs text-muted-foreground">{session.user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search requests or offers..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {session.user.name?.split(" ")[0]}! 👋</h1>
          <p className="text-muted-foreground">
            Here's what's happening in your community today
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Requests</p>
                <p className="text-2xl font-bold">24</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Offers Near You</p>
                <p className="text-2xl font-bold">18</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">My Posts</p>
                <p className="text-2xl font-bold">{myPosts.length}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                <Heart className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Unread Messages</p>
                <p className="text-2xl font-bold">
                  {mockMessages.filter((m) => m.unread).length}
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs Section */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="requests">Requests Near You</TabsTrigger>
            <TabsTrigger value="offers">Offers Near You</TabsTrigger>
            <TabsTrigger value="myposts">My Posts</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          {/* Requests Near You Tab */}
          <TabsContent value="requests" className="space-y-4">
            {mockRequests.map((request) => (
              <Card key={request.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <Avatar>
                      <AvatarImage src={request.postedByAvatar} />
                      <AvatarFallback>{request.postedBy[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-lg">{request.title}</h3>
                        <Badge variant={getUrgencyColor(request.urgency)}>
                          {request.urgency} urgency
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mb-3">{request.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {request.postedBy}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {request.location} • {request.distance}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {request.timeAgo}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline">{request.category}</Badge>
                  <Badge variant="outline" className="bg-green-50">
                    {request.status}
                  </Badge>
                </div>
                <div className="flex gap-2 mt-4">
                  <Link href={`/chat/${request.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Message
                    </Button>
                  </Link>
                  <Button className="flex-1" onClick={() => handleOfferHelp(request)}>
                    Offer to Help
                  </Button>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* Offers Near You Tab */}
          <TabsContent value="offers" className="space-y-4">
            {mockOffers.map((offer) => (
              <Card key={offer.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <Avatar>
                      <AvatarImage src={offer.postedByAvatar} />
                      <AvatarFallback>{offer.postedBy[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-2">{offer.title}</h3>
                      <p className="text-muted-foreground mb-3">{offer.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {offer.postedBy}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {offer.location} • {offer.distance}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {offer.timeAgo}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1 text-sm">
                          ⭐ {offer.rating}/5.0
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {offer.completedJobs} jobs completed
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mb-4">
                  <Badge variant="outline">{offer.category}</Badge>
                </div>
                <div className="flex gap-2">
                  <Link href={`/chat/${offer.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Message
                    </Button>
                  </Link>
                  <Button className="flex-1" onClick={() => handleRequestService(offer)}>
                    Request Service
                  </Button>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* My Posts Tab */}
          <TabsContent value="myposts" className="space-y-4">
            {myPosts.map((post) => (
              <Card key={post.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-lg">{post.title}</h3>
                      <Badge variant={post.type === "request" ? "default" : "secondary"}>
                        {post.type}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={post.status === "active" ? "bg-green-50" : ""}
                      >
                        {post.status}
                      </Badge>
                    </div>
                    <div className="flex gap-6 text-sm text-muted-foreground">
                      <div>📩 {post.responses} responses</div>
                      <div>👁️ {post.views} views</div>
                      <div>🕐 Posted {post.postedAt}</div>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        •••
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>View Responses</DropdownMenuItem>
                      <DropdownMenuItem>Mark as Completed</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    View Responses ({post.responses})
                  </Button>
                </div>
              </Card>
            ))}
            <div className="text-center py-8">
              <div className="flex gap-4 justify-center">
                <Link href="/request-help">
                  <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    New Request
                  </Button>
                </Link>
                <Link href="/offer-help">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    New Offer
                  </Button>
                </Link>
              </div>
            </div>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-4">
            {mockMessages.map((message) => (
              <Card
                key={message.id}
                className="p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={message.avatar} />
                    <AvatarFallback>{message.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold">{message.name}</h4>
                      <span className="text-xs text-muted-foreground">{message.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {message.lastMessage}
                    </p>
                  </div>
                  {message.unread && (
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                  )}
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>

      {/* Post Details Dialog */}
      {selectedPost && (
        <PostDetailsDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          post={selectedPost}
          postType={selectedPostType}
          onResponseSubmitted={() => {
            toast.success("Response submitted successfully!");
          }}
        />
      )}
    </div>
  );
}