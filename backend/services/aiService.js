// Local Heuristic AI Engine for resume parsing, career recommendations, skill gap analysis, and placement predictions.

// List of standard tech keywords to scan for ATS scoring
const TECH_KEYWORDS = [
  'react', 'node.js', 'express', 'mongodb', 'javascript', 'html', 'css', 'typescript',
  'python', 'java', 'sql', 'docker', 'aws', 'git', 'c++', 'kubernetes', 'cloud', 'ci/cd',
  'tailwind', 'angular', 'vue', 'next.js', 'machine learning', 'data structure', 'algorithms'
];

/**
 * Analyzes resume text and profiles to determine ATS score, skills, and gaps.
 */
export const analyzeResume = (studentSkills = [], resumeFilename = '') => {
  // Mock scanning of text based on the file name and student's profile skills
  // In a real environment, we'd use pdf-parse/mammoth to extract raw text
  const extractedSkills = [...studentSkills];
  
  // Base ATS score on completed fields in profile + skills match
  let score = 55; // Base score
  
  if (extractedSkills.length > 0) {
    score += Math.min(extractedSkills.length * 4, 20); // max 20 points
  }
  
  // Check typical profile formats
  if (resumeFilename) score += 10;
  
  // Find missing highly-requested placement keywords
  const missingKeywords = TECH_KEYWORDS.filter(
    (kw) => !extractedSkills.map(s => s.toLowerCase()).includes(kw)
  ).slice(0, 5); // Recommend top 5 missing
  
  // Custom feedback list
  const feedback = [];
  if (score < 70) {
    feedback.push('Your ATS score is low. Add more industry-relevant skills (e.g., Cloud, Docker).');
  } else {
    feedback.push('Good ATS score! Ensure your bullet points highlight quantifiable achievements.');
  }
  
  if (extractedSkills.length < 5) {
    feedback.push('Add at least 5 tech skills to improve search visibility to HR recruiters.');
  }
  
  if (!resumeFilename) {
    feedback.push('Upload a PDF resume to enable recruiters to view your formal application.');
  } else {
    feedback.push('Resume format is parsed successfully. Keep it to a single page.');
  }

  return {
    atsScore: Math.min(score, 100),
    extractedSkills,
    missingKeywords,
    feedback
  };
};

/**
 * Career recommendations based on skill set and academic standing.
 */
export const recommendCareers = (studentSkills = [], cgpa = 7.0) => {
  const skillsLower = studentSkills.map((s) => s.toLowerCase());
  const recommendations = [];

  // Matcher rules
  if (skillsLower.includes('react') || skillsLower.includes('javascript') || skillsLower.includes('tailwind') || skillsLower.includes('css')) {
    recommendations.push({
      role: 'Frontend Developer',
      confidence: 'High',
      learningPath: ['Advanced React Router & State Management', 'TypeScript Deep Dive', 'CSS Grid/Flexbox UI design'],
      certifications: ['Meta Frontend Developer Professional Certificate', 'AWS Certified Cloud Practitioner']
    });
  }

  if (skillsLower.includes('node.js') || skillsLower.includes('express') || skillsLower.includes('mongodb') || skillsLower.includes('sql')) {
    recommendations.push({
      role: 'Backend Developer',
      confidence: 'High',
      learningPath: ['Express Middleware Architecture', 'Database indexing & query tuning (Mongoose/SQL)', 'Docker containers'],
      certifications: ['MongoDB Certified Developer Associate', 'Node.js Application Developer (LFW211)']
    });
  }

  if (skillsLower.includes('python') || skillsLower.includes('machine learning') || skillsLower.includes('sql')) {
    recommendations.push({
      role: 'Data Scientist / ML Engineer',
      confidence: 'Medium',
      learningPath: ['Supervised and Unsupervised Learning', 'Pandas & Numpy Data Wrangling', 'SQL analytics and Window Functions'],
      certifications: ['Google Data Analytics Certificate', 'TensorFlow Developer Certificate']
    });
  }

  if (skillsLower.includes('docker') || skillsLower.includes('aws') || skillsLower.includes('kubernetes')) {
    recommendations.push({
      role: 'DevOps / Cloud Engineer',
      confidence: 'High',
      learningPath: ['CI/CD Pipeline creation (GitHub Actions)', 'Terraform Infrastructure-as-Code', 'AWS IAM and Networking'],
      certifications: ['AWS Certified Solutions Architect', 'CKA: Certified Kubernetes Administrator']
    });
  }

  // General fallback
  if (recommendations.length === 0) {
    recommendations.push({
      role: 'Associate Software Engineer (Generalist)',
      confidence: 'Medium',
      learningPath: ['Data Structures & Algorithms in Java/C++', 'Object-Oriented Programming', 'Git version control basics'],
      certifications: ['Oracle Certified Professional: Java SE Programmer']
    });
  }

  return recommendations;
};

/**
 * Compares student skills with job requirements to determine gaps.
 */
export const analyzeSkillGap = (studentSkills = [], jobRequirements = []) => {
  const sSkills = studentSkills.map((s) => s.toLowerCase().trim());
  const jReqs = jobRequirements.map((r) => r.toLowerCase().trim());

  const matchingSkills = jobRequirements.filter((req) => sSkills.includes(req.toLowerCase().trim()));
  const missingSkills = jobRequirements.filter((req) => !sSkills.includes(req.toLowerCase().trim()));

  const gapPercentage = jobRequirements.length > 0 
    ? Math.round((missingSkills.length / jobRequirements.length) * 100) 
    : 0;

  // Resource suggestions for missing skills
  const resourceMapping = {
    'react': 'React.js official documentation & Epic React course',
    'node.js': 'Node.js Design Patterns book & Node.js guides',
    'express': 'Express.js Getting Started guides',
    'mongodb': 'MongoDB University free courses (M001+)',
    'sql': 'SQLZoo interactive tutorials & LeetCode SQL study plans',
    'python': 'Python for Everybody (Coursera) & RealPython tutorials',
    'docker': 'Docker Official Get Started guide & KodeKloud Docker courses',
    'aws': 'Stephane Maarek\'s AWS Solutions Architect courses on Udemy',
    'git': 'Git Immersion & GitHub Skills courses',
    'kubernetes': 'Mumshad Mannambeth\'s Certified Kubernetes Administrator courses'
  };

  const learningResources = missingSkills.map(skill => {
    const key = skill.toLowerCase().trim();
    return {
      skill,
      resource: resourceMapping[key] || `Search online tutorials or documentation for ${skill}`
    };
  });

  return {
    matchingSkills,
    missingSkills,
    gapPercentage,
    learningResources
  };
};

/**
 * Predicts placement chances based on student parameters.
 */
export const predictPlacement = (studentProfile = {}) => {
  const {
    cgpa = 0,
    skills = [],
    projects = [],
    certifications = [],
    backlogs = 0
  } = studentProfile;

  let score = 0;

  // 1. CGPA Component (max 30 points)
  // 9+ = 30 points, 8+ = 25 points, 7+ = 20 points, 6+ = 15 points
  if (cgpa >= 9.0) score += 30;
  else if (cgpa >= 8.0) score += 25;
  else if (cgpa >= 7.0) score += 20;
  else if (cgpa >= 6.0) score += 15;
  else score += 5;

  // 2. Skills Component (max 25 points)
  score += Math.min(skills.length * 5, 25);

  // 3. Projects Component (max 25 points)
  score += Math.min(projects.length * 8, 25);

  // 4. Certifications Component (max 20 points)
  score += Math.min(certifications.length * 6, 20);

  // 5. Backlog Penalty (subtract 20 points if any active backlog)
  if (backlogs > 0) {
    score -= 20;
  }

  // Clamp score
  score = Math.max(0, Math.min(score, 100));

  let probability = 'Low';
  let insights = [];

  if (score >= 75) {
    probability = 'High';
    insights.push('Excellent profile! You have strong academics and multiple projects/certifications.');
  } else if (score >= 50) {
    probability = 'Medium';
    insights.push('Decent profile, but there is room for improvement.');
    if (skills.length < 5) insights.push('Acquire at least 2-3 more technical skills.');
    if (projects.length < 2) insights.push('Add another major project highlighting full-stack execution.');
  } else {
    probability = 'Low';
    insights.push('High risk. Prioritize strengthening your core fundamentals.');
    if (backlogs > 0) insights.push('Focus on clearing your active backlogs immediately.');
    if (cgpa < 7.0) insights.push('Try to boost your academic CGPA in upcoming semesters.');
    if (skills.length === 0) insights.push('Start learning core languages (JavaScript, Python, Java) and build basic projects.');
  }

  return {
    score,
    probability,
    insights
  };
};
