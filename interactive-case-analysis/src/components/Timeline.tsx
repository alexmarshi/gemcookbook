"use client";

import { motion } from "framer-motion";
import { Event } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface TimelineProps {
  events: Event[];
  onEventClick: (eventId: string) => void;
  selectedEventId?: string;
}

export function Timeline({ events, onEventClick, selectedEventId }: TimelineProps) {
  const sortedEvents = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="w-full bg-card border-b">
      <div className="container mx-auto px-4 py-6">
        <h2 className="text-lg font-semibold mb-4">Case Timeline</h2>
        <div className="relative overflow-x-auto">
          <div className="flex space-x-6 pb-4" style={{ minWidth: `${sortedEvents.length * 280}px` }}>
            {sortedEvents.map((event, index) => (
              <motion.div
                key={event.id}
                className={`flex-shrink-0 w-64 cursor-pointer ${
                  selectedEventId === event.id ? "scale-105" : ""
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onEventClick(event.id)}
              >
                <div className="relative">
                  {/* Timeline line */}
                  {index < sortedEvents.length - 1 && (
                    <div className="absolute top-6 left-full w-6 h-0.5 bg-border z-0" />
                  )}
                  
                  {/* Event bubble */}
                  <div className={`relative z-10 p-4 rounded-lg border transition-all duration-200 ${
                    selectedEventId === event.id 
                      ? "bg-primary text-primary-foreground border-primary" 
                      : "bg-background hover:bg-muted border-border"
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant={selectedEventId === event.id ? "secondary" : "outline"}>
                        {format(new Date(event.date), "MMM dd")}
                      </Badge>
                      <div className={`w-3 h-3 rounded-full ${
                        selectedEventId === event.id ? "bg-primary-foreground" : "bg-primary"
                      }`} />
                    </div>
                    <h3 className="font-medium text-sm leading-tight mb-2">
                      {event.title}
                    </h3>
                    <p className={`text-xs leading-relaxed ${
                      selectedEventId === event.id ? "text-primary-foreground/80" : "text-muted-foreground"
                    }`}>
                      {event.summary.length > 80 
                        ? `${event.summary.substring(0, 80)}...` 
                        : event.summary
                      }
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}