import React from 'react';
import { Bell } from "lucide-react";
import { Button } from "./button";
import { Badge } from "./badge";

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

interface NotificationBellProps {
  onNotificationUpdate?: (count: number) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  onNotificationUpdate
}) => {
  // Mock notifications for now
  const notifications: Notification[] = [];
  const unreadCount = 0;

  return (
    <div className="relative">
      <Button variant="ghost" size="sm" className="relative">
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>
    </div>
  );
};
