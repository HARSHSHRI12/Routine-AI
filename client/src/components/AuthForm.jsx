import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingSpinner from './LoadingSpinner';

const AuthForm = () => {
  const { login, signup, loading, error, clearError } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isHovered, setIsHovered] = useState(false);

  // Calculate password strength
  useEffect(() => {
    if (formData.password) {
      let strength = 0;
      if (formData.password.length >= 6) strength += 25;
      if (/[A-Z]/.test(formData.password)) strength += 25;
      if (/[0-9]/.test(formData.password)) strength += 25;
      if (/[^A-Za-z0-9]/.test(formData.password)) strength += 25;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [formData.password]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear field-specific errors
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    clearError();
  };

  const validateForm = () => {
    const errors = {};
    
    if (!isLogin && !formData.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (!isLogin && formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    if (isLogin) {
      await login(formData.email, formData.password);
    } else {
      await signup(formData.name, formData.email, formData.password);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({ name: '', email: '', password: '' });
    setFieldErrors({});
    clearError();
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    }
  };

  const formSwitchVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15
      }
    }
  };

  const errorVariants = {
    hidden: { height: 0, opacity: 0 },
    visible: {
      height: "auto",
      opacity: 1,
      transition: {
        duration: 0.3
      }
    },
    exit: {
      height: 0,
      opacity: 0,
      transition: {
        duration: 0.2
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-purple-50 to-blue-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated background elements */}
      <motion.div 
        className="absolute top-10 left-10 w-20 h-20 rounded-full bg-primary-200/30"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          repeatType: "reverse"
        }}
      />
      <motion.div 
        className="absolute bottom-10 right-10 w-16 h-16 rounded-full bg-purple-200/30"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          repeatType: "reverse",
          delay: 1
        }}
      />
      
      <motion.div 
        className="max-w-md w-full space-y-8 z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div 
          className="text-center"
          variants={itemVariants}
        >
          <motion.div 
            className="mx-auto h-20 w-20 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center mb-4 shadow-lg"
            whileHover={{ 
              scale: 1.05,
              rotate: [0, -5, 5, 0],
              transition: { duration: 0.5 }
            }}
            animate={{
              y: [0, -5, 0],
              transition: {
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse"
              }
            }}
          >
            <Calendar className="h-10 w-10 text-white" />
          </motion.div>
          <motion.h2 
            className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-primary-600 bg-clip-text text-transparent"
            variants={itemVariants}
          >
            {isLogin ? 'Welcome Back!' : 'Create Account'}
          </motion.h2>
          <motion.p 
            className="mt-2 text-gray-600"
            variants={itemVariants}
          >
            {isLogin 
              ? 'Sign in to manage your tasks and schedule' 
              : 'Join us to organize your study time effectively'
            }
          </motion.p>
        </motion.div>

        {/* Form */}
        <motion.div 
          className="bg-white/90 backdrop-blur-md py-8 px-6 shadow-2xl rounded-2xl border border-white/20"
          variants={itemVariants}
          whileHover={{ 
            boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
            transition: { duration: 0.3 }
          }}
        >
          <form className="space-y-6" onSubmit={handleSubmit}>
            {!isLogin && (
              <motion.div
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required={!isLogin}
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`input-field pl-10 ${fieldErrors.name ? 'border-error-500 focus:ring-error-500' : ''}`}
                    placeholder="Enter your full name"
                  />
                </div>
                <AnimatePresence>
                  {fieldErrors.name && (
                    <motion.p 
                      className="mt-1 text-sm text-error-600 flex items-center"
                      variants={errorVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      {fieldErrors.name}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            <motion.div variants={itemVariants}>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`input-field pl-10 ${fieldErrors.email ? 'border-error-500 focus:ring-error-500' : ''}`}
                  placeholder="Enter your email"
                />
              </div>
              <AnimatePresence>
                {fieldErrors.email && (
                  <motion.p 
                    className="mt-1 text-sm text-error-600 flex items-center"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    {fieldErrors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div variants={itemVariants}>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`input-field pl-10 pr-10 ${fieldErrors.password ? 'border-error-500 focus:ring-error-500' : ''}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                  )}
                </button>
              </div>
              
              {/* Password strength meter */}
              {!isLogin && formData.password && (
                <motion.div 
                  className="mt-2"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                    <motion.div 
                      className="h-2 rounded-full transition-all duration-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${passwordStrength}%` }}
                      style={{
                        backgroundColor: passwordStrength < 50 ? '#ef4444' : 
                                        passwordStrength < 75 ? '#f59e0b' : '#10b981'
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    {passwordStrength < 50 ? 'Weak' : 
                     passwordStrength < 75 ? 'Medium' : 'Strong'} password
                  </p>
                </motion.div>
              )}
              
              <AnimatePresence>
                {fieldErrors.password && (
                  <motion.p 
                    className="mt-1 text-sm text-error-600 flex items-center"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    {fieldErrors.password}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  className="bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-lg flex items-center"
                  variants={errorVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <XCircle className="h-5 w-5 mr-2 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              onHoverStart={() => setIsHovered(true)}
              onHoverEnd={() => setIsHovered(false)}
            >
              <motion.span 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 transform"
                animate={{
                  x: isHovered ? ["-100%", "200%"] : ["-100%", "200%"],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                }}
              />
              <span className="relative z-10 flex items-center justify-center">
                {isLogin ? 'Sign In' : 'Create Account'}
                <motion.span
                  animate={{ x: isHovered ? 5 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ArrowRight className="h-5 w-5 ml-2" />
                </motion.span>
              </span>
            </motion.button>
          </form>

          <motion.div 
            className="mt-6"
            variants={itemVariants}
          >
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}
                </span>
              </div>
            </div>

            <motion.div 
              className="mt-6"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <button
                onClick={toggleMode}
                className="w-full text-center text-primary-600 hover:text-primary-500 font-medium transition-colors duration-200 flex items-center justify-center"
              >
                {isLogin ? 'Create new account' : 'Sign in instead'}
                <motion.span
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <ArrowRight className="h-4 w-4 ml-1 transform rotate-90" />
                </motion.span>
              </button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Features */}
        <motion.div 
          className="text-center text-sm text-gray-600 bg-white/80 backdrop-blur-sm py-4 px-6 rounded-2xl shadow-md"
          variants={itemVariants}
        >
          <motion.p 
            className="mb-2 flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
          >
            <span className="mr-2">🚀</span> Natural language task creation
          </motion.p>
          <motion.p 
            className="mb-2 flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
          >
            <span className="mr-2">📧</span> Automated email reminders
          </motion.p>
          <motion.p 
            className="flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
          >
            <span className="mr-2">📊</span> Track your productivity
          </motion.p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AuthForm;