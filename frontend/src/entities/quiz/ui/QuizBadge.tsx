import { Badge } from '@/shared/ui/badge';

interface QuizBadgeProps {
  category?: string;
}

export function QuizBadge({ category }: QuizBadgeProps) {
  if (!category) return null;
  return <Badge variant="secondary">{category}</Badge>;
}
