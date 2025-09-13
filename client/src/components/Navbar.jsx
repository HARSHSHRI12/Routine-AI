import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import { Calendar, CheckSquare, LogOut, Clock, Menu, X, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { currentPage, setCurrentPage } = useTasks();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(null);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Clock },
    { id: "tasks", label: "Tasks", icon: CheckSquare },
    { id: "profile", label: "Profile", icon: User },
  ];

  const handleLogout = () => {
    logout();
  };

  // Animation variants
  const logoVariants = {
    hidden: { x: -40, opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1, 
      transition: { 
        type: "spring", 
        stiffness: 100, 
        damping: 20,
        duration: 0.5
      } 
    },
  };

  const navItemVariants = {
    hidden: { y: -20, opacity: 0 },
    visible: (i) => ({
      y: 0,
      opacity: 1,
      transition: { 
        delay: i * 0.1, 
        type: "spring", 
        stiffness: 100, 
        damping: 20,
        duration: 0.5
      },
    }),
    hover: {
      scale: 1.07,
      y: -3,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    },
    tap: { scale: 0.98 }
  };

  const mobileMenuVariants = {
    open: { 
      x: 0, 
      opacity: 1, 
      transition: { 
        type: "spring", 
        stiffness: 100, 
        damping: 20,
        staggerChildren: 0.07,
        delayChildren: 0.2
      } 
    },
    closed: { 
      x: "100%", 
      opacity: 0, 
      transition: { 
        type: "spring", 
        stiffness: 100, 
        damping: 20,
        staggerChildren: 0.05,
        staggerDirection: -1
      } 
    },
  };

  const mobileNavItemVariants = {
    open: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 100, 
        damping: 20 
      } 
    },
    closed: { 
      opacity: 0, 
      y: 20, 
      transition: { 
        duration: 0.2 
      } 
    },
  };

  const userAvatarVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15,
        delay: 0.5
      }
    },
    hover: {
      scale: 1.1,
      rotate: [0, -5, 5, -5, 0],
      transition: {
        duration: 0.5
      }
    },
    tap: { scale: 0.9 }
  };

  const pulseGlow = {
    hidden: { 
      boxShadow: "0 0 0 0 rgba(99, 102, 241, 0.7)",
      scale: 1
    },
    visible: {
      boxShadow: [
        "0 0 0 0 rgba(99, 102, 241, 0.7)",
        "0 0 0 10px rgba(99, 102, 241, 0)",
        "0 0 0 0 rgba(99, 102, 241, 0)"
      ],
      scale: [1, 1.02, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        repeatDelay: 3
      }
    }
  };

  return (
    <nav className="bg-white/90 backdrop-blur-xl shadow-2xl border-b border-gray-200/50 fixed w-full top-0 left-0 z-50 transition-all duration-500 hover:shadow-2xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo with enhanced animation */}
          <motion.div
            variants={logoVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ 
              scale: 1.05,
              transition: { type: "spring", stiffness: 400, damping: 10 }
            }}
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => setCurrentPage("dashboard")}
          >
            <motion.div
              variants={pulseGlow}
              initial="hidden"
              animate="visible"
              className="bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 text-white p-2.5 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-500 relative overflow-hidden"
            >
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform"
                animate={{
                  x: ["-100%", "200%", "200%"],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  repeatDelay: 2
                }}
              />
              <Calendar className="w-6 h-6 relative z-10" />
            </motion.div>
            <motion.h1 
              className="text-xl md:text-2xl font-extrabold bg-gradient-to-r from-gray-900 to-primary-600 bg-clip-text text-transparent tracking-tight"
              whileHover={{ 
                backgroundPosition: "100% 50%",
                transition: { duration: 0.5 }
              }}
              style={{ 
                backgroundSize: "200% 100%",
                backgroundPosition: "0% 50%"
              }}
            >
              Routine AI
            </motion.h1>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-3">
            {navItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  variants={navItemVariants}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  whileHover="hover"
                  whileTap="tap"
                  onHoverStart={() => setIsHovering(item.id)}
                  onHoverEnd={() => setIsHovering(null)}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all duration-300 ease-in-out text-base font-medium relative overflow-hidden ${
                    currentPage === item.id
                      ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg"
                      : "text-gray-700 hover:text-gray-900 bg-gray-50/80"
                  }`}
                >
                  {isHovering === item.id && (
                    <motion.span 
                      className="absolute inset-0 bg-gradient-to-r from-primary-100/30 to-primary-200/30"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    />
                  )}
                  <Icon className="w-5 h-5 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                  
                  {currentPage === item.id && (
                    <motion.div 
                      className="absolute bottom-0 left-0 right-0 h-1 bg-white"
                      layoutId="activeTab"
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* User Menu & Mobile Toggle */}
          <div className="flex items-center space-x-4">
            {/* User Info */}
            <div className="hidden sm:flex items-center space-x-3">
              <motion.div 
                className="text-right"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate max-w-[150px]">{user?.email}</p>
              </motion.div>
              <motion.div
                variants={userAvatarVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                whileTap="tap"
                className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full flex items-center justify-center cursor-pointer shadow-md relative overflow-hidden"
              >
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 transform"
                  animate={{
                    x: ["-100%", "200%", "200%"],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    repeatDelay: 3
                  }}
                />
                <span className="text-white font-bold text-lg relative z-10">
                  {user?.name?.charAt(0).toUpperCase() || '?'}
                </span>
              </motion.div>
            </div>

            {/* Logout Button */}
            <motion.button
              onClick={handleLogout}
              whileHover={{ 
                scale: 1.1, 
                backgroundColor: "#fee2e2", 
                color: "#dc2626",
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-red-600 rounded-lg transition-all duration-300 ease-in-out group relative overflow-hidden"
              title="Logout"
            >
              <motion.span
                animate={{ rotate: [0, 15, -5, 0] }}
                transition={{ duration: 0.5 }}
                className="group-hover:animate-shake"
              >
                <LogOut className="w-5 h-5" />
              </motion.span>
              <span className="hidden sm:inline font-medium">Logout</span>
            </motion.button>

            {/* Mobile Menu Button */}
            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: "#f0f9ff" }}
              whileTap={{ scale: 0.9 }}
              className="md:hidden p-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle mobile menu"
            >
              <AnimatePresence mode="wait">
                {mobileOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="w-6 h-6 text-gray-700" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="w-6 h-6 text-gray-700" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              variants={mobileMenuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="fixed top-0 right-0 bottom-0 w-72 bg-white shadow-2xl border-l border-gray-200/50 z-50 md:hidden"
            >
              <div className="flex flex-col p-6 space-y-4 mt-16">
                {navItems.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => {
                        setCurrentPage(item.id);
                        setMobileOpen(false);
                      }}
                      variants={mobileNavItemVariants}
                      custom={i}
                      whileHover={{ 
                        scale: 1.03, 
                        backgroundColor: "#f0f9ff",
                        transition: { duration: 0.2 }
                      }}
                      whileTap={{ scale: 0.98 }}
                      className={`flex items-center justify-start space-x-4 px-4 py-4 rounded-xl transition-all duration-200 ease-in-out text-base font-medium ${
                        currentPage === item.id
                          ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md"
                          : "text-gray-700 hover:text-gray-900 bg-gray-50/50"
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <span>{item.label}</span>
                    </motion.button>
                  );
                })}
                
                {/* Mobile User Info */}
                <motion.div 
                  className="flex items-center space-x-3 pt-6 mt-6 border-t border-gray-200"
                  variants={mobileNavItemVariants}
                  custom={navItems.length}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full flex items-center justify-center shadow-md">
                    <span className="text-white font-bold text-lg">
                      {user?.name?.charAt(0).toUpperCase() || '?'}
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                </motion.div>
                
                {/* Mobile Logout Button */}
                <motion.button
                  onClick={handleLogout}
                  variants={mobileNavItemVariants}
                  custom={navItems.length + 1}
                  whileHover={{ 
                    scale: 1.03, 
                    backgroundColor: "#fff1f2", 
                    color: "#ef4444",
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-4 flex items-center space-x-4 px-4 py-4 rounded-xl text-red-600 font-medium transition-all duration-200 ease-in-out hover:bg-red-50"
                >
                  <LogOut className="w-6 h-6" />
                  <span>Logout</span>
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;