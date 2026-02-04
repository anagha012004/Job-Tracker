import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiService, AIAnalysis } from '../services/aiService';
import { Application } from '../types';

interface Props {
  applications: Application[];
}

const AIAssistant: React.FC<Props> = ({ applications }) => {
  const [activeTab, setActiveTab] = useState<'resume' | 'cover' | 'interview' | 'skills'>('resume');
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) return;
    
    setLoading(true);
    try {
      const result = await aiService.analyzeJobApplication(jobDescription, resume);
      setAnalysis(result);
    } catch (error) {
      console.error('Analysis failed:', error);
    }
    setLoading(false);
  };

  const handleGenerateCoverLetter = async (app?: Application) => {
    const company = app?.company || 'Company';
    const jobTitle = app?.jobTitle || 'Position';
    const description = jobDescription || 'Job description not provided';
    
    setLoading(true);
    try {
      const letter = await aiService.generateCoverLetter(company, jobTitle, description);
      setCoverLetter(letter);
    } catch (error) {
      console.error('Cover letter generation failed:', error);
    }
    setLoading(false);
  };

  const tabs = [
    { id: 'resume', label: '📝 Resume', icon: '📝' },
    { id: 'cover', label: '📄 Cover Letter', icon: '📄' },
    { id: 'interview', label: '🎯 Interview Prep', icon: '🎯' },
    { id: 'skills', label: '🚀 Skill Gaps', icon: '🚀' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="ai-assistant"
    >
      <div className="ai-header">
        <h2>🤖 AI Career Assistant</h2>
        <p>Get personalized insights and recommendations powered by AI</p>
      </div>

      <div className="ai-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`ai-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id as any)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="ai-content">
        <AnimatePresence mode="wait">
          {activeTab === 'resume' && (
            <motion.div
              key="resume"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="ai-section"
            >
              <h3>📝 Resume Optimization</h3>
              <div className="input-group">
                <label>Job Description</label>
                <textarea
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here..."
                />
              </div>
              <div className="input-group">
                <label>Your Resume (optional)</label>
                <textarea
                  rows={6}
                  value={resume}
                  onChange={(e) => setResume(e.target.value)}
                  placeholder="Paste your resume content here for personalized suggestions..."
                />
              </div>
              <button 
                className="btn btn-primary"
                onClick={handleAnalyze}
                disabled={loading || !jobDescription.trim()}
              >
                {loading ? '🔄 Analyzing...' : '🚀 Analyze & Optimize'}
              </button>

              {analysis && (
                <div className="ai-results">
                  <h4>💡 Optimization Suggestions</h4>
                  <ul className="suggestions-list">
                    {analysis.resumeOptimization.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'cover' && (
            <motion.div
              key="cover"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="ai-section"
            >
              <h3>📄 Cover Letter Generator</h3>
              <div className="app-selector">
                <label>Select Application (optional)</label>
                <select 
                  value={selectedApp?._id || ''}
                  onChange={(e) => {
                    const app = applications.find(a => a._id === e.target.value);
                    setSelectedApp(app || null);
                  }}
                >
                  <option value="">Manual Entry</option>
                  {applications.map(app => (
                    <option key={app._id} value={app._id}>
                      {app.company} - {app.jobTitle}
                    </option>
                  ))}
                </select>
              </div>
              
              {!selectedApp && (
                <div className="input-group">
                  <label>Job Description</label>
                  <textarea
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description here..."
                  />
                </div>
              )}

              <button 
                className="btn btn-primary"
                onClick={() => handleGenerateCoverLetter(selectedApp || undefined)}
                disabled={loading}
              >
                {loading ? '✍️ Generating...' : '✨ Generate Cover Letter'}
              </button>

              {coverLetter && (
                <div className="ai-results">
                  <h4>📄 Generated Cover Letter</h4>
                  <div className="cover-letter-output">
                    <pre>{coverLetter}</pre>
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigator.clipboard.writeText(coverLetter)}
                    >
                      📋 Copy to Clipboard
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'interview' && (
            <motion.div
              key="interview"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="ai-section"
            >
              <h3>🎯 Interview Preparation</h3>
              <p>Get AI-generated interview questions based on the job role</p>
              
              {!analysis ? (
                <div className="no-analysis">
                  <p>📝 First analyze a job description in the Resume tab to get interview questions</p>
                </div>
              ) : (
                <div className="ai-results">
                  <h4>❓ Practice Questions</h4>
                  <div className="questions-list">
                    {analysis.interviewQuestions.map((question, index) => (
                      <div key={index} className="question-card">
                        <div className="question-number">Q{index + 1}</div>
                        <div className="question-text">{question}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'skills' && (
            <motion.div
              key="skills"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="ai-section"
            >
              <h3>🚀 Skill Gap Analysis</h3>
              <p>Identify skills you should develop for your target roles</p>
              
              {!analysis ? (
                <div className="no-analysis">
                  <p>📝 First analyze a job description in the Resume tab to identify skill gaps</p>
                </div>
              ) : (
                <div className="ai-results">
                  <h4>📈 Skills to Develop</h4>
                  <div className="skills-grid">
                    {analysis.skillGaps.map((skill, index) => (
                      <div key={index} className="skill-card">
                        <div className="skill-icon">🎯</div>
                        <div className="skill-name">{skill}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AIAssistant;