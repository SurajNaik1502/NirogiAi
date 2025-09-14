import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { notificationService, Notification } from '@/services/notificationService';
import { format, parseISO } from 'date-fns';
import { fetchMedications } from '@/services/medicationService';
import { fetchAppointments } from '@/services/appointmentService';

const NotificationDropdown = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    if (!user) return;

    try {
      // Fetch stored notifications
      const storedNotifications = await notificationService.fetchNotifications(user.id);
      
      // Generate medication reminders
      const medications = await fetchMedications(user.id);
      const medicationNotifications: Notification[] = [];
      
      medications.forEach(medication => {
        const settings = notificationService.getNotificationSettings(medication.id);
        if (settings && settings.next_notification) {
          const nextTime = new Date(settings.next_notification);
          const now = new Date();
          const timeUntil = Math.ceil((nextTime.getTime() - now.getTime()) / (1000 * 60)); // minutes
          
          if (timeUntil > 0 && timeUntil <= 60) { // Show if within next hour
            medicationNotifications.push({
              id: `med_${medication.id}`,
              user_id: user.id,
              title: 'Medication Reminder',
              message: `Time to take ${medication.name} in ${timeUntil} minutes`,
              type: 'medication',
              related_id: medication.id,
              read: false,
              scheduled_for: settings.next_notification,
              created_at: new Date().toISOString()
            });
          }
        }
      });

      // Generate appointment reminders (24 hours before)
      const appointments = await fetchAppointments(user.id);
      const appointmentNotifications: Notification[] = [];
      
      appointments.forEach(appointment => {
        const appointmentTime = new Date(appointment.datetime);
        const now = new Date();
        const timeUntil = appointmentTime.getTime() - now.getTime();
        const hoursUntil = Math.ceil(timeUntil / (1000 * 60 * 60));
        
        if (hoursUntil > 0 && hoursUntil <= 24) {
          appointmentNotifications.push({
            id: `appt_${appointment.id}`,
            user_id: user.id,
            title: 'Upcoming Appointment',
            message: `Appointment with Dr. ${appointment.doctor_name} in ${hoursUntil} hours`,
            type: 'appointment',
            related_id: appointment.id,
            read: false,
            scheduled_for: appointment.datetime,
            created_at: new Date().toISOString()
          });
        }
      });

      const allNotifications = [
        ...storedNotifications,
        ...medicationNotifications,
        ...appointmentNotifications
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setNotifications(allNotifications);
      setUnreadCount(allNotifications.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  useEffect(() => {
    loadNotifications();
    // Refresh notifications every minute
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAsRead = async (notificationId: string) => {
    if (notificationId.startsWith('med_') || notificationId.startsWith('appt_')) {
      // For generated notifications, just update local state
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } else {
      // For stored notifications, update in database
      await notificationService.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    }
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'medication':
        return '💊';
      case 'appointment':
        return '📅';
      default:
        return '🔔';
    }
  };

  const formatNotificationTime = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'MMM d, h:mm a');
    } catch {
      return 'Just now';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-foreground">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <p className="text-sm text-muted-foreground">{unreadCount} unread</p>
          )}
        </div>
        <ScrollArea className="h-96">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No notifications</p>
            </div>
          ) : (
            <div className="space-y-1">
              {notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`p-3 hover:bg-accent/50 cursor-pointer border-b border-border/50 ${
                    !notification.read ? 'bg-accent/20' : ''
                  }`}
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-lg">{getNotificationIcon(notification.type)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-medium truncate">
                          {notification.title}
                        </h4>
                        {!notification.read && (
                          <div className="h-2 w-2 bg-blue-500 rounded-full flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatNotificationTime(notification.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationDropdown;