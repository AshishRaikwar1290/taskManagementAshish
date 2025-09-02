// Constants
const VALID_TASK_STATUSES = ['pending', 'in-progress', 'completed'];
const VALID_USER_ROLES = ['admin', 'user'];
const TOKEN_EXPIRY_HOURS = 24;
const ALLOWED_UPDATE_FIELDS = ['title', 'description', 'status', 'assignedTo'];

// Mock data
const mockUsers = [
  { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'admin' },
  { id: '2', name: 'John Doe', email: 'john@example.com', role: 'user' },
  { id: '3', name: 'Jane Smith', email: 'jane@example.com', role: 'user' }
];

let mockTasks = [
  { id: '1', title: 'Setup Project', description: 'Initialize the task management system', status: 'completed', assignedTo: '2', createdBy: '1', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '2', title: 'Design UI', description: 'Create responsive user interface', status: 'in-progress', assignedTo: '3', createdBy: '1', createdAt: '2024-01-02', updatedAt: '2024-01-02' }
];

// Utility functions
let idCounter = 1000;
const generateId = () => (++idCounter).toString();
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Validation functions
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validateTaskData = (data) => {
  if (!data.title?.trim()) throw new Error('Title is required');
  if (!data.description?.trim()) throw new Error('Description is required');
  if (data.status && !VALID_TASK_STATUSES.includes(data.status)) {
    throw new Error('Invalid status');
  }
};
const validateUserData = (data) => {
  if (!data.name?.trim()) throw new Error('Name is required');
  if (!validateEmail(data.email)) throw new Error('Invalid email format');
  if (data.role && !VALID_USER_ROLES.includes(data.role)) {
    throw new Error('Invalid role');
  }
};

// Secure password comparison (timing-safe)
const secureCompare = (a, b) => {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
};

// Token management with better error handling
const generateToken = (user) => {
  const payload = { 
    id: user.id, 
    email: user.email, 
    role: user.role, 
    exp: Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000 
  };
  return btoa(JSON.stringify(payload));
};

const validateToken = (token) => {
  if (!token) throw new Error('Token is required');
  
  try {
    const payload = JSON.parse(atob(token));
    if (!payload.id || !payload.exp) throw new Error('Invalid token format');
    if (payload.exp < Date.now()) throw new Error('Token expired');
    
    const user = mockUsers.find(u => u.id === payload.id);
    if (!user) throw new Error('User not found');
    
    return user;
  } catch (error) {
    if (error.message.includes('Token') || error.message.includes('User')) {
      throw error;
    }
    throw new Error('Invalid token');
  }
};

// Sanitize updates to prevent mass assignment
const sanitizeUpdates = (updates) => {
  const sanitized = {};
  ALLOWED_UPDATE_FIELDS.forEach(field => {
    if (updates[field] !== undefined) {
      sanitized[field] = updates[field];
    }
  });
  return sanitized;
};

export const api = {
  async login(email, password) {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    
    await delay(500);
    const user = mockUsers.find(u => u.email === email);
    
    // Use secure comparison for password (timing-safe)
    if (user && secureCompare(password, 'password')) {
      const token = generateToken(user);
      return { user, token, isAuthenticated: true };
    }
    throw new Error('Invalid credentials');
  },

  async getUsers(token) {
    if (!token) throw new Error('Authentication required');
    
    await delay(300);
    validateToken(token);
    return mockUsers;
  },

  async createUser(userData, token) {
    if (!token) throw new Error('Authentication required');
    if (!userData) throw new Error('User data is required');
    
    await delay(500);
    const user = validateToken(token);
    
    if (user.role !== 'admin') {
      throw new Error('Unauthorized: Admin access required');
    }
    
    validateUserData(userData);
    
    // Check for duplicate email
    if (mockUsers.some(u => u.email === userData.email)) {
      throw new Error('User with this email already exists');
    }
    
    const newUser = { 
      ...userData, 
      id: generateId(),
      role: userData.role || 'user'
    };
    mockUsers.push(newUser);
    return newUser;
  },

  async getTasks(token, page = 1, limit = 10) {
    if (!token) throw new Error('Authentication required');
    
    await delay(300);
    validateToken(token);
    
    // Validate pagination parameters
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    
    const start = (pageNum - 1) * limitNum;
    const tasks = mockTasks.slice(start, start + limitNum);
    return { tasks, total: mockTasks.length };
  },

  async createTask(taskData, token) {
    if (!token) throw new Error('Authentication required');
    if (!taskData) throw new Error('Task data is required');
    
    await delay(500);
    const user = validateToken(token);
    
    validateTaskData(taskData);
    
    // Validate assignedTo if provided
    if (taskData.assignedTo && !mockUsers.find(u => u.id === taskData.assignedTo)) {
      throw new Error('Assigned user not found');
    }
    
    const newTask = {
      id: generateId(),
      title: taskData.title.trim(),
      description: taskData.description.trim(),
      status: taskData.status || 'pending',
      assignedTo: taskData.assignedTo || null,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    mockTasks.push(newTask);
    return newTask;
  },

  async updateTask(id, updates, token) {
    if (!token) throw new Error('Authentication required');
    if (!id) throw new Error('Task ID is required');
    if (!updates) throw new Error('Update data is required');
    
    await delay(500);
    const user = validateToken(token);
    
    // Find task and get index in one operation (performance optimization)
    const taskIndex = mockTasks.findIndex(t => t.id === id);
    if (taskIndex === -1) throw new Error('Task not found');
    
    const task = mockTasks[taskIndex];
    
    // Authorization check
    if (user.role !== 'admin' && task.createdBy !== user.id) {
      throw new Error('Unauthorized: Can only edit your own tasks');
    }
    
    // Sanitize updates to prevent mass assignment
    const sanitizedUpdates = sanitizeUpdates(updates);
    
    // Validate updates
    if (sanitizedUpdates.title !== undefined) {
      if (!sanitizedUpdates.title?.trim()) throw new Error('Title cannot be empty');
      sanitizedUpdates.title = sanitizedUpdates.title.trim();
    }
    
    if (sanitizedUpdates.description !== undefined) {
      if (!sanitizedUpdates.description?.trim()) throw new Error('Description cannot be empty');
      sanitizedUpdates.description = sanitizedUpdates.description.trim();
    }
    
    if (sanitizedUpdates.status && !VALID_TASK_STATUSES.includes(sanitizedUpdates.status)) {
      throw new Error('Invalid status');
    }
    
    if (sanitizedUpdates.assignedTo && !mockUsers.find(u => u.id === sanitizedUpdates.assignedTo)) {
      throw new Error('Assigned user not found');
    }
    
    // Update task
    mockTasks[taskIndex] = { 
      ...task, 
      ...sanitizedUpdates, 
      updatedAt: new Date().toISOString() 
    };
    
    return mockTasks[taskIndex];
  },

  async deleteTask(id, token) {
    if (!token) throw new Error('Authentication required');
    if (!id) throw new Error('Task ID is required');
    
    await delay(500);
    const user = validateToken(token);
    
    const task = mockTasks.find(t => t.id === id);
    if (!task) throw new Error('Task not found');
    
    // Authorization check
    if (user.role !== 'admin' && task.createdBy !== user.id) {
      throw new Error('Unauthorized: Can only delete your own tasks');
    }
    
    mockTasks = mockTasks.filter(t => t.id !== id);
    return { success: true };
  }
};