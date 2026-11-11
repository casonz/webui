'use client';

import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function TeamFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  return <div className="field grid gap-2">
    <Label htmlFor={id}>搜索项目</Label>
    <Input id={id} type="search" value={value} onChange={event => onChange(event.target.value)} placeholder="输入项目名称" />
  </div>;
}
