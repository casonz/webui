'use client';

import { Button } from '@/components/ui/button';

export function TeamEmptyState({ title, description, onReset }: {
  title: string; description: string; onReset: () => void;
}) {
  return <div className="flex flex-col items-center gap-4 py-12 text-center">
    <h2 className="text-xl font-medium">{title}</h2>
    <p className="text-base text-muted-foreground">{description}</p>
    <Button type="button" variant="secondary" onClick={onReset}>清除筛选</Button>
  </div>;
}
