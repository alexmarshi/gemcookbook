"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { CaseData } from "@/lib/types";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, Scale, FileText } from "lucide-react";

interface SearchCommandProps {
  caseData: CaseData;
  isOpen: boolean;
  onClose: () => void;
  onEventSelect: (eventId: string) => void;
  onEvidenceSelect: (evidenceId: string) => void;
  onClaimSelect: (claimId: string) => void;
}

export function SearchCommand({
  caseData,
  isOpen,
  onClose,
  onEventSelect,
  onEvidenceSelect,
  onClaimSelect,
}: SearchCommandProps) {
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [onClose]);

  const handleSelect = (type: string, id: string) => {
    switch (type) {
      case "event":
        onEventSelect(id);
        break;
      case "evidence":
        onEvidenceSelect(id);
        break;
      case "claim":
        onClaimSelect(id);
        break;
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0">
        <Command className="rounded-lg border shadow-md">
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Command.Input
              placeholder="Search events, claims, and evidence..."
              value={searchValue}
              onValueChange={setSearchValue}
              className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <Command.List className="max-h-[400px] overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
              No results found.
            </Command.Empty>
            
            <Command.Group heading="Events">
              {caseData.events.map((event) => (
                <Command.Item
                  key={event.id}
                  onSelect={() => handleSelect("event", event.id)}
                  className="flex items-center space-x-3 rounded-sm px-2 py-2 text-sm cursor-pointer hover:bg-accent"
                >
                  <Calendar className="h-4 w-4 text-blue-500" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{event.title}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {event.date} • {event.summary.substring(0, 60)}...
                    </p>
                  </div>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Claims">
              {caseData.claims.map((claim) => (
                <Command.Item
                  key={claim.id}
                  onSelect={() => handleSelect("claim", claim.id)}
                  className="flex items-center space-x-3 rounded-sm px-2 py-2 text-sm cursor-pointer hover:bg-accent"
                >
                  <Scale className="h-4 w-4 text-purple-500" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{claim.title}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {claim.oneLiner.substring(0, 80)}...
                    </p>
                  </div>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Evidence">
              {caseData.evidence.map((evidence) => (
                <Command.Item
                  key={evidence.id}
                  onSelect={() => handleSelect("evidence", evidence.id)}
                  className="flex items-center space-x-3 rounded-sm px-2 py-2 text-sm cursor-pointer hover:bg-accent"
                >
                  <FileText className="h-4 w-4 text-green-500" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{evidence.title}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="outline" className="text-xs capitalize">
                        {evidence.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {evidence.id.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}