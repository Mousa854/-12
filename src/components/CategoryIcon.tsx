import {
  AlertTriangle,
  Briefcase,
  Gamepad2,
  HeartHandshake,
  Home,
  Lightbulb,
  ShieldAlert,
} from 'lucide-react';
import { CategoryKey } from '../types';

interface CategoryIconProps {
  category: CategoryKey;
  className?: string;
  strokeWidth?: number;
}

export function CategoryIcon({
  category,
  className = 'w-5 h-5',
  strokeWidth = 2.1,
}: CategoryIconProps) {
  switch (category) {
    case 'necessary':
      return <Home className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'leak':
      return <AlertTriangle className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'company':
      return <Briefcase className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'growth':
      return <Lightbulb className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'entertainment':
      return <Gamepad2 className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'charity':
      return <HeartHandshake className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'emergency':
      return <ShieldAlert className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}
