import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function TeamSection({ title, children, tone = 'surface' }: {
  title: string; children: ReactNode; tone?: 'surface' | 'tint';
}) {
  return <Card className="border-0 shadow-none" style={{ borderRadius: 'var(--radius-card)', background: tone === 'tint' ? 'var(--theme-tint)' : 'var(--surface)' }}>
    <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
    <CardContent>{children}</CardContent>
  </Card>;
}
