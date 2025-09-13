import React, { useState, useRef, useEffect } from 'react';
import { useTasks } from '../context/TaskContext';
import {  
  Plus, Filter, Search, BookOpen, X, Sparkles, Clock, Calendar, Zap, TrendingUp, Lightbulb,
  ChevronRight, CheckCircle, XCircle
} from 'lucide-react';
import TaskCard from '../components/TaskCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { motion, AnimatePresence } from 'framer-motion';

const TaskManager = () => {
  const { 
    tasks, 
    loading, 
    error, 
    createTasks, 
    filter, 
    setFilter, 
    clearError 
  } = useTasks();

  const [taskInput, setTaskInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showExamples, setShowExamples] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [recentlyCreated, setRecentlyCreated] = useState([]);
  const textareaRef = useRef(null);

  const handleCreateTasks = async (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;

    setIsCreating(true);
    const result = await createTasks(taskInput);
    
    if (result.success) {
      setRecentlyCreated(result.tasks || []);
      setTaskInput('');
      setTimeout(() => {
        const taskSection = document.getElementById('task-list-section');
        if (taskSection) taskSection.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    }
    
    setIsCreating(false);
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [taskInput]);

  const filteredTasks = tasks.filter(task => {
    const matchesFilter = filter === 'all' || task.status === filter;
    const matchesSearch = !searchTerm || 
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.subject.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const filterOptions = [
    { value: 'all', label: 'All Tasks', count: tasks.length, color: 'bg-gray-500' },
    { value: 'pending', label: 'Pending', count: tasks.filter(t => t.status === 'pending').length, color: 'bg-yellow-500' },
    { value: 'in-progress', label: 'In Progress', count: tasks.filter(t => t.status === 'in-progress').length, color: 'bg-blue-500' },
    { value: 'completed', label: 'Completed', count: tasks.filter(t => t.status === 'completed').length, color: 'bg-green-500' },
    { value: 'postponed', label: 'Postponed', count: tasks.filter(t => t.status === 'postponed').length, color: 'bg-red-500' }
  ];

  const examples = [
    "9-10 DSA and 10-11 React and 2-3 System Design",
    "bhai aaj 2-3 JavaScript padhna hai and 4-5 CSS",
    "11-12 interview questions revise karna hai",
    "3-4 DSA problems solve karo and 5-6 react concepts",
    "subah 7-8 exercise and 8-9 breakfast then 9-10 study"
  ];

  const quickSuggestions = [
    { text: "2-3 DSA", icon: <Zap className="w-4 h-4" /> },
    { text: "1-2 React", icon: <TrendingUp className="w-4 h-4" /> },
    { text: "3-4 Interview Prep", icon: <Lightbulb className="w-4 h-4" /> }
  ];

  if (loading && tasks.length === 0) return <LoadingSpinner text="Loading your tasks..." />;

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-primary-600 bg-clip-text text-transparent">Task Manager</h1>
          <p className="text-gray-600 mt-2">Create and manage your study tasks with AI-powered natural language</p>
        </div>
        <motion.div className="flex items-center gap-3 bg-white rounded-xl px-4 py-2 shadow-sm" whileHover={{ scale: 1.02 }}>
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">{filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} found</span>
        </motion.div>
      </motion.div>

      {/* Task Creation Form */}
      <motion.div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <motion.div className="bg-gradient-to-br from-primary-500 to-purple-600 p-2 rounded-lg" whileHover={{ rotate: 90 }} transition={{ duration: 0.3 }}>
              <Plus className="w-5 h-5 text-white" />
            </motion.div>
            <h2 className="text-xl font-bold text-gray-900">Create New Tasks</h2>
          </div>
          <p className="text-gray-500">Describe your tasks like you're talking to a friend</p>
        </div>

        <form onSubmit={handleCreateTasks} className="p-6 space-y-6">
          <div className="relative">
            <motion.label htmlFor="taskInput" className="block text-sm font-medium text-gray-700 mb-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Natural Language Input</motion.label>
            <motion.div className={`relative border-2 rounded-xl transition-all duration-300 ${inputFocused ? 'border-primary-500 ring-4 ring-primary-100' : 'border-gray-200 hover:border-gray-300'}`} whileHover={{ scale: 1.005 }}>
              <textarea
                ref={textareaRef}
                id="taskInput"
                value={taskInput}
                onChange={(e) => { setTaskInput(e.target.value); clearError(); }}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                placeholder="Example: '2-3 DSA padhna hai and 3-4 react and 5-6 interview questions revise karna hai'"
                className="w-full px-4 py-3 resize-none border-none focus:ring-0 focus:outline-none text-lg min-h-[120px] bg-transparent"
                disabled={isCreating}
                style={{ overflow: 'hidden' }}
              />
              {taskInput && (
                <motion.button type="button" onClick={() => setTaskInput('')} className="absolute top-3 right-3 p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} whileHover={{ scale: 1.1 }}>
                  <X className="w-4 h-4 text-gray-500" />
                </motion.button>
              )}
            </motion.div>

            {/* Quick Suggestions */}
            <motion.div className="flex flex-wrap gap-2 mt-3" initial={{ opacity: 0 }} animate={{ opacity: taskInput ? 0 : 1 }} transition={{ duration: 0.3 }}>
              {quickSuggestions.map((suggestion, index) => (
                <motion.button key={index} type="button" onClick={() => setTaskInput(prev => prev ? `${prev} and ${suggestion.text}` : suggestion.text)} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors" whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
                  {suggestion.icon}
                  {suggestion.text}
                </motion.button>
              ))}
            </motion.div>
          </div>

          {/* Examples Toggle */}
          <motion.button type="button" onClick={() => setShowExamples(!showExamples)} className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium" whileHover={{ x: 5 }}>
            <Sparkles className="w-4 h-4" />
            {showExamples ? 'Hide examples' : 'Show more examples'}
            <motion.span animate={{ rotate: showExamples ? 180 : 0 }} transition={{ duration: 0.3 }}>
              <ChevronRight className="w-4 h-4" />
            </motion.span>
          </motion.button>

          <AnimatePresence>
            {showExamples && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-primary-50 border border-primary-200 rounded-xl p-4 space-y-3">
                <h3 className="font-medium text-primary-900 flex items-center gap-2"><BookOpen className="w-4 h-4" />Natural Language Examples:</h3>
                <div className="space-y-2">
                  {examples.map((example, index) => (
                    <motion.div key={index} className="text-sm text-primary-800 p-2 bg-white rounded-lg border border-primary-100 cursor-pointer hover:bg-primary-100 transition-colors" onClick={() => setTaskInput(example)} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} whileHover={{ x: 5 }}>
                      "{example}"
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button type="submit" disabled={isCreating || !taskInput.trim()} className="w-full btn-primary py-4 text-lg font-semibold disabled:opacity-50 relative overflow-hidden group" whileHover={{ scale: isCreating ? 1 : 1.02 }} whileTap={{ scale: isCreating ? 1 : 0.98 }}>
            <motion.span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 transform" animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }} />
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isCreating ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                    <Clock className="w-5 h-5" />
                  </motion.div>
                  Creating Tasks...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Create Tasks with AI
                </>
              )}
            </span>
          </motion.button>
        </form>
      </motion.div>

      {/* Success & Error Messages */}
      <AnimatePresence>
        {recentlyCreated.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-xl shadow-sm">
            <p className="flex items-center"><CheckCircle className="w-5 h-5 mr-2" />Successfully created {recentlyCreated.length} task(s)! 🎉</p>
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm">
            <p className="flex items-center"><XCircle className="w-5 h-5 mr-2" />{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters and Search */}
      <motion.div className="flex flex-col lg:flex-row gap-4 sticky top-20 bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-sm z-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex flex-wrap gap-2">
          {filterOptions.map(option => (
            <motion.button key={option.value} onClick={() => setFilter(option.value)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${filter === option.value ? 'bg-primary-600 text-white shadow-lg' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:shadow-md'}`} whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}>
              <div className={`w-2 h-2 rounded-full ${option.color}`}></div>
              {option.label} <span className={`px-2 py-1 rounded-full text-xs ${filter === option.value ? 'bg-white/20' : 'bg-gray-200'}`}>{option.count}</span>
            </motion.button>
          ))}
        </div>
        <motion.div className="relative lg:ml-auto lg:w-80" whileHover={{ scale: 1.02 }}>
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search tasks by title or subject..." className="input-field pl-10 pr-4 w-full" />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-100">
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </motion.div>
      </motion.div>

      {/* Task List */}
      <div id="task-list-section" className="space-y-6">
        {loading ? (
          <div className="text-center py-12"><LoadingSpinner size="large" text="Loading your tasks..." /></div>
        ) : filteredTasks.length === 0 ? (
          <motion.div className="text-center py-16 bg-white rounded-2xl shadow-lg" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6"><BookOpen className="w-10 h-10 text-gray-400" /></div>
            <h3 className="text-xl font-medium text-gray-900 mb-3">{tasks.length === 0 ? 'No tasks yet' : 'No matching tasks found'}</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">{tasks.length === 0 ? 'Get started by creating your first task using natural language above!' : 'Try adjusting your filters or search term to find what you\'re looking for.'}</p>
            {tasks.length === 0 && <motion.button onClick={() => { document.getElementById('taskInput').focus(); setShowExamples(true); }} className="btn-primary px-6 py-3" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Create Your First Task</motion.button>}
          </motion.div>
        ) : (
          <motion.div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6" layout>
            <AnimatePresence>
              {filteredTasks.map((task, index) => (
                <motion.div key={task._id} layout initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: -20 }} transition={{ delay: index * 0.05 }} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
                  <TaskCard task={task} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default TaskManager;
