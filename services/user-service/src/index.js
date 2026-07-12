require('dotenv').config();
const express = require('express');
const helmet = require('cors');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'user-service' });
});

// Point to auth db to manage all CRM users
const AUTH_DB_URI = process.env.MONGODB_URI.replace('crm_user_db', 'crm_auth_db');

app.get('/api/users', async (req, res) => {
  try {
    const users = await mongoose.connection.db.collection('users')
      .find({}, { projection: { password: 0 } }).toArray();
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { role, name, email, isActive } = req.body;
    await mongoose.connection.db.collection('users').updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: { role, name, email, isActive } }
    );
    res.json({ success: true, message: 'User updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await mongoose.connection.db.collection('users').deleteOne({ _id: new mongoose.Types.ObjectId(id) });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
});

mongoose.connect(AUTH_DB_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`User Service running on port ${PORT}`));
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
