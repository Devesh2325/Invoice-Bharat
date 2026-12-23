import React from 'react';
import type { GstinCheck } from '@invoice/core';

/** Shows what's wrong with a GSTIN under its input, or a warning when it belongs to another state. */
export function GstinMessage({ check }: { check: GstinCheck }) {
  const message = check.error || check.warning;
  if (!message) return null;
  return (
    <p
      role="status"
      className={`mt-1 text-xs ${check.error ? 'text-red-600 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'}`}
    >
      {message}
    </p>
  );
}
