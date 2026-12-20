import {
  Activity,
  Dumbbell,
  BookOpen,
  Droplets,
  Target,
  Brain,
  Heart,
  Leaf,
  Sun,
  Moon,
  Music,
  Briefcase,
  Folder,
  Flame,
  Palette,
} from 'lucide-react';

const ICON_MAP = {
  activity: Activity,
  dumbbell: Dumbbell,
  book: BookOpen,
  droplets: Droplets,
  target: Target,
  brain: Brain,
  heart: Heart,
  leaf: Leaf,
  sun: Sun,
  moon: Moon,
  music: Music,
  briefcase: Briefcase,
  folder: Folder,
  flame: Flame,
  palette: Palette,
};

export function HabitIcon({ iconId, className = 'h-4 w-4', strokeWidth = 2.2 }) {
  const Icon = ICON_MAP[iconId];
  if (!Icon) {
    return null;
  }
  return <Icon className={className} strokeWidth={strokeWidth} />;
}
