"use client";

import { useState, useEffect } from "react";
import { CaseData, Evidence } from "@/lib/types";
import { Timeline } from "@/components/Timeline";
import { EventCard } from "@/components/EventCard";
import { ClaimTabs } from "@/components/ClaimTabs";
import { EvidenceDrawer } from "@/components/EvidenceDrawer";
import { SearchCommand } from "@/components/SearchCommand";
import { ExportButton } from "@/components/ExportButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Gavel } from "lucide-react";

// Import the case data
import caseDataJson from "@/data/case.json";

export default function HomePage() {
  const [caseData] = useState<CaseData>(caseDataJson as CaseData);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [selectedClaimId, setSelectedClaimId] = useState<string | undefined>();
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);
  const [isEvidenceDrawerOpen, setIsEvidenceDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Set default selections
  useEffect(() => {
    if (caseData.events.length > 0 && !selectedEventId) {
      setSelectedEventId(caseData.events[0].id);
    }
    if (caseData.claims.length > 0 && !selectedClaimId) {
      setSelectedClaimId(caseData.claims[0].id);
    }
  }, [caseData, selectedEventId, selectedClaimId]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape") {
        setIsEvidenceDrawerOpen(false);
        setIsSearchOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleEventClick = (eventId: string) => {
    setSelectedEventId(eventId);
    // Scroll to the event card
    setTimeout(() => {
      const element = document.getElementById(`event-${eventId}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);
  };

  const handleEvidenceClick = (evidenceId: string) => {
    const evidence = caseData.evidence.find(e => e.id === evidenceId);
    if (evidence) {
      setSelectedEvidence(evidence);
      setIsEvidenceDrawerOpen(true);
    }
  };

  const handleClaimChange = (claimId: string) => {
    setSelectedClaimId(claimId);
  };

  const handleSearchEventSelect = (eventId: string) => {
    handleEventClick(eventId);
  };

  const handleSearchClaimSelect = (claimId: string) => {
    setSelectedClaimId(claimId);
  };

  const handleSearchEvidenceSelect = (evidenceId: string) => {
    handleEvidenceClick(evidenceId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <Gavel className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">Interactive Case Analysis</h1>
              </div>
              <Badge variant="outline">{caseData.caseNumber}</Badge>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsSearchOpen(true)}
                className="hidden sm:flex"
              >
                <Search className="h-4 w-4 mr-2" />
                Search
                <kbd className="ml-2 pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                  <span className="text-xs">⌘</span>K
                </kbd>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsSearchOpen(true)}
                className="sm:hidden"
              >
                <Search className="h-4 w-4" />
              </Button>
              <ThemeToggle />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-sm text-muted-foreground">
              {caseData.plaintiff} v. {caseData.defendant}
            </p>
          </div>
        </div>
      </header>

      {/* Timeline */}
      <Timeline
        events={caseData.events}
        onEventClick={handleEventClick}
        selectedEventId={selectedEventId}
      />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Events */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Timeline Details</h2>
            <div className="space-y-6">
              {caseData.events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  evidence={caseData.evidence}
                  onEvidenceClick={handleEvidenceClick}
                />
              ))}
            </div>
          </div>

          {/* Right Column - Claims */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Legal Claims</h2>
            <ClaimTabs
              claims={caseData.claims}
              onEvidenceClick={handleEvidenceClick}
              selectedClaimId={selectedClaimId}
              onClaimChange={handleClaimChange}
            />
          </div>
        </div>
      </div>

      {/* Evidence Drawer */}
      <EvidenceDrawer
        evidence={selectedEvidence}
        isOpen={isEvidenceDrawerOpen}
        onClose={() => setIsEvidenceDrawerOpen(false)}
      />

      {/* Search Command */}
      <SearchCommand
        caseData={caseData}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onEventSelect={handleSearchEventSelect}
        onEvidenceSelect={handleSearchEvidenceSelect}
        onClaimSelect={handleSearchClaimSelect}
      />

      {/* Export Button */}
      <ExportButton
        caseData={caseData}
        selectedClaimId={selectedClaimId}
        selectedEventId={selectedEventId}
      />
    </div>
  );
}
