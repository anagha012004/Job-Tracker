import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Application } from '../types';

interface Props {
  applications: Application[];
}

interface Notification {
  id: string;
  type: 'reminder' | 'deadline' | 'success' | 'warning';
  title: string;
  message: string;
  timestamp: Date;
}

const NotificationCenter: React.FC<Props> = ({ applications }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    generateNotifications();
  }, [applications]);

  const generateNotifications = () => {
    if (!Array.isArray(applications)) {
      setNotifications([]);
      return;
    }
    
    const newNotifications: Notification[] = [];
    const now = new Date();

    applications.forEach(app => {
      const appDate = new Date(app.date);
      const daysSinceApplication = Math.floor((now.getTime() - appDate.getTime()) / (1000 * 60 * 60 * 24));

      // Follow-up reminders
      if (app.status === 'Applied' && daysSinceApplication >= 7 && daysSinceApplication % 7 === 0) {
        newNotifications.push({
          id: `followup-${app._id}`,
          type: 'reminder',
          title: 'Follow-up Reminder',
          message: `Consider following up on your application to ${app.company} for ${app.jobTitle}`,
          timestamp: now
        });
      }

      // Stale applications
      if (app.status === 'Applied' && daysSinceApplication >= 30) {
        newNotifications.push({
          id: `stale-${app._id}`,
          type: 'warning',
          title: 'Stale Application',
          message: `Your application to ${app.company} is ${daysSinceApplication} days old. Consider updating the status.`,
          timestamp: now
        });
      }

      // Interview reminders
      if (app.status === 'Interview') {
        newNotifications.push({
          id: `interview-${app._id}`,
          type: 'success',
          title: 'Interview Scheduled',
          message: `Don't forget to prepare for your interview with ${app.company}!`,
          timestamp: now
        });
      }
    });

    // Application goals
    if (applications.length > 0) {
      const thisWeekApps = applications.filter(app => {
        const appDate = new Date(app.date);
        const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
        return appDate >= weekStart;
      }).length;

      if (thisWeekApps < 5) {
        newNotifications.push({
          id: 'weekly-goal',
          type: 'reminder',
          title: 'Weekly Goal',
          message: `You've applied to ${thisWeekApps} jobs this week. Try to reach 5 applications!`,
          timestamp: now
        });
      }
    }

    setNotifications(newNotifications.slice(0, 10)); // Limit to 10 notifications
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'reminder': return '⏰';
      case 'deadline': return '⚠️';
      case 'success': return '✅';
      case 'warning': return '🚨';
      default: return '📢';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'reminder': return '#4facfe';
      case 'deadline': return '#ffa502';
      case 'success': return '#56ab2f';
      case 'warning': return '#ff6b6b';
      default: return '#667eea';
    }
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="notification-center">
      <button 
        className="notification-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        🔔
        {notifications.length > 0 && (
          <span className="notification-badge">{notifications.length}</span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="notification-panel"
          >
            <div className="notification-header">
              <h3>🔔 Notifications</h3>
              <button onClick={() => setIsOpen(false)}>✕</button>
            </div>

            <div className="notification-list">
              {notifications.length === 0 ? (
                <div className="no-notifications">
                  <p>🎉 All caught up!</p>
                </div>
              ) : (
                notifications.map(notification => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="notification-item"
                    style={{ borderLeftColor: getNotificationColor(notification.type) }}
                  >
                    <div className="notification-content">
                      <div className="notification-title">
                        {getNotificationIcon(notification.type)} {notification.title}
                      </div>
                      <div className="notification-message">
                        {notification.message}
                      </div>
                      <div className="notification-time">
                        {notification.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                    <button 
                      className="dismiss-btn"
                      onClick={() => dismissNotification(notification.id)}
                    >
                      ✕
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;