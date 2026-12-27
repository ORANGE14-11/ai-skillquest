import {
  BarChart3, Bot, BrainCircuit, CalendarDays, Code2, Cpu, FileSearch, Gamepad2,
  Globe, Leaf, LineChart, MessageSquareText, MessagesSquare, Network, PieChart,
  ScanEye, Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  BarChart3, Bot, BrainCircuit, CalendarDays, Code2, Cpu, FileSearch, Gamepad2,
  Globe, Leaf, LineChart, MessageSquareText, MessagesSquare, Network, PieChart,
  ScanEye, Sparkles,
};

export default function PathIcon({ name, className = '' }: { name: string; className?: string }) {
  const Icon = MAP[name] ?? Sparkles;
  return <Icon className={className} />;
}
