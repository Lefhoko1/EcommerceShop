'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { Product } from '../../models/types';
import { ProductArt, SHELF_BACKGROUND } from './ProductArt';
import { Stepper } from './Stepper';

interface ProductSheetProps {
  product: Product | null;
  quantity: number;
  price: string;
  stockLabel: string | null;
  soldOut: boolean;
  canIncrement: boolean;
  onClose: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onAdd: () => void;
}

/** Product detail dialog. Escape and the backdrop close it; focus returns to the trigger. */
export function ProductSheet(props: ProductSheetProps) {
  const { product, onClose } = props;
  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!product) return;
    const trigger = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      trigger?.focus?.();
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="scrim"
          className="scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="sheet-in">
              <div className="sheet-art" style={{ background: SHELF_BACKGROUND[product.tone] }}>
                <button ref={closeRef} type="button" className="closer" onClick={onClose} aria-label="Close">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#004B49" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
                <ProductArt art={product.art} tone={product.tone} size={190} className="relative z-[1]" />
              </div>
              <div className="sheet-txt">
                {product.category && <p className="eyebrow !text-teal">{product.category}</p>}
                <h2 id="sheet-title" className="serif mb-2 text-[30px]">{product.name}</h2>
                <p className="price mb-3 !text-[26px]">{props.price}</p>
                <p className="note mb-[18px]">{product.description || product.blurb}</p>
                {props.stockLabel && <p className="note mb-3.5">{props.stockLabel}</p>}
                <div className="flex flex-wrap items-center gap-3">
                  <Stepper
                    label="Quantity"
                    value={props.quantity}
                    onDecrement={props.onDecrement}
                    onIncrement={props.onIncrement}
                    canDecrement={props.quantity > 1}
                    canIncrement={props.canIncrement}
                  />
                  {props.soldOut ? (
                    <button type="button" className="btn btn-ghost" disabled>Sold out</button>
                  ) : (
                    <button type="button" className="btn btn-accent" onClick={props.onAdd}>Add to bag</button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
