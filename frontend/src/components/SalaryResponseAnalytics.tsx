import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, LineChart, Line } from 'recharts';
import { Application } from '../types';

interface Props {
  applications: Application[];
}

const SalaryResponseAnalytics: React.FC<Props> = ({ applications }) => {
  const getSalaryData = () => {
    return applications
      .filter(app => app.salaryExpected || app.salaryOffered)
      .map(app => ({
        company: app.company,
        expected: app.salaryExpected || 0,
        offered: app.salaryOffered || 0,
        difference: (app.salaryOffered || 0) - (app.salaryExpected || 0)
      }));
  };

  const getResponseTimeData = () => {
    return applications
      .filter(app => app.responseDate && app.status !== 'Applied')
      .map(app => {
        const applied = new Date(app.date);
        const responded = new Date(app.responseDate!);
        const days = Math.ceil((responded.getTime() - applied.getTime()) / (1000 * 60 * 60 * 24));
        return {
          company: app.company,
          days,
          status: app.status
        };
      })
      .sort((a, b) => a.days - b.days);
  };

  const getAverageResponseTime = () => {
    const responseTimes = getResponseTimeData();
    if (responseTimes.length === 0) return 0;
    return Math.round(responseTimes.reduce((sum, item) => sum + item.days, 0) / responseTimes.length);
  };

  const getSalaryStats = () => {
    const salaryData = getSalaryData();
    const withOffers = salaryData.filter(item => item.offered > 0);
    
    if (withOffers.length === 0) return { avgExpected: 0, avgOffered: 0, avgDifference: 0 };
    
    const avgExpected = Math.round(salaryData.reduce((sum, item) => sum + item.expected, 0) / salaryData.length);
    const avgOffered = Math.round(withOffers.reduce((sum, item) => sum + item.offered, 0) / withOffers.length);
    const avgDifference = avgOffered - avgExpected;
    
    return { avgExpected, avgOffered, avgDifference };
  };

  const salaryData = getSalaryData();
  const responseData = getResponseTimeData();
  const avgResponseTime = getAverageResponseTime();
  const salaryStats = getSalaryStats();

  const formatSalary = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="salary-response-analytics"
    >
      <div className="analytics-header">
        <h2>💰 Salary & Response Analytics</h2>
        <div className="key-metrics">
          <div className="metric">
            <span className="metric-value">{avgResponseTime}</span>
            <span className="metric-label">Avg Response Days</span>
          </div>
          <div className="metric">
            <span className="metric-value">{formatSalary(salaryStats.avgOffered)}</span>
            <span className="metric-label">Avg Offer</span>
          </div>
          <div className="metric">
            <span className={`metric-value ${salaryStats.avgDifference >= 0 ? 'positive' : 'negative'}`}>
              {salaryStats.avgDifference >= 0 ? '+' : ''}{formatSalary(salaryStats.avgDifference)}
            </span>
            <span className="metric-label">Avg Difference</span>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        {salaryData.length > 0 && (
          <div className="chart-card">
            <h3>💰 Salary Expectations vs Offers</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salaryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="company" stroke="#fff" />
                <YAxis stroke="#fff" tickFormatter={formatSalary} />
                <Tooltip 
                  formatter={(value: number) => formatSalary(value)}
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Bar dataKey="expected" fill="#4facfe" name="Expected" />
                <Bar dataKey="offered" fill="#56ab2f" name="Offered" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {responseData.length > 0 && (
          <div className="chart-card">
            <h3>⏱️ Company Response Times</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={responseData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="company" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip 
                  formatter={(value: number) => [`${value} days`, 'Response Time']}
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Bar 
                  dataKey="days" 
                  fill="#ffa502"
                  name="Response Time (days)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {salaryData.length > 0 && (
          <div className="chart-card full-width">
            <h3>📊 Salary Gap Analysis</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={salaryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="company" stroke="#fff" />
                <YAxis stroke="#fff" tickFormatter={formatSalary} />
                <Tooltip 
                  formatter={(value: number) => formatSalary(value)}
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Bar 
                  dataKey="difference" 
                  fill={(entry: any) => entry.difference >= 0 ? '#56ab2f' : '#ff6b6b'}
                  name="Salary Difference"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {salaryData.length === 0 && responseData.length === 0 && (
        <div className="no-data">
          <div className="no-data-icon">📊</div>
          <h3>No Salary or Response Data</h3>
          <p>Add salary expectations and update response dates to see analytics</p>
        </div>
      )}
    </motion.div>
  );
};

export default SalaryResponseAnalytics;