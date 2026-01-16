import { useEffect } from 'react';
import { X, PartyPopper } from 'lucide-react';
import type { WheelItem } from '@/types/wheel';

interface WinnerModalProps {
  winner: WheelItem | null;
  onClose: () => void;
  showProposedBy?: boolean; // Optional prop to show/hide "Propuesto por" text
}

export const WinnerModal = ({ winner, onClose, showProposedBy = true }: WinnerModalProps) => {
  useEffect(() => {
    if (winner) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [winner, onClose]);

  if (!winner) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative bg-card border-2 border-primary rounded-2xl p-8 max-w-md w-full mx-4 animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center space-y-4">
          <div className="flex justify-center gap-4 text-primary">
            <PartyPopper size={40} className="animate-bounce" />
            <PartyPopper size={40} className="animate-bounce" style={{ animationDelay: '0.1s' }} />
          </div>
          
          <h2 className="text-2xl font-bold text-muted-foreground uppercase tracking-wider">
            ¡Ganador!
          </h2>
          
          <p className="text-4xl font-extrabold text-primary winner-text py-4">
            {winner.name}
          </p>

          {showProposedBy && (
            <p className="text-lg text-muted-foreground">
              Propuesto por <span className="text-foreground font-semibold">{winner.proposedBy}</span>
            </p>
          )}

          <button
            onClick={onClose}
            className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all duration-200 mt-4"
          >
            ¡Genial!
          </button>
        </div>
      </div>
    </div>
  );
};
