import { Badge } from '@/shared/ui/badge';
import { SessionStatus } from '../model/types';
import { SESSION_STATUS_CONFIG } from '../model/constants';

interface SessionStatusBadgeProps {
  status: SessionStatus;
}

export function SessionStatusBadge({ status }: SessionStatusBadgeProps) {
  const config = SESSION_STATUS_CONFIG[status];
  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}
