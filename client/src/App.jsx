import React from 'react';
import { useAuth } from './context/AuthContext';
import { useTasks } from './context/TaskContext';
import Navbar from './components/Navbar';
import AuthForm from './components/AuthForm';
import Dashboard from './pages/Dashboard';
import TaskManager from './pages/TaskManager';
import Profile from './pages/Profile';
import LoadingSpinner from './components/LoadingSpinner';
import Footer from './components/Footer';

function App() {
  const { user, loading } = useAuth();
  const { currentPage } = useTasks();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <AuthForm />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'tasks':
        return <TaskManager />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        {renderCurrentPage()}
      </main>
      <Footer/>
    </div>
  );
}

export default App;