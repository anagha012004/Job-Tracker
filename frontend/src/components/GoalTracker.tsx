import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Application } from '../types';

interface Props {
  applications: Application[];
}

interface Goal {
  id: string;
  type: 'weekly' | 'monthly';
  target: number;
  current: number;
  period: string;
}

const GoalTracker: React.FC<Props> = ({ applications }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoalTarget, setNewGoalTarget] = useState(5);
  const [newGoalType, setNewGoalType] = useState<'weekly' | 'monthly'>('weekly');

  useEffect(() => {
    updateGoals();
  }, [applications]);

  const updateGoals = () => {
    const now = new Date();
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const weeklyApps = applications.filter(app => new Date(app.date) >= weekStart).length;
    const monthlyApps = applications.filter(app => new Date(app.date) >= monthStart).length;

    const savedGoals = JSON.parse(localStorage.getItem('jobTrackerGoals') || '[]');
    
    const updatedGoals = savedGoals.map((goal: Goal) => ({
      ...goal,
      current: goal.type === 'weekly' ? weeklyApps : monthlyApps,
      period: goal.type === 'weekly' 
        ? `Week of ${weekStart.toLocaleDateString()}`
        : `${now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
    }));

    setGoals(updatedGoals);
  };

  const addGoal = () => {
    const newGoal: Goal = {
      id: Date.now().toString(),
      type: newGoalType,
      target: newGoalTarget,
      current: 0,
      period: ''
    };

    const updatedGoals = [...goals, newGoal];
    setGoals(updatedGoals);
    localStorage.setItem('jobTrackerGoals', JSON.stringify(updatedGoals));
    setShowGoalModal(false);
    updateGoals();
  };

  const deleteGoal = (id: string) => {
    const updatedGoals = goals.filter(goal => goal.id !== id);
    setGoals(updatedGoals);
    localStorage.setItem('jobTrackerGoals', JSON.stringify(updatedGoals));
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return '#56ab2f';
    if (percentage >= 75) return '#4facfe';
    if (percentage >= 50) return '#ffa502';
    return '#ff6b6b';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="goal-tracker"
    >
      <div className="goal-header">
        <h2>🎯 Goal Tracker</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowGoalModal(true)}
        >
          ➕ Add Goal
        </button>
      </div>

      <div className="goals-grid">
        {goals.map(goal => {
          const percentage = getProgressPercentage(goal.current, goal.target);
          const color = getProgressColor(percentage);
          
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="goal-card"
            >
              <div className="goal-card-header">
                <div className="goal-info">
                  <h3>{goal.type === 'weekly' ? '📅 Weekly' : '📆 Monthly'} Goal</h3>
                  <p>{goal.period}</p>
                </div>
                <button 
                  className="delete-goal"
                  onClick={() => deleteGoal(goal.id)}
                >
                  🗑️
                </button>
              </div>

              <div className="goal-progress">
                <div className="progress-text">
                  <span className="current">{goal.current}</span>
                  <span className="separator">/</span>
                  <span className="target">{goal.target}</span>
                  <span className="label">applications</span>
                </div>
                
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    style={{ backgroundColor: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                
                <div className="progress-percentage">
                  {percentage.toFixed(0)}% Complete
                  {percentage >= 100 && <span className="achievement">🏆</span>}
                </div>
              </div>

              {percentage >= 100 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="goal-achieved"
                >
                  🎉 Goal Achieved!
                </motion.div>
              )}
            </motion.div>
          );
        })}

        {goals.length === 0 && (
          <div className="no-goals">
            <div className="no-goals-icon">🎯</div>
            <h3>No Goals Set</h3>
            <p>Set application goals to track your progress!</p>
          </div>
        )}
      </div>

      {showGoalModal && (
        <div className="modal-overlay" onClick={() => setShowGoalModal(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>🎯 Set New Goal</h2>
            
            <div className="form-group">
              <label>Goal Type</label>
              <select 
                value={newGoalType} 
                onChange={(e) => setNewGoalType(e.target.value as 'weekly' | 'monthly')}
              >
                <option value="weekly">📅 Weekly</option>
                <option value="monthly">📆 Monthly</option>
              </select>
            </div>

            <div className="form-group">
              <label>Target Applications</label>
              <input
                type="number"
                min="1"
                max="100"
                value={newGoalTarget}
                onChange={(e) => setNewGoalTarget(parseInt(e.target.value))}
              />
            </div>

            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowGoalModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={addGoal}
              >
                Create Goal
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default GoalTracker;