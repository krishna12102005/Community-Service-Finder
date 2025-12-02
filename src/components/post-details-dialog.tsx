"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Clock, User, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface PostDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: {
    id: number;
    title: string;
    description: string;
    category: string;
    location: string;
    urgency?: string;
    postedBy: string;
    postedByAvatar?: string;
    timeAgo: string;
    distance?: string;
    status: string;
  };
  postType: "request" | "offer";
  onResponseSubmitted?: () => void;
}

export const PostDetailsDialog = ({
  open,
  onOpenChange,
  post,
  postType,
  onResponseSubmitted,
}: PostDetailsDialogProps) => {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmitResponse = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("bearer_token");
      if (!token) {
        toast.error("Please log in to respond");
        setIsSubmitting(false);
        return;
      }

      const response = await fetch("/api/help-responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          postId: post.id,
          postType: postType,
          message: message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit response");
      }

      toast.success("Your response has been sent! Opening chat...");
      setMessage("");
      onOpenChange(false);
      
      if (onResponseSubmitted) {
        onResponseSubmitted();
      }

      // Navigate to chat with the post owner
      setTimeout(() => {
        router.push(`/chat/${data.postOwnerUserId}`);
      }, 500);
    } catch (error) {
      console.error("Error submitting response:", error);
      toast.error(error instanceof Error ? error.message : "Failed to submit response");
    } finally {
      setIsSubmitting(false);
    }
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{post.title}</DialogTitle>
          <DialogDescription>
            {postType === "request" ? "Help Request Details" : "Help Offer Details"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Post Owner Info */}
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={post.postedByAvatar} />
              <AvatarFallback>{post.postedBy[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{post.postedBy}</p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                {post.timeAgo}
              </div>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{post.category}</Badge>
            {post.urgency && (
              <Badge variant={getUrgencyColor(post.urgency)}>
                {post.urgency} urgency
              </Badge>
            )}
            <Badge variant="outline" className="bg-green-50">
              {post.status}
            </Badge>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">{post.description}</p>
          </div>

          {/* Location */}
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>{post.location}</span>
            {post.distance && (
              <span className="text-muted-foreground">• {post.distance}</span>
            )}
          </div>

          {/* Response Form */}
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">
              {postType === "request" ? "Offer Your Help" : "Request This Service"}
            </h3>
            <Textarea
              placeholder="Write your message here... Include your availability and any relevant details."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="mb-3"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleSubmitResponse}
                disabled={isSubmitting || !message.trim()}
                className="flex-1"
              >
                {isSubmitting ? "Sending..." : postType === "request" ? "Send Offer" : "Send Request"}
              </Button>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </div>

          {/* Info Note */}
          <div className="flex gap-2 p-3 bg-blue-50 rounded-lg">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-900">
              Your message will be sent and a chat conversation will be started. You can continue the conversation in the Messages tab.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};