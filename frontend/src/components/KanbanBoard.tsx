import React from 'react';
import { motion } from 'framer-motion';
import { Application } from '../types';

interface Props {
  applications: Application[];
  onStatusChange: (id: string, status: Application['status']) => void;
  onDelete: (id: string) => void;
}

const KanbanBoard: React.FC<Props> = ({ applications, onStatusChange, onDelete }) => {
  const columns = [
    { id: 'Applied', title: '📝 Applied', color: '#4facfe' },
    { id: 'Interview', title: '🎯 Interview', color: '#ffa502' },
    { id: 'Offer', title: '🎉 Offer', color: '#56ab2f' },
    { id: 'Rejected', title: '❌ Rejected', color: '#ff6b6b' }
  ];

  const getApplicationsByStatus = (status: string) => {
    return applications.filter(app => app.status === status);
  };

  const handleDragStart = (e: React.DragEvent, app: Application) => {
    e.dataTransfer.setData('application', JSON.stringify(app));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, newStatus: Application['status']) => {
    e.preventDefault();
    const appData = JSON.parse(e.dataTransfer.getData('application'));
    if (appData.status !== newStatus) {
      onStatusChange(appData._id, newStatus);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="kanban-board"
    >
      <div className="kanban-header">
        <h2>📋 Kanban Board</h2>
        <p>Drag and drop applications to change their status</p>
      </div>
      
      <div className="kanban-columns">
        {columns.map(column => (
          <div
            key={column.id}
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id as Application['status'])}
          >
            <div className="column-header" style={{ borderTopColor: column.color }}>
              <h3>{column.title}</h3>
              <span className="count">{getApplicationsByStatus(column.id).length}</span>
            </div>
            
            <div className="column-content">
              {getApplicationsByStatus(column.id).map((app, index) => (
                <motion.div
                  key={app._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="kanban-card"
                  draggable
                  onDragStart={(e) => handleDragStart(e, app)}
                >
                  <div className="card-header">
                    <h4>{app.jobTitle}</h4>
                    <button 
                      className="delete-btn"
                      onClick={() => onDelete(app._id!)}
                    >
                      🗑️
                    </button>
                  </div>
                  <p className="company">🏢 {app.company}</p>
                  <p className="date">📅 {new Date(app.date).toLocaleDateString()}</p>
                  {app.url && (
                    <a href={app.url} target="_blank" rel="noopener noreferrer" className="job-link">
                      🔗 View Job
                    </a>
                  )}
                </motion.div>
              ))}
              
              {getApplicationsByStatus(column.id).length === 0 && (
                <div className="empty-column">
                  <p>Drop applications here</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default KanbanBoard;