import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QtyStepperProps {
  qty: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onAdd: () => void;
  disabled?: boolean;
  className?: string;
}

/** Blinkit-style control: an ADD button that becomes a − / qty / + stepper. */
export const QtyStepper = ({
  qty,
  onIncrement,
  onDecrement,
  onAdd,
  disabled,
  className,
}: QtyStepperProps) => {
  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        disabled={disabled}
        className={cn(
          'h-9 w-full rounded-lg border-2 border-primary bg-primary/5 text-sm font-bold uppercase tracking-wide text-primary transition-colors',
          'hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary/5 disabled:hover:text-primary',
          className,
        )}
      >
        {disabled ? 'Out of stock' : 'Add'}
      </button>
    );
  }

  return (
    <div
      className={cn(
        'flex h-9 w-full items-center justify-between rounded-lg bg-primary text-primary-foreground',
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className="flex h-full w-9 items-center justify-center rounded-l-lg transition-colors hover:bg-primary/80"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="text-sm font-bold tabular-nums">{qty}</span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={disabled}
        aria-label="Increase quantity"
        className="flex h-full w-9 items-center justify-center rounded-r-lg transition-colors hover:bg-primary/80 disabled:opacity-40"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};
