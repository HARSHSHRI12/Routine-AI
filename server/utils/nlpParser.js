/**
 * Natural Language Parser for Task Creation
 * Parses inputs like "2-3 DSA padhna hai and 3-4 react and 5-6 interview questions"
 */

const parseNaturalLanguageInput = (input) => {
  const tasks = [];
  
  try {
    // Clean and normalize input
    const normalizedInput = input.toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();

    // Common patterns for time ranges
    const timePattern = /(\d{1,2})-(\d{1,2})\s*([a-zA-Z\s]+?)(?:\s+and\s+|\s*$)/g;
    
    let match;
    while ((match = timePattern.exec(normalizedInput)) !== null) {
      const [, startHour, endHour, subjectText] = match;
      
      // Parse hours
      const start = parseInt(startHour, 10);
      const end = parseInt(endHour, 10);
      
      // Validate time range
      if (start >= end || start < 0 || start > 23 || end < 1 || end > 24) {
        continue;
      }
      
      // Extract subject from text
      const subject = extractSubject(subjectText);
      if (!subject) continue;
      
      // Create start and end time for today
      const today = new Date();
      const startTime = new Date(today);
      startTime.setHours(start, 0, 0, 0);
      
      const endTime = new Date(today);
      endTime.setHours(end, 0, 0, 0);
      
      // If the time has already passed today, schedule for tomorrow
      if (startTime <= new Date()) {
        startTime.setDate(startTime.getDate() + 1);
        endTime.setDate(endTime.getDate() + 1);
      }
      
      tasks.push({
        title: `Study ${subject}`,
        subject: subject,
        startTime: startTime,
        endTime: endTime,
        priority: determinePriority(subjectText)
      });
    }
    
    // If no time pattern found, try alternative patterns
    if (tasks.length === 0) {
      const alternativePattern = /(\d{1,2})\s*(?:to|-)?\s*(\d{1,2})\s+([^,]+)/g;
      
      while ((match = alternativePattern.exec(normalizedInput)) !== null) {
        const [, startHour, endHour, subjectText] = match;
        
        const start = parseInt(startHour, 10);
        const end = parseInt(endHour, 10);
        
        if (start >= end || start < 0 || start > 23 || end < 1 || end > 24) {
          continue;
        }
        
        const subject = extractSubject(subjectText);
        if (!subject) continue;
        
        const today = new Date();
        const startTime = new Date(today);
        startTime.setHours(start, 0, 0, 0);
        
        const endTime = new Date(today);
        endTime.setHours(end, 0, 0, 0);
        
        if (startTime <= new Date()) {
          startTime.setDate(startTime.getDate() + 1);
          endTime.setDate(endTime.getDate() + 1);
        }
        
        tasks.push({
          title: `Study ${subject}`,
          subject: subject,
          startTime: startTime,
          endTime: endTime,
          priority: determinePriority(subjectText)
        });
      }
    }
    
  } catch (error) {
    console.error('Error parsing natural language input:', error);
  }
  
  return tasks;
};

/**
 * Extract subject name from text
 */
const extractSubject = (text) => {
  // Clean the text
  let subject = text.trim()
    .replace(/padhna hai|padna hai|karna hai|study|learn|practice|revise/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  
  // Handle common abbreviations and expansions
  const subjectMappings = {
    'dsa': 'Data Structures & Algorithms',
    'ds': 'Data Structures',
    'algo': 'Algorithms',
    'react': 'React.js',
    'js': 'JavaScript',
    'css': 'CSS',
    'html': 'HTML',
    'node': 'Node.js',
    'mongo': 'MongoDB',
    'sql': 'SQL',
    'python': 'Python',
    'java': 'Java',
    'cp': 'Competitive Programming',
    'leetcode': 'LeetCode',
    'interview questions': 'Interview Preparation',
    'system design': 'System Design',
    'os': 'Operating Systems',
    'dbms': 'Database Management',
    'cn': 'Computer Networks',
    'oops': 'Object Oriented Programming'
  };
  
  // Check for exact matches first
  const lowerSubject = subject.toLowerCase();
  if (subjectMappings[lowerSubject]) {
    return subjectMappings[lowerSubject];
  }
  
  // Capitalize first letter of each word
  subject = subject.replace(/\b\w/g, l => l.toUpperCase());
  
  return subject.length > 0 ? subject : null;
};

/**
 * Determine task priority based on keywords
 */
const determinePriority = (text) => {
  const highPriorityKeywords = ['urgent', 'important', 'exam', 'test', 'interview', 'deadline'];
  const lowPriorityKeywords = ['optional', 'extra', 'leisure', 'hobby'];
  
  const lowerText = text.toLowerCase();
  
  if (highPriorityKeywords.some(keyword => lowerText.includes(keyword))) {
    return 'high';
  }
  
  if (lowPriorityKeywords.some(keyword => lowerText.includes(keyword))) {
    return 'low';
  }
  
  return 'medium';
};

module.exports = {
  parseNaturalLanguageInput,
  extractSubject,
  determinePriority
};