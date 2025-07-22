"use client";

import { motion } from "framer-motion";
import { Event, Evidence } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { FileText, Mail, Image } from "lucide-react";

interface EventCardProps {
  event: Event;
  evidence: Evidence[];
  onEvidenceClick: (evidenceId: string) => void;
}

const getEvidenceIcon = (type: Evidence["type"]) => {
  switch (type) {
    case "pdf":
      return <FileText className="h-4 w-4" />;
    case "email":
      return <Mail className="h-4 w-4" />;
    case "image":
      return <Image className="h-4 w-4" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
};

export function EventCard({ event, evidence, onEvidenceClick }: EventCardProps) {
  const eventEvidence = evidence.filter(ev => event.evidenceIds.includes(ev.id));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      id={`event-${event.id}`}
      className="scroll-mt-20"
    >
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{event.title}</CardTitle>
            <Badge variant="outline">
              {format(new Date(event.date), "MMMM dd, yyyy")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4 leading-relaxed">
            {event.summary}
          </p>
          
          {eventEvidence.length > 0 && (
            <div>
              <h4 className="font-medium mb-3">Related Evidence</h4>
              <div className="grid gap-2">
                {eventEvidence.map((ev) => (
                  <motion.div
                    key={ev.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-start h-auto p-3 text-left"
                      onClick={() => onEvidenceClick(ev.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          {getEvidenceIcon(ev.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{ev.title}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {ev.type} • Click to view
                          </p>
                        </div>
                      </div>
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}