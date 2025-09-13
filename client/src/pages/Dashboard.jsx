import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/TaskContext";
import {
  Calendar,
  CheckSquare,
  Clock,
  TrendingUp,
  Plus,
  Star,
  Target,
  Trophy,
  Zap,
  BarChart3,
  ArrowUpRight,
  ChevronRight,
  XCircle
} from "lucide-react";
import TaskCard from "../components/TaskCard";
import LoadingSpinner from "../components/LoadingSpinner";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from "recharts";

const Dashboard = () => {
  const { user } = useAuth();
  const { tasks, loading, error, setCurrentPage } = useTasks();

  // --- Hooks always at top level
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [activeStat, setActiveStat] = useState(0);

  // --- Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Mock API response
        const mockData = {
          stats: {
            productivityRate: 18,
            weeklyTasks: 12,
            weeklyCompletion: [65, 78, 90, 45, 85, 92, 70],
            taskDistribution: [
              { name: "Completed", value: 45 },
              { name: "Pending", value: 25 },
              { name: "Overdue", value: 10 }
            ]
          }
        };

        setTimeout(() => {
          setDashboardData(mockData);
          setDashboardLoading(false);
        }, 1500);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setDashboardLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // --- Auto-rotate stats
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStat((prev) => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // --- Derived data
  const todaysTasks = tasks
    .filter((task) => new Date(task.startTime).toDateString() === new Date().toDateString())
    .slice(0, 5);

  const upcomingTasks = tasks
    .filter((task) => new Date(task.startTime) > new Date() && task.status !== "completed")
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
    .slice(0, 5);

  // --- Early return after hooks
  if (loading || dashboardLoading) {
    return <LoadingSpinner text="Loading your productivity hub..." />;
  }

  const productivityChart = [
    {
      name: "Productivity",
      value: dashboardData?.stats?.productivityRate || 0,
      fill: "#7C3AED"
    }
  ];

  const weeklyData = [
    { day: "Mon", productivity: 65 },
    { day: "Tue", productivity: 78 },
    { day: "Wed", productivity: 90 },
    { day: "Thu", productivity: 45 },
    { day: "Fri", productivity: 85 },
    { day: "Sat", productivity: 92 },
    { day: "Sun", productivity: 70 }
  ];

  const COLORS = ["#10B981", "#3B82F6", "#EF4444"];

  const stats = [
    {
      label: "Total Tasks",
      value: user?.stats?.totalTasks || 0,
      icon: <CheckSquare className="w-5 h-5" />,
      color: "text-blue-600",
      bg: "from-blue-50 to-blue-100",
      trend: "+12%"
    },
    {
      label: "Completed",
      value: user?.stats?.completedTasks || 0,
      icon: <Target className="w-5 h-5" />,
      color: "text-green-600",
      bg: "from-green-50 to-green-100",
      trend: "+8%"
    },
    {
      label: "Productivity",
      value: `${dashboardData?.stats?.productivityRate || 0}%`,
      icon: <TrendingUp className="w-5 h-5" />,
      color: "text-purple-600",
      bg: "from-purple-50 to-purple-100",
      trend: "+5%"
    }
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Hero Section */}
      <motion.div
        className="bg-gradient-to-r from-primary-600 via-purple-600 to-indigo-700 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, type: "spring" }}
      >
       <div className="flex-1 mb-6 lg:mb-0">
            <motion.h1
              className="text-4xl md:text-5xl font-bold mb-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              Welcome back, {user?.name}! 👋
            </motion.h1>
            <motion.p
              className="text-primary-100 text-lg md:text-xl max-w-2xl"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
             Let AI organise your life, one habit at a time! 🚀
            </motion.p>
            
            <motion.div 
              className="flex items-center mt-6 space-x-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCurrentPage("tasks")}
                className="bg-white text-primary-600 px-6 py-3 rounded-xl font-semibold hover:bg-primary-50 transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                Create Task
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCurrentPage("tasks")}
                className="border-2 border-white/30 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/10 transition-all duration-200 flex items-center gap-2"
              >
                View All Tasks
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          </div>
      </motion.div>

      {/* Animated Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 + 0.6 }}
            whileHover={{ y: -8, scale: 1.02 }}
            className={`p-6 rounded-2xl bg-gradient-to-br shadow-lg cursor-pointer transition-all duration-300 relative overflow-hidden group ${
              idx === activeStat ? "ring-2 ring-primary-500 ring-opacity-50" : ""
            }`}
            style={{ backgroundImage: `linear-gradient(${stat.bg})` }}
            onMouseEnter={() => setActiveStat(idx)}
          >
            <motion.div
              className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              initial={false}
            />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-2">{stat.label}</p>
                <motion.p
                  key={activeStat}
                  className="text-3xl font-bold text-gray-900 mt-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {stat.value}
                </motion.p>
                <motion.p
                  className="text-sm font-medium mt-1 flex items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <ArrowUpRight className="w-4 h-4 mr-1 text-green-500" />
                  <span className="text-green-600">{stat.trend}</span>
                  <span className="text-gray-500 ml-2">from last week</span>
                </motion.p>
              </div>
              <motion.div
                className="p-3 rounded-xl bg-white shadow-sm group-hover:shadow-md transition-shadow"
                whileHover={{ rotate: 10, scale: 1.1 }}
              >
                <div className={stat.color}>{stat.icon}</div>
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Productivity Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
          whileHover={{ y: -5 }}
          className="p-6 rounded-2xl bg-white shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
              Weekly Productivity
            </h3>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                  }}
                />
                <Bar 
                  dataKey="productivity" 
                  fill="#7C3AED" 
                  radius={[4, 4, 0, 0]}
                  animationDuration={2000}
                >
                  {weeklyData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.productivity > 80 ? '#10B981' : entry.productivity > 60 ? '#7C3AED' : '#EF4444'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Task Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.9 }}
          whileHover={{ y: -5 }}
          className="p-6 rounded-2xl bg-white shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center">
              <Target className="w-5 h-5 mr-2 text-blue-600" />
              Task Distribution
            </h3>
            <PieChart className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dashboardData?.stats?.taskDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label
                  animationDuration={1500}
                >
                  {dashboardData?.stats?.taskDistribution?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Tasks Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
        >
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-blue-600" />
                Today's Tasks
              </h2>
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-bold">{todaysTasks.length}</span>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            {todaysTasks.length === 0 ? (
              <motion.div 
                className="text-center py-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No tasks scheduled today</p>
                <p className="text-gray-400 text-sm mb-4">Time to relax or plan ahead! 🎉</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setCurrentPage("tasks")}
                  className="btn-primary"
                >
                  Create Your First Task
                </motion.button>
              </motion.div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                <AnimatePresence>
                  {todaysTasks.map((task, index) => (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      exit={{ opacity: 0, x: 20 }}
                    >
                      <TaskCard task={task} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>

        {/* Upcoming Tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
        >
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-purple-600" />
                Upcoming Tasks
              </h2>
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 font-bold">{upcomingTasks.length}</span>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            {upcomingTasks.length === 0 ? (
              <motion.div 
                className="text-center py-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No upcoming tasks</p>
                <p className="text-gray-400 text-sm">Everything is under control! ✅</p>
              </motion.div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                <AnimatePresence>
                  {upcomingTasks.map((task, index) => (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <TaskCard task={task} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Error Handling */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm"
          >
            <p className="flex items-center">
              <XCircle className="w-5 h-5 mr-2" />
              {error}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;