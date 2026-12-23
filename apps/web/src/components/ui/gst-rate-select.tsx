'use client';

import React, { useState } from 'react';
import { GST_RATES } from '@invoice/core';

interface GstRateSelectProps {
  value: number;
  onChange: (rate: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

/** Current GST rates, plus Custom for special ones such as 3% on gold or a rate on an older invoice. */
export function GstRateSelect({ value, onChange, className = '', style }: GstRateSelectProps) {
  const [typing, setTyping] = useState(false);
  const rate = Number(value) || 0;
  const rates = GST_RATES.includes(rate as (typeof GST_RATES)[number]) ? [...GST_RATES] : [...GST_RATES, rate].sort((a, b) => a - b);

  if (typing) {
    return (
      <input
        type="number"
        autoFocus
        min="0"
        max="100"
        step="any"
        aria-label="Custom GST rate"
        defaultValue={rate || ''}
        onChange={(e) => onChange(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
        onBlur={() => setTyping(false)}
        className={className}
        style={style}
      />
    );
  }

  return (
    <select
      value={rate}
      aria-label="GST rate"
      onChange={(e) => (e.target.value === 'custom' ? setTyping(true) : onChange(Number(e.target.value)))}
      className={`${className} cursor-pointer`}
      style={style}
    >
      {rates.map((option) => (
        <option key={option} value={option}>
          {option}%
        </option>
      ))}
      <option value="custom">Custom</option>
    </select>
  );
}
