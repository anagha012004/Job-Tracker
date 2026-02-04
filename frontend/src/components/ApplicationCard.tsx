import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Application } from '../types';

interface Props {
  application: Application;
  onStatusChange: (id: string, status: Application['status']) => void;
  onDelete: (id: string) => void;
  onUpdate?: (id: string, updates: Partial<Application>) => void;
}

const ApplicationCard: React.FC<Props> = ({ application, onStatusChange, onDelete, onUpdate }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    salaryExpected: application.salaryExpected || '',
    salaryOffered: application.salaryOffered || '',
    responseDate: application.responseDate || '',
    notes: application.notes || ''
  });
  
  const handleSaveEdit = () => {
    if (onUpdate) {
      onUpdate(application._id!, {
        salaryExpected: editData.salaryExpected ? parseInt(editData.salaryExpected.toString()) : undefined,
        salaryOffered: editData.salaryOffered ? parseInt(editData.salaryOffered.toString()) : undefined,
        responseDate: editData.responseDate || undefined,
        notes: editData.notes || undefined
      });
    }
    setIsEditing(false);
  };

  const formatSalary = (amount?: number) => {
    if (!amount) return null;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getResponseTime = () => {
    if (!application.responseDate) return null;
    const applied = new Date(application.date);
    const responded = new Date(application.responseDate);
    const days = Math.ceil((responded.getTime() - applied.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Applied': return '📝';
      case 'Interview': return '🎯';
      case 'Rejected': return '❌';
      case 'Offer': return '🎉';
      default: return '📝';
    }
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div 
      className="app-card"
      whileHover={{ 
        y: -8, 
        rotateX: 2,
        transition: { duration: 0.3, ease: "easeOut" }
      }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="app-header">
        <div>
          <div className="app-title">{application.jobTitle}</div>
          <div className="app-company">🏢 {application.company}</div>
          <div className="app-date">📅 {formatDate(application.date)}</div>
          {application.salaryExpected && (
            <div className="app-salary">💰 Expected: {formatSalary(application.salaryExpected)}</div>
          )}
          {application.salaryOffered && (
            <div className="app-salary offer">🎉 Offered: {formatSalary(application.salaryOffered)}</div>
          )}
          {getResponseTime() && (
            <div className="response-time">⏱️ Response: {getResponseTime()} days</div>
          )}
        </div>
        <div className="card-actions">
          <span className={`status-badge status-${application.status.toLowerCase()}`}>
            {getStatusIcon(application.status)} {application.status}
          </span>
          <button 
            className="expand-btn"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? '▲' : '▼'}
          </button>
        </div>
      </div>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="app-details"
          >
            {!isEditing ? (
              <div className="details-view">
                {application.notes && (
                  <div className="detail-item">
                    <strong>📝 Notes:</strong>
                    <p>{application.notes}</p>
                  </div>
                )}
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsEditing(true)}
                >
                  ✏️ Edit Details
                </button>
              </div>
            ) : (
              <div className="details-edit">
                <div className="edit-row">
                  <div className="form-group">
                    <label>Expected Salary</label>
                    <input
                      type="number"
                      value={editData.salaryExpected}
                      onChange={(e) => setEditData({...editData, salaryExpected: e.target.value})}
                      placeholder="e.g. 75000"
                    />
                  </div>
                  <div className="form-group">
                    <label>Offered Salary</label>
                    <input
                      type="number"
                      value={editData.salaryOffered}
                      onChange={(e) => setEditData({...editData, salaryOffered: e.target.value})}
                      placeholder="e.g. 80000"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Response Date</label>
                  <input
                    type="date"
                    value={editData.responseDate}
                    onChange={(e) => setEditData({...editData, responseDate: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea
                    rows={3}
                    value={editData.notes}
                    onChange={(e) => setEditData({...editData, notes: e.target.value})}
                    placeholder="Add notes about this application..."
                  />
                </div>
                <div className="edit-actions">
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={handleSaveEdit}
                  >
                    ✓ Save
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {application.url && (
        <div className="app-url">
          <a href={application.url} target="_blank" rel="noopener noreferrer">
            🔗 View Job Posting
          </a>
        </div>
      )}
      
      <div className="app-actions">
        <select 
          value={application.status} 
          onChange={(e) => onStatusChange(application._id!, e.target.value as Application['status'])}
        >
          <option value="Applied">📝 Applied</option>
          <option value="Interview">🎯 Interview</option>
          <option value="Rejected">❌ Rejected</option>
          <option value="Offer">🎉 Offer</option>
        </select>
        <button 
          className="btn btn-danger" 
          onClick={() => onDelete(application._id!)}
          title="Delete application"
        >
          🗑️
        </button>
      </div>
    </motion.div>
  );
};

export default ApplicationCard;