"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Filter, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface FilterOptions {
  categories: string[];
  urgency: string[];
  maxDistance: number;
  minRating: number;
  status: string[];
}

interface FilterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  availableCategories: string[];
  showUrgency?: boolean;
  showRating?: boolean;
}

export const FilterDialog = ({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
  availableCategories,
  showUrgency = true,
  showRating = false,
}: FilterDialogProps) => {
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

  const handleCategoryToggle = (category: string) => {
    const newCategories = localFilters.categories.includes(category)
      ? localFilters.categories.filter((c) => c !== category)
      : [...localFilters.categories, category];
    setLocalFilters({ ...localFilters, categories: newCategories });
  };

  const handleUrgencyToggle = (urgency: string) => {
    const newUrgency = localFilters.urgency.includes(urgency)
      ? localFilters.urgency.filter((u) => u !== urgency)
      : [...localFilters.urgency, urgency];
    setLocalFilters({ ...localFilters, urgency: newUrgency });
  };

  const handleStatusToggle = (status: string) => {
    const newStatus = localFilters.status.includes(status)
      ? localFilters.status.filter((s) => s !== status)
      : [...localFilters.status, status];
    setLocalFilters({ ...localFilters, status: newStatus });
  };

  const handleApplyFilters = () => {
    onFiltersChange(localFilters);
    onOpenChange(false);
  };

  const handleClearFilters = () => {
    const clearedFilters: FilterOptions = {
      categories: [],
      urgency: [],
      maxDistance: 10,
      minRating: 0,
      status: [],
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const activeFilterCount =
    localFilters.categories.length +
    localFilters.urgency.length +
    localFilters.status.length +
    (localFilters.maxDistance < 10 ? 1 : 0) +
    (localFilters.minRating > 0 ? 1 : 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Filter Results</span>
            {activeFilterCount > 0 && (
              <Badge variant="secondary">{activeFilterCount} active</Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Refine your search with the options below
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Categories */}
          <div>
            <Label className="text-base font-semibold mb-3 block">Category</Label>
            <div className="grid grid-cols-2 gap-3">
              {availableCategories.map((category) => (
                <div key={category} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${category}`}
                    checked={localFilters.categories.includes(category)}
                    onCheckedChange={() => handleCategoryToggle(category)}
                  />
                  <label
                    htmlFor={`category-${category}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {category}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Urgency (for requests) */}
          {showUrgency && (
            <div>
              <Label className="text-base font-semibold mb-3 block">Urgency Level</Label>
              <div className="flex gap-3">
                {["high", "medium", "low"].map((urgency) => (
                  <div key={urgency} className="flex items-center space-x-2">
                    <Checkbox
                      id={`urgency-${urgency}`}
                      checked={localFilters.urgency.includes(urgency)}
                      onCheckedChange={() => handleUrgencyToggle(urgency)}
                    />
                    <label
                      htmlFor={`urgency-${urgency}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer capitalize"
                    >
                      {urgency}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status */}
          <div>
            <Label className="text-base font-semibold mb-3 block">Status</Label>
            <div className="flex gap-3">
              {["open", "active", "available"].map((status) => (
                <div key={status} className="flex items-center space-x-2">
                  <Checkbox
                    id={`status-${status}`}
                    checked={localFilters.status.includes(status)}
                    onCheckedChange={() => handleStatusToggle(status)}
                  />
                  <label
                    htmlFor={`status-${status}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer capitalize"
                  >
                    {status}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Distance */}
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Maximum Distance: {localFilters.maxDistance} miles
            </Label>
            <Slider
              value={[localFilters.maxDistance]}
              onValueChange={(value) =>
                setLocalFilters({ ...localFilters, maxDistance: value[0] })
              }
              max={10}
              min={0.5}
              step={0.5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>0.5 mi</span>
              <span>10 mi</span>
            </div>
          </div>

          {/* Rating (for offers) */}
          {showRating && (
            <div>
              <Label className="text-base font-semibold mb-3 block">
                Minimum Rating: {localFilters.minRating > 0 ? `${localFilters.minRating}.0` : "Any"}
              </Label>
              <Slider
                value={[localFilters.minRating]}
                onValueChange={(value) =>
                  setLocalFilters({ ...localFilters, minRating: value[0] })
                }
                max={5}
                min={0}
                step={0.5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Any</span>
                <span>⭐ 5.0</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-end border-t pt-4">
          <Button variant="outline" onClick={handleClearFilters}>
            <X className="mr-2 h-4 w-4" />
            Clear All
          </Button>
          <Button onClick={handleApplyFilters}>
            <Filter className="mr-2 h-4 w-4" />
            Apply Filters
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
