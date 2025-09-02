import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { auth } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'user'
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const userList = await api.getUsers();
      setUsers(userList);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createUser(formData);
      setFormData({ name: '', email: '', role: 'user' });
      setShowForm(false);
      loadUsers();
    } catch (error) {
      console.error('Failed to create user:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="userContainer">
      <div className="header">
        <h2>Users</h2>
        {auth.user.role === 'admin' && (
          <button onClick={() => setShowForm(true)} className="addButton">
            Add User
          </button>
        )}
      </div>

      {showForm && (
        <div className="modal">
          <div className="modalContent">
            <form onSubmit={handleSubmit}>
              <h3 className="formTitle">Create User</h3>
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="input"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="input"
                required
              />
              <select
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="select"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <div className="formActions">
                <button type="button" onClick={() => {
                  setShowForm(false);
                  setFormData({ name: '', email: '', role: 'user' });
                }} className="cancelButton">
                  Cancel
                </button>
                <button type="submit" className="submitButton">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="userList">
        {users.map(user => (
          <div key={user.id} className="userCard">
            <div className="userInfo">
              <h4>{user.name}</h4>
              <p>{user.email}</p>
            </div>
            <span className={`roleBadge ${user.role === 'admin' ? 'roleAdmin' : 'roleUser'}`}>
              {user.role}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};



export default UserList;