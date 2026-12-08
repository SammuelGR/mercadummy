import { Minus as MinusIcon, Plus as PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

type QuantitySelectorProps = {
  disabled?: boolean;
  max: number;
  onChange: (quantity: number) => void;
  value: number;
};

function clampQuantity(value: number, max: number): number {
  if (!Number.isFinite(value) || max < 1) {
    return 1;
  }

  return Math.min(max, Math.max(1, Math.trunc(value)));
}

export default function QuantitySelector({ disabled = false, max, onChange, value }: QuantitySelectorProps) {
  const { t } = useTranslation();
  const [draftValue, setDraftValue] = useState<string | null>(null);

  const maxStock = Math.max(1, max);
  const inputValue = draftValue ?? String(value);
  const parsed = Number(inputValue);
  const rawQuantity =
    draftValue !== null && draftValue.trim() !== '' && Number.isFinite(parsed) ? Math.trunc(parsed) : value;

  function handleDecrease() {
    setDraftValue(null);
    onChange(clampQuantity(rawQuantity - 1, maxStock));
  }

  function handleIncrease() {
    setDraftValue(null);
    onChange(clampQuantity(rawQuantity + 1, maxStock));
  }

  function handleBlur() {
    if (draftValue === null) {
      return;
    }

    setDraftValue(null);

    const nextQuantity = clampQuantity(rawQuantity, maxStock);

    if (nextQuantity !== value) {
      onChange(nextQuantity);
    }
  }

  return (
    <div className="inline-flex h-10 items-center rounded-lg border border-control-border/70 bg-surface-raised">
      <button
        aria-label={t('quantity.decrease')}
        className="grid h-full w-10 place-items-center rounded-l-lg text-text transition-colors duration-150
          enabled:hover:bg-surface enabled:hover:text-accent focus-visible:z-10 focus-visible:outline-2
          focus-visible:outline-offset-2 focus-visible:outline-focus disabled:text-text-muted/50"
        disabled={disabled || rawQuantity <= 1}
        onClick={handleDecrease}
        type="button"
      >
        <MinusIcon aria-hidden="true" className="size-4" />
      </button>

      <input
        aria-label={t('quantity.label')}
        className="h-full w-14 [appearance:textfield] border-x border-border/50 bg-transparent text-center text-sm
          font-medium text-text tabular-nums focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2
          focus-visible:outline-focus disabled:text-text-muted/50 [&::-webkit-inner-spin-button]:appearance-none
          [&::-webkit-outer-spin-button]:appearance-none"
        disabled={disabled}
        inputMode="numeric"
        max={maxStock}
        min={1}
        onBlur={handleBlur}
        onChange={(event) => setDraftValue(event.target.value)}
        type="number"
        value={inputValue}
      />

      <button
        aria-label={t('quantity.increase')}
        className="grid h-full w-10 place-items-center rounded-r-lg text-text transition-colors duration-150
          enabled:hover:bg-surface enabled:hover:text-accent focus-visible:z-10 focus-visible:outline-2
          focus-visible:outline-offset-2 focus-visible:outline-focus disabled:text-text-muted/50"
        disabled={disabled || rawQuantity >= max}
        onClick={handleIncrease}
        type="button"
      >
        <PlusIcon aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
