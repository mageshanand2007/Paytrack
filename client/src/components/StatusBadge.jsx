import React from 'react';
import { Badge } from './ui';
import { STATUS_CONFIG } from '../utils/formatters';

export const StatusBadge = ({ status, className }) => {
  const config = STATUS_CONFIG[status] || { label: status || 'Unknown', tone: 'neutral' };
  return (
    <Badge tone={config.tone} dot className={className}>
      {config.label}
    </Badge>
  );
};
