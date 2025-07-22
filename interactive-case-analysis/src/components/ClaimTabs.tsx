"use client";

import { Claim } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClaimCard } from "./ClaimCard";

interface ClaimTabsProps {
  claims: Claim[];
  onEvidenceClick: (evidenceId: string) => void;
  selectedClaimId?: string;
  onClaimChange: (claimId: string) => void;
}

export function ClaimTabs({ 
  claims, 
  onEvidenceClick, 
  selectedClaimId, 
  onClaimChange 
}: ClaimTabsProps) {
  const defaultValue = selectedClaimId || claims[0]?.id || "";

  return (
    <div className="w-full">
      <Tabs 
        value={defaultValue} 
        onValueChange={onClaimChange}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3">
          {claims.map((claim) => (
            <TabsTrigger 
              key={claim.id} 
              value={claim.id}
              className="text-xs sm:text-sm"
            >
              {claim.title.split(" ")[0]} {/* Show first word for mobile */}
              <span className="hidden sm:inline">
                {claim.title.split(" ").slice(1).join(" ")}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        
        {claims.map((claim) => (
          <TabsContent key={claim.id} value={claim.id} className="mt-6">
            <ClaimCard 
              claim={claim} 
              onEvidenceClick={onEvidenceClick}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}