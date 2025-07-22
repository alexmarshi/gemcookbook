"use client";

import { useState } from "react";
import { Evidence } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Copy, X, FileText, Mail, Image } from "lucide-react";

interface EvidenceDrawerProps {
  evidence: Evidence | null;
  isOpen: boolean;
  onClose: () => void;
}

const getEvidenceIcon = (type: Evidence["type"]) => {
  switch (type) {
    case "pdf":
      return <FileText className="h-5 w-5" />;
    case "email":
      return <Mail className="h-5 w-5" />;
    case "image":
      return <Image className="h-5 w-5" />;
    default:
      return <FileText className="h-5 w-5" />;
  }
};

export function EvidenceDrawer({ evidence, isOpen, onClose }: EvidenceDrawerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (evidence?.content) {
      await navigator.clipboard.writeText(evidence.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!evidence) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                {getEvidenceIcon(evidence.type)}
              </div>
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-lg leading-tight">
                  {evidence.title}
                </DialogTitle>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant="secondary" className="capitalize">
                    {evidence.type}
                  </Badge>
                  {evidence.pages && (
                    <Badge variant="outline">
                      {evidence.pages.length} page{evidence.pages.length !== 1 ? 's' : ''}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {evidence.content && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="flex items-center space-x-2"
                >
                  <Copy className="h-4 w-4" />
                  <span>{copied ? "Copied!" : "Copy"}</span>
                </Button>
              )}
              <DialogClose asChild>
                <Button variant="ghost" size="sm">
                  <X className="h-4 w-4" />
                </Button>
              </DialogClose>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full">
            <div className="p-4">
              {evidence.type === "email" && evidence.content ? (
                <div className="bg-muted/50 rounded-lg p-4">
                  <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                    {evidence.content}
                  </pre>
                </div>
              ) : evidence.type === "pdf" ? (
                <div className="space-y-4">
                  <div className="bg-muted/50 rounded-lg p-8 text-center">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">PDF Document</h3>
                    <p className="text-muted-foreground mb-4">
                      {evidence.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      In a production environment, this would display the PDF using a viewer like react-pdf.
                      For now, this is a placeholder showing the document information.
                    </p>
                    {evidence.pages && (
                      <div className="mt-4">
                        <p className="text-sm font-medium">Relevant Pages:</p>
                        <div className="flex flex-wrap gap-2 mt-2 justify-center">
                          {evidence.pages.map((page) => (
                            <Badge key={page} variant="outline">
                              Page {page}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-muted/50 rounded-lg p-8 text-center">
                  <Image className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">Image Evidence</h3>
                  <p className="text-muted-foreground">
                    {evidence.title}
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}