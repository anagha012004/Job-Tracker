import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env?.REACT_APP_OPENAI_API_KEY || window.REACT_APP_OPENAI_API_KEY || 'demo-key',
  dangerouslyAllowBrowser: true
});

export interface AIAnalysis {
  resumeOptimization: string[];
  skillGaps: string[];
  interviewQuestions: string[];
  coverLetter: string;
}

export const aiService = {
  async analyzeJobApplication(jobDescription: string, resume?: string): Promise<AIAnalysis> {
    try {
      const prompt = `
        Analyze this job description and provide:
        1. Resume optimization suggestions (5 key points)
        2. Skill gaps to address (3-5 skills)
        3. Interview questions to prepare for (5 questions)
        4. A personalized cover letter template

        Job Description: ${jobDescription}
        ${resume ? `Current Resume: ${resume}` : ''}

        Format as JSON with keys: resumeOptimization, skillGaps, interviewQuestions, coverLetter
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1500,
        temperature: 0.7
      });

      const content = response.choices[0]?.message?.content;
      if (!content) throw new Error('No response from AI');

      try {
        return JSON.parse(content);
      } catch {
        return this.parseTextResponse(content);
      }
    } catch (error) {
      console.error('AI Analysis error:', error);
      return this.getFallbackAnalysis();
    }
  },

  async generateCoverLetter(company: string, jobTitle: string, jobDescription: string): Promise<string> {
    try {
      const prompt = `
        Generate a professional cover letter for:
        Company: ${company}
        Position: ${jobTitle}
        Job Description: ${jobDescription}

        Make it personalized, concise (3 paragraphs), and compelling.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 800,
        temperature: 0.7
      });

      return response.choices[0]?.message?.content || this.getFallbackCoverLetter(company, jobTitle);
    } catch (error) {
      console.error('Cover letter generation error:', error);
      return this.getFallbackCoverLetter(company, jobTitle);
    }
  },

  parseTextResponse(content: string): AIAnalysis {
    const lines = content.split('\n').filter(line => line.trim());
    return {
      resumeOptimization: lines.slice(0, 5).map(line => line.replace(/^[\d\-\*\.\s]+/, '')),
      skillGaps: ['Communication skills', 'Technical expertise', 'Leadership abilities'],
      interviewQuestions: [
        'Tell me about yourself',
        'Why are you interested in this role?',
        'What are your strengths?',
        'Describe a challenging project',
        'Where do you see yourself in 5 years?'
      ],
      coverLetter: content.slice(0, 500) + '...'
    };
  },

  getFallbackAnalysis(): AIAnalysis {
    return {
      resumeOptimization: [
        "Quantify achievements with specific metrics and numbers",
        "Use action verbs to start each bullet point",
        "Tailor keywords to match the job description",
        "Highlight relevant technical skills prominently",
        "Include measurable impact and results"
      ],
      skillGaps: [
        "Cloud platforms (AWS, Azure, GCP)",
        "Data analysis and visualization",
        "Project management methodologies",
        "Communication and leadership skills"
      ],
      interviewQuestions: [
        "Tell me about a challenging project you worked on",
        "How do you handle tight deadlines and pressure?",
        "Describe your experience with team collaboration",
        "What interests you about this role and company?",
        "How do you stay updated with industry trends?"
      ],
      coverLetter: "Dear Hiring Manager,\n\nI am excited to apply for this position. My background and skills align well with your requirements.\n\nI look forward to discussing how I can contribute to your team.\n\nBest regards"
    };
  },

  getFallbackCoverLetter(company: string, jobTitle: string): string {
    return `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}. With my relevant experience and passion for the field, I am confident I would be a valuable addition to your team.

My background has prepared me well for this role, and I am excited about the opportunity to contribute to ${company}'s continued success. I am particularly drawn to your company's mission and values.

I would welcome the opportunity to discuss how my skills and enthusiasm can benefit your organization. Thank you for considering my application.

Best regards,
[Your Name]`;
  }
};