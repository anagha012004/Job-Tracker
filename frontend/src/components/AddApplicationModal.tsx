import React, { useState } from 'react';
import { Application } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Application, '_id' | 'userId'>) => void;
}

const AddApplicationModal: React.FC<Props> = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    company: '',
    jobTitle: '',
    url: '',
    status: 'Applied' as Application['status'],
    salaryExpected: '',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      date: new Date().toISOString(),
      salaryExpected: formData.salaryExpected ? parseInt(formData.salaryExpected) : undefined
    });
    setFormData({ company: '', jobTitle: '', url: '', status: 'Applied', salaryExpected: '', notes: '' });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>➕ Add Manual Application</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Company Name</label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Job Title</label>
            <input
              type="text"
              value={formData.jobTitle}
              onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Job URL (optional)</label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            />
          </div>
          
          <div className="form-group">
            <label>Expected Salary (optional)</label>
            <input
              type="number"
              placeholder="e.g. 75000"
              value={formData.salaryExpected}
              onChange={(e) => setFormData({ ...formData, salaryExpected: e.target.value })}
            />
          </div>
          
          <div className="form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as Application['status'] })}
            >
              <option value="Applied">📝 Applied</option>
              <option value="Interview">🎯 Interview</option>
              <option value="Rejected">❌ Rejected</option>
              <option value="Offer">🎉 Offer</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Notes (optional)</label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add any notes about this application..."
            />
          </div>
          
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              ➕ Add Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddApplicationModal;