interface StepperProps {
  value: number;
  label: string;
  onDecrement: () => void;
  onIncrement: () => void;
  canDecrement?: boolean;
  canIncrement?: boolean;
}

export function Stepper({ value, label, onDecrement, onIncrement, canDecrement = true, canIncrement = true }: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={onDecrement} disabled={!canDecrement} aria-label="One fewer">
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={onIncrement} disabled={!canIncrement} aria-label="One more">
        +
      </button>
    </div>
  );
}
