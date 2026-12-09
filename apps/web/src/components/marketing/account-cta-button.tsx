'use client';

import React from 'react';
import Link from 'next/link';
import { Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTenant } from '@/lib/auth/tenant-context';

interface AccountCtaButtonProps {
  loggedOutLabel?: string;
  loggedInLabel?: string;
  className?: string;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive';
  showIcon?: boolean;
}

export function AccountCtaButton({
  loggedOutLabel = 'Company Sign Up',
  loggedInLabel = 'Open Dashboard',
  className = '',
  size = 'lg',
  variant = 'outline',
  showIcon = true,
}: AccountCtaButtonProps) {
  const { user } = useTenant();

  return (
    <Link href={user ? '/dashboard' : '/signup'} className="w-full sm:w-auto">
      <Button size={size} variant={variant} className={className}>
        {showIcon && <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />}
        <span>{user ? loggedInLabel : loggedOutLabel}</span>
      </Button>
    </Link>
  );
}
