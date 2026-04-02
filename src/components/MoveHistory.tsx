import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface MoveHistoryProps {
  moves: string[];
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({ moves }) => {
  const pairs: [string, string?][] = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push([moves[i], moves[i + 1]]);
  }

  return (
    <div className="bg-card rounded-lg border border-border p-3">
      <h3 className="font-heading text-sm font-semibold text-foreground mb-2">Moves</h3>
      <ScrollArea className="h-48">
        <div className="space-y-0.5">
          {pairs.length === 0 && (
            <p className="text-xs text-muted-foreground italic">No moves yet</p>
          )}
          {pairs.map(([white, black], i) => (
            <div key={i} className="flex text-xs font-mono">
              <span className="w-6 text-muted-foreground">{i + 1}.</span>
              <span className="w-16 text-foreground">{white}</span>
              <span className="w-16 text-foreground">{black || ''}</span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
