interface QuantityStepperProps {
  value: number;
  label: string;
  canDecrement: boolean;
  canIncrement: boolean;
  onDecrement: () => void;
  onIncrement: () => void;
}

export function QuantityStepper({ value, label, canDecrement, canIncrement, onDecrement, onIncrement }: QuantityStepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="stepper__btn" onClick={onDecrement} disabled={!canDecrement} aria-label="Decrease quantity">
        −
      </button>
      <output className="stepper__value" aria-live="polite">
        {value}
      </output>
      <button type="button" className="stepper__btn" onClick={onIncrement} disabled={!canIncrement} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
