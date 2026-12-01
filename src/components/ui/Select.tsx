import { ChevronDown } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SelectProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  /** Visually hidden label for screen readers. */
  label: string;
  icon?: ReactNode;
  className?: string;
}

/** Styled native <select> — keeps the OS picker on mobile and full keyboard support. */
export function Select<T extends string>({ value, onChange, options, label, icon, className }: SelectProps<T>) {
  const id = useId();

  return (
    <div className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      {icon && (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted [&>svg]:h-4 [&>svg]:w-4">
          {icon}
        </span>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={cn(
          'h-11 w-full cursor-pointer appearance-none rounded-md border border-border-strong bg-surface/80 pr-10 text-body-sm text-text',
          'transition-[border-color,box-shadow] duration-base ease-cinematic hover:border-primary/50 focus:border-primary focus:shadow-glow-primary focus:outline-none focus-visible:ring-0',
          icon ? 'pl-10' : 'pl-4',
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface text-text">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
      />
    </div>
  );
}
