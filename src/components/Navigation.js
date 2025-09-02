import React from 'react';
import { useAuth } from '../AuthContext';

const Navigation = ({ currentView, setCurrentView }) => {
  const { auth, logout } = useAuth();

  return (
    <nav className="nav">
      <h3 className="title">Task Manager</h3>
      
      <div className="navButtons">
        <button 
          onClick={() => setCurrentView('tasks')}
          className={`navButton ${currentView === 'tasks' ? 'active' : ''}`}
        >
          Tasks
        </button>
        <button 
          onClick={() => setCurrentView('users')}
          className={`navButton ${currentView === 'users' ? 'active' : ''}`}
        >
          Users
        </button>
      </div>

      <div className="userInfo">
        <span>
          {auth.user.name} ({auth.user.role})
        </span>
        <button onClick={logout} className="logoutButton">
          Logout
        </button>
      </div>
    </nav>
  );
};



export default Navigation;