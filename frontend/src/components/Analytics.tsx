import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Application } from '../types';

interface Props {
  applications: Application[];
}

const Analytics: React.FC<Props> = ({ applications }) => {
  const getStatusData = () => {
    const statusCounts = applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status,
      value: count,
      color: {
        Applied: '#4facfe',
        Interview: '#ffa502',
        Rejected: '#ff6b6b',
        Offer: '#56ab2f'
      }[status] || '#667eea'
    }));
  };

  const getMonthlyData = () => {
    const monthlyApps = applications.reduce((acc, app) => {
      const month = new Date(app.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(monthlyApps).map(([month, count]) => ({ month, applications: count }));
  };

  const getCompanyData = () => {
    const companyCounts = applications.reduce((acc, app) => {
      acc[app.company] = (acc[app.company] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(companyCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([company, count]) => ({ company, count }));
  };

  const getSuccessRate = () => {
    const total = applications.length;
    const offers = applications.filter(app => app.status === 'Offer').length;
    const interviews = applications.filter(app => app.status === 'Interview').length;
    return {
      offerRate: total ? ((offers / total) * 100).toFixed(1) : '0',
      interviewRate: total ? ((interviews / total) * 100).toFixed(1) : '0'
    };
  };

  const statusData = getStatusData();
  const monthlyData = getMonthlyData();
  const companyData = getCompanyData();
  const successRate = getSuccessRate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="analytics-dashboard"
    >
      <div className="analytics-header">
        <h2>📊 Analytics Dashboard</h2>
        <div className="success-metrics">
          <div className="metric">
            <span className="metric-value">{successRate.offerRate}%</span>
            <span className="metric-label">Offer Rate</span>
          </div>
          <div className="metric">
            <span className="metric-value">{successRate.interviewRate}%</span>
            <span className="metric-label">Interview Rate</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Application Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Monthly Applications</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px'
                }} 
              />
              <Line type="monotone" dataKey="applications" stroke="#667eea" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>Top Companies Applied</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={companyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="company" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px'
                }} 
              />
              <Bar dataKey="count" fill="#764ba2" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

export default Analytics;