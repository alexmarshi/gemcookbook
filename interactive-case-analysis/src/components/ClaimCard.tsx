"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Claim } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Scale } from "lucide-react";

interface ClaimCardProps {
  claim: Claim;
  onEvidenceClick: (evidenceId: string) => void;
}

export function ClaimCard({ claim, onEvidenceClick }: ClaimCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-1">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Scale className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg leading-tight">{claim.title}</CardTitle>
              <p className="text-muted-foreground mt-2 leading-relaxed">
                {claim.oneLiner}
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {/* Toggle Details Button */}
            <Button
              variant="outline"
              onClick={() => setShowDetails(!showDetails)}
              className="w-full justify-between"
            >
              Legal Analysis
              {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>

            {/* Collapsible Details */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <ReactMarkdown>{claim.bodyMd}</ReactMarkdown>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Evidence Section */}
            {claim.evidenceIds.length > 0 && (
              <>
                <Button
                  variant="outline"
                  onClick={() => setShowEvidence(!showEvidence)}
                  className="w-full justify-between"
                >
                  Supporting Evidence ({claim.evidenceIds.length})
                  {showEvidence ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>

                <AnimatePresence>
                  {showEvidence && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-2">
                        {claim.evidenceIds.map((evidenceId, index) => (
                          <motion.div
                            key={evidenceId}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.2, delay: index * 0.1 }}
                          >
                            <Button
                              variant="ghost"
                              onClick={() => onEvidenceClick(evidenceId)}
                              className="w-full justify-start h-auto p-3 text-left"
                            >
                              <div className="flex items-center space-x-3">
                                <Badge variant="secondary" className="flex-shrink-0">
                                  {index + 1}
                                </Badge>
                                <span className="flex-1 text-sm">
                                  Evidence {evidenceId.toUpperCase()}
                                </span>
                              </div>
                            </Button>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}