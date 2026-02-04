import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Application } from './types';
import { api } from './api';
import ApplicationCard from './components/ApplicationCard';
import AddApplicationModal from './components/AddApplicationModal';
import Login from './components/Login';
import Register from './components/Register';
import ThreeBackground from './components/ThreeBackground';
import Analytics from './components/Analytics';
import KanbanBoard from './components/KanbanBoard';
import NotificationCenter from './components/NotificationCenter';
import GoalTracker from './components/GoalTracker';
import SalaryResponseAnalytics from './components/SalaryResponseAnalytics';
import AIAssistant from './components/AIAssistant';
import './App.css';

const App: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApps, setFilteredApps] = useState<Application[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'kanban' | 'analytics' | 'goals' | 'salary' | 'ai'>('dashboard');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
      
      // Sync token with Chrome extension on page load
      try {
        if ((window as any).chrome?.runtime) {
          (window as any).chrome.runtime.sendMessage(
            { action: 'setToken', token },
            (response: any) => {
              if (response?.success) {
                console.log('Token synced with extension on load');
              }
            }
          );
        }
      } catch (error) {
        // Extension not available, ignore
      }
      
      loadApplications();
    }
  }, []);

  useEffect(() => {
    if (Array.isArray(applications)) {
      setFilteredApps(
        statusFilter 
          ? applications.filter(app => app.status === statusFilter)
          : applications
      );
    } else {
      setFilteredApps([]);
    }
  }, [applications, statusFilter]);

  const handleLogin = (token: string, email: string) => {
    setIsAuthenticated(true);
    setUserEmail(email);
    
    // Sync token with Chrome extension
    try {
      if ((window as any).chrome?.runtime) {
        (window as any).chrome.runtime.sendMessage(
          { action: 'setToken', token },
          (response: any) => {
            if (response?.success) {
              console.log('Token synced with extension');
            }
          }
        );
      }
    } catch (error) {
      // Extension not available, ignore
    }
    
    loadApplications();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUserEmail('');
    setApplications([]);
  };

  const loadApplications = async () => {
    try {
      const response = await api.getApplications();
      setApplications(response.data);
    } catch (error) {
      console.error('Error loading applications:', error);
    }
  };

  const handleAddApplication = async (data: Omit<Application, '_id' | 'userId'>) => {
    try {
      await api.createApplication(data);
      loadApplications();
    } catch (error) {
      console.error('Error adding application:', error);
    }
  };

  const handleStatusChange = async (id: string, status: Application['status']) => {
    try {
      await api.updateApplication(id, { status });
      loadApplications();
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await api.deleteApplication(id);
        loadApplications();
      } catch (error) {
        console.error('Error deleting application:', error);
      }
    }
  };

  const handleUpdateApplication = async (id: string, updates: Partial<Application>) => {
    try {
      await api.updateApplication(id, updates);
      loadApplications();
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  const getStats = () => {
    if (!Array.isArray(applications)) {
      return { total: 0, pending: 0, interviews: 0 };
    }
    const total = applications.length;
    const pending = applications.filter(app => app.status === 'Applied').length;
    const interviews = applications.filter(app => app.status === 'Interview').length;
    return { total, pending, interviews };
  };

  if (!isAuthenticated) {
    return showRegister ? (
      <>
        <ThreeBackground />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <Register 
            onLogin={handleLogin} 
            switchToLogin={() => setShowRegister(false)} 
          />
        </motion.div>
      </>
    ) : (
      <>
        <ThreeBackground />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <Login 
            onLogin={handleLogin} 
            switchToRegister={() => setShowRegister(true)} 
          />
        </motion.div>
      </>
    );
  }

  const stats = getStats();

  return (
    <>
      <ThreeBackground />
      <div className="container">
        <motion.header
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="header-top">
            <h1>Job Application Tracker</h1>
            <div className="header-actions">
              <NotificationCenter applications={applications} />
              <div className="user-info">
                <span>👋 Welcome, {userEmail}</span>
                <button className="btn btn-secondary" onClick={handleLogout}>🚪 Logout</button>
              </div>
            </div>
          </div>
          
          <div className="navigation">
            <button 
              className={`nav-btn ${activeView === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveView('dashboard')}
            >
              🏠 Dashboard
            </button>
            <button 
              className={`nav-btn ${activeView === 'kanban' ? 'active' : ''}`}
              onClick={() => setActiveView('kanban')}
            >
              📋 Kanban
            </button>
            <button 
              className={`nav-btn ${activeView === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveView('analytics')}
            >
              📊 Analytics
            </button>
            <button 
              className={`nav-btn ${activeView === 'goals' ? 'active' : ''}`}
              onClick={() => setActiveView('goals')}
            >
              🎯 Goals
            </button>
            <button 
              className={`nav-btn ${activeView === 'salary' ? 'active' : ''}`}
              onClick={() => setActiveView('salary')}
            >
              💰 Salary
            </button>
            <button 
              className={`nav-btn ${activeView === 'ai' ? 'active' : ''}`}
              onClick={() => setActiveView('ai')}
            >
              🤖 AI Assistant
            </button>
          </div>
          
          {activeView === 'dashboard' && (
            <div className="stats">
              <div className="stat-card">
                <h3>{stats.total}</h3>
                <p>📊 Total Applications</p>
              </div>
              <div className="stat-card">
                <h3>{stats.pending}</h3>
                <p>⏳ Pending</p>
              </div>
              <div className="stat-card">
                <h3>{stats.interviews}</h3>
                <p>🎯 Interviews</p>
              </div>
            </div>
          )}
        </motion.header>

        <main>
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div 
                  className="controls"
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                    ➕ Add Manual Entry
                  </button>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">📋 All Status</option>
                    <option value="Applied">📝 Applied</option>
                    <option value="Interview">🎯 Interview</option>
                    <option value="Rejected">❌ Rejected</option>
                    <option value="Offer">🎉 Offer</option>
                  </select>
                </motion.div>

                <motion.div 
                  className="applications-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                >
                  <AnimatePresence mode="popLayout">
                    {!Array.isArray(filteredApps) || filteredApps.length === 0 ? (
                      <motion.div 
                        className="empty-state"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.5 }}
                      >
                        <div className="icon">💼</div>
                        <h3>No applications found</h3>
                        <p>Start applying to jobs and they'll appear here automatically!</p>
                      </motion.div>
                    ) : (
                      filteredApps.map((app, index) => (
                        <motion.div
                          key={app._id}
                          initial={{ opacity: 0, y: 50, rotateX: 10 }}
                          animate={{ opacity: 1, y: 0, rotateX: 0 }}
                          exit={{ opacity: 0, y: -50, rotateX: -10 }}
                          transition={{ 
                            duration: 0.6, 
                            delay: index * 0.1,
                            ease: "easeOut"
                          }}
                          layout
                        >
                          <ApplicationCard
                            application={app}
                            onStatusChange={handleStatusChange}
                            onDelete={handleDelete}
                            onUpdate={handleUpdateApplication}
                          />
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )}

            {activeView === 'kanban' && (
              <motion.div
                key="kanban"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <KanbanBoard
                  applications={applications}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                />
              </motion.div>
            )}

            {activeView === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <Analytics applications={applications} />
              </motion.div>
            )}

            {activeView === 'goals' && (
              <motion.div
                key="goals"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <GoalTracker applications={applications} />
              </motion.div>
            )}

            {activeView === 'salary' && (
              <motion.div
                key="salary"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <SalaryResponseAnalytics applications={applications} />
              </motion.div>
            )}

            {activeView === 'ai' && (
              <motion.div
                key="ai"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <AIAssistant applications={applications} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <AddApplicationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleAddApplication}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default App;