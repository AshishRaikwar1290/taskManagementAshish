import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const { auth } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    assignedTo: ''
  });

  useEffect(() => {
    loadTasks();
    loadUsers();
  }, [page]);

  const loadTasks = async () => {
    try {
      const result = await api.getTasks(page, 5);
      setTasks(result.tasks);
      setTotal(result.total);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const userList = await api.getUsers();
      setUsers(userList);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await api.updateTask(editingTask.id, formData);
      } else {
        await api.createTask({ ...formData, createdBy: auth.user.id });
      }
      setFormData({ title: '', description: '', status: 'pending', assignedTo: '' });
      setShowForm(false);
      setEditingTask(null);
      loadTasks();
    } catch (error) {
      console.error('Failed to save task:', error);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      status: task.status,
      assignedTo: task.assignedTo || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.deleteTask(id);
        loadTasks();
      } catch (error) {
        console.error('Failed to delete task:', error);
      }
    }
  };

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown';
  };

  const canEdit = (task) => {
    return auth.user.role === 'admin' || task.createdBy === auth.user.id;
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="taskContainer">
      <div className="header">
        <h2>Tasks</h2>
        <button onClick={() => setShowForm(true)} className="addButton">
          Add Task
        </button>
      </div>

      {showForm && (
        <div className="modal">
          <div className="modalContent">
            <form onSubmit={handleSubmit}>
              <h3 className="formTitle">{editingTask ? 'Edit Task' : 'Create Task'}</h3>
              <input
                type="text"
                placeholder="Title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="input"
                required
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="textarea"
                required
              />
              <select
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="select"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={formData.assignedTo}
                onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
                className="select"
              >
                <option value="">Unassigned</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
              <div className="formActions">
                <button type="button" onClick={() => {
                  setShowForm(false);
                  setEditingTask(null);
                  setFormData({ title: '', description: '', status: 'pending', assignedTo: '' });
                }} className="cancelButton">
                  Cancel
                </button>
                <button type="submit" className="submitButton">
                  {editingTask ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="taskList">
        {tasks.map(task => (
          <div key={task.id} className="taskCard">
            <div className="taskHeader">
              <h4 className="taskTitle">{task.title}</h4>
              <span className={`statusBadge ${task.status === 'completed' ? 'statusCompleted' : task.status === 'in-progress' ? 'statusInProgress' : 'statusPending'}`}>
                {task.status}
              </span>
            </div>
            <p className="taskDescription">{task.description}</p>
            <div className="taskMeta">
              <span>Assigned to: {task.assignedTo ? getUserName(task.assignedTo) : 'Unassigned'}</span>
              <span>Created by: {getUserName(task.createdBy)}</span>
            </div>
            {canEdit(task) && (
              <div className="taskActions">
                <button onClick={() => handleEdit(task)} className="editButton">
                  Edit
                </button>
                <button onClick={() => handleDelete(task.id)} className="deleteButton">
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="pagination">
        <button 
          onClick={() => setPage(p => Math.max(1, p - 1))} 
          disabled={page === 1}
          className="paginationButton"
        >
          Previous
        </button>
        <span className="pageInfo">Page {page} of {Math.ceil(total / 5)}</span>
        <button 
          onClick={() => setPage(p => p + 1)} 
          disabled={page >= Math.ceil(total / 5)}
          className="paginationButton"
        >
          Next
        </button>
      </div>
    </div>
  );
};



export default TaskList;