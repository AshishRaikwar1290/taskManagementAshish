import React, { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './components/Login';
import Navigation from './components/Navigation';
import TaskList from './components/TaskList';
import UserList from './components/UserList';

const AppContent = () => {
  const { auth } = useAuth();
  const [currentView, setCurrentView] = useState('tasks');

  if (!auth.isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="app">
      <Navigation currentView={currentView} setCurrentView={setCurrentView} />
      <main className="main">
        {currentView === 'tasks' && <TaskList />}
        {currentView === 'users' && <UserList />}
      </main>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};



export default App;