"use client";

import { useState, type MouseEvent } from "react";
import { Check, ChevronDown, Info, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { AIModel } from "@/modules/ai-agent/hook/ai-agent";

interface ModelSelectorProps {
  models?: AIModel[];
  selectedModelId: string | null;
  onModelSelect: (modelId: string) => void;
  className?: string;
}

export function ModelSelector({
  models = [],
  selectedModelId,
  onModelSelect,
  className,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedForDetails, setSelectedForDetails] = useState<AIModel | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");

  const selectedModel = models.find((m) => m.id === selectedModelId);

  const formatContextLength = (length?: number) => {
    if (!length) return "N/A";
    if (length >= 1000000) return `${(length / 1000000).toFixed(1)}M`;
    if (length >= 1000) return `${Math.round(length / 1000)}K`;
    return length.toString();
  };

  const isFreeModel = (model: AIModel) => {
    return (
      model.pricing?.prompt === "0" &&
      model.pricing?.completion === "0" &&
      model.pricing?.request === "0"
    );
  };

  const openModelDetails = (model: AIModel, e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setSelectedForDetails(model);
    setDetailsOpen(true);
  };

  const filteredModels = models.filter((model) => {
    const query = searchQuery.toLowerCase();
    return (
      model.name?.toLowerCase().includes(query) ||
      model.description?.toLowerCase().includes(query) ||
      model.id?.toLowerCase().includes(query)
    );
  });

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              role="combobox"
              aria-expanded={open}
              className={cn(
                "h-8 justify-between gap-2 px-2 text-xs md:px-3",
                className
              )}
            />
          }
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate font-medium">
              {selectedModel ? selectedModel.name : "Select model"}
            </span>
          </div>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
        </PopoverTrigger>

        <PopoverContent className="w-3xl p-0" align="start">
          {/* Search Bar */}
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-8"
              />
            </div>
          </div>

          {/* Scrollable Model List */}
          <ScrollArea className="h-[400px]">
            <div className="p-2">
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                Available Models ({filteredModels.length})
              </div>

              {filteredModels.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No models found matching &quot;{searchQuery}&quot;
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredModels.map((model) => (
                    <div
                      key={model.id}
                      onClick={() => {
                        onModelSelect(model.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "relative flex cursor-pointer select-none items-start gap-2 rounded-lg px-2 py-2 text-sm outline-none transition-colors hover:bg-accent",
                        selectedModelId === model.id && "bg-accent"
                      )}
                    >
                      <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium truncate">
                            {model.name}
                          </span>
                          {isFreeModel(model) && (
                            <Badge variant="secondary" className="text-[10px]">
                              Free
                            </Badge>
                          )}
                          {selectedModelId === model.id && (
                            <Check className="h-3.5 w-3.5 text-primary ml-auto shrink-0" />
                          )}
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {model.description}
                        </p>

                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                          <span>
                            Context: {formatContextLength(model.context_length)}
                          </span>
                          {model.architecture?.modality && (
                            <span>• {model.architecture.modality}</span>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={(e) => openModelDetails(model, e)}
                      >
                        <Info className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </PopoverContent>
      </Popover>

      {/* Model Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              {selectedForDetails?.name}
            </DialogTitle>
            <DialogDescription>
              Detailed information about this AI model
            </DialogDescription>
          </DialogHeader>

          {selectedForDetails && (
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold mb-1">Description</h4>
                <p className="text-muted-foreground">
                  {selectedForDetails.description}
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-muted-foreground">Context Length:</span>
                  <p className="font-medium">
                    {formatContextLength(selectedForDetails.context_length)} tokens
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Modality:</span>
                  <p className="font-medium">
                    {selectedForDetails.architecture?.modality || "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Tokenizer:</span>
                  <p className="font-medium">
                    {selectedForDetails.architecture?.tokenizer || "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Pricing:</span>
                  <p className="font-medium">
                    {isFreeModel(selectedForDetails) ? "Free" : "Paid"}
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <span className="text-muted-foreground">Model ID:</span>
                <p className="font-mono text-xs mt-1">
                  {selectedForDetails.id}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
