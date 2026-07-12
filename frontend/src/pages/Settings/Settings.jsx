import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Card, CardContent, TextField, Button, Grid, Divider, Alert, Chip, ToggleButtonGroup, ToggleButton, Avatar, IconButton, Badge, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Select, MenuItem } from '@mui/material';
import { Settings as SettingsIcon, Save, Lock, Shield, Group, Cable, Person, DarkMode, LightMode, SettingsBrightness, PhotoCamera, Delete, Edit } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import api from '../../services/api';
import { useThemeContext } from '../../context/ThemeContext';
import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

function UserManagement() {
  const { enqueueSnackbar } = useSnackbar();
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/api/users');
      setUsers(res.data.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = async (id, newRole) => {
    try {
      await api.put(`/api/users/${id}`, { role: newRole });
      enqueueSnackbar('User role updated', { variant: 'success' });
      fetchUsers();
    } catch (e) {
      enqueueSnackbar('Failed to update role', { variant: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/api/users/${id}`);
      enqueueSnackbar('User deleted', { variant: 'success' });
      fetchUsers();
    } catch (e) {
      enqueueSnackbar('Failed to delete user', { variant: 'error' });
    }
  };

  return (
    <SectionCard title="User Management" subtitle="Super Admin only: Manage roles and access for all employees">
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map(u => (
              <TableRow key={u._id}>
                <TableCell>{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Select value={u.role || 'employee'} size="small" onChange={(e) => handleRoleChange(u._id, e.target.value)} sx={{ minWidth: 120 }}>
                    {['admin', 'hr', 'sales', 'manager', 'accountant', 'employee'].map(r => (
                      <MenuItem key={r} value={r}>{r.toUpperCase()}</MenuItem>
                    ))}
                  </Select>
                </TableCell>
                <TableCell align="right">
                  <IconButton color="error" onClick={() => handleDelete(u._id)}><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </SectionCard>
  );
}

export default function Settings() {
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useSelector(s => s.auth);
  const { mode, toggleMode } = useThemeContext();
  const [passForm, setPassForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [profileForm, setProfileForm] = useState({ name: '', email: '', bio: '', phone: '', department: '', avatarUrl: '' });

  useEffect(() => {
    api.get('/api/auth/me').then(res => {
      const data = res.data.data;
      if (data) setProfileForm({ name: data.name || '', email: data.email || '', bio: data.bio || '', phone: data.phone || '', department: data.department || '', avatarUrl: data.avatarUrl || '' });
    }).catch(console.error);
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put('/api/auth/profile', profileForm);
      enqueueSnackbar('Profile updated successfully!', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to update profile', { variant: 'error' });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      enqueueSnackbar('New passwords do not match', { variant: 'error' });
      return;
    }
    try {
      await api.put('/api/auth/change-password', {
        oldPassword: passForm.oldPassword,
        newPassword: passForm.newPassword,
      });
      enqueueSnackbar('Password updated successfully!', { variant: 'success' });
      setPassForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to update password', { variant: 'error' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>Settings</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>System settings, security, and company controls.</Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>System Overview</SectionLabel>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Account Security"
              value="Secure"
              icon={<Shield fontSize="small" />}
              color={PALETTE.emerald}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Team Roles"
              value="4"
              icon={<Group fontSize="small" />}
              color={PALETTE.indigo}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Integrations"
              value="Active"
              icon={<Cable fontSize="small" />}
              color={PALETTE.cyan}
            />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Your Profile Details</SectionLabel>
        <SectionCard title="Personal Information" subtitle="Update your profile picture, bio, contact info, and role details">
          <Box component="form" onSubmit={handleProfileUpdate}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4, mt: 2 }}>
              <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                badgeContent={
                  <IconButton color="primary" sx={{ bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.paper' } }} component="label">
                    <input hidden accept="image/*" type="file" onChange={(e) => {
                      // Simulated upload - just grabs local URL for demo purposes
                      if(e.target.files[0]) {
                        const url = URL.createObjectURL(e.target.files[0]);
                        setProfileForm(f => ({ ...f, avatarUrl: url }));
                      }
                    }} />
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                }
              >
                <Avatar src={profileForm.avatarUrl} sx={{ width: 100, height: 100, fontSize: 40, bgcolor: PALETTE.indigo }}>
                  {profileForm.name ? profileForm.name.charAt(0).toUpperCase() : (user?.email?.charAt(0)?.toUpperCase() || 'U')}
                </Avatar>
              </Badge>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Allowed formats: JPG, PNG, GIF</Typography>
            </Box>
            
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Full Name" value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Email Address" type="email" value={profileForm.email} onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Phone Number" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Department" value={profileForm.department} onChange={e => setProfileForm(f => ({ ...f, department: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Short Bio" multiline rows={3} placeholder="Write a short bio about yourself..." value={profileForm.bio} onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Button type="submit" variant="contained" startIcon={<Person />} sx={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    Save Profile
                  </Button>
                  <Typography variant="body2" color="text.secondary">Current Role: <Chip label={user?.role ? user.role.toUpperCase() : 'N/A'} size="small" color="primary" sx={{ ml: 1, fontSize: 10, fontWeight: 700 }} /></Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </SectionCard>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Configuration</SectionLabel>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <SectionCard title="Security Options" subtitle="Manage your password and authentication">
              <Box component="form" onSubmit={handlePasswordChange} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField fullWidth label="Current Password" type="password" required value={passForm.oldPassword}
                  onChange={e => setPassForm(f => ({ ...f, oldPassword: e.target.value }))} />
                <TextField fullWidth label="New Password" type="password" required value={passForm.newPassword}
                  onChange={e => setPassForm(f => ({ ...f, newPassword: e.target.value }))} />
                <TextField fullWidth label="Confirm New Password" type="password" required value={passForm.confirmPassword}
                  onChange={e => setPassForm(f => ({ ...f, confirmPassword: e.target.value }))} />
                <Button type="submit" variant="contained" startIcon={<Save />}
                  sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', mt: 1 }}>
                  Change Password
                </Button>
              </Box>
            </SectionCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <SectionCard title="Company Info" subtitle="Your business details and registration numbers">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField fullWidth label="Company Name" defaultValue={import.meta.env.VITE_COMPANY_NAME || 'Your Company Pvt. Ltd.'} disabled />
                <TextField fullWidth label="Company Address" defaultValue={import.meta.env.VITE_COMPANY_ADDRESS || '123 Business Park, Mumbai'} disabled />
                <TextField fullWidth label="GSTIN" defaultValue={import.meta.env.VITE_COMPANY_GSTIN || '27AABCU9603R1ZX'} disabled />
                <TextField fullWidth label="PAN" defaultValue={import.meta.env.VITE_COMPANY_PAN || 'AABCU9603R'} disabled />
                <Alert severity="info">Company parameters are managed via service environment variables.</Alert>
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Preferences</SectionLabel>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <SectionCard title="Display Mode" subtitle="Customize the CRM's visual appearance">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography variant="body2" color="text.secondary">Select your preferred theme mode:</Typography>
                <ToggleButtonGroup 
                  value={mode} exclusive onChange={(e, val) => val && toggleMode(val)} 
                  fullWidth sx={{ mt: 1 }}>
                  <ToggleButton value="light"><LightMode sx={{ mr: 1, fontSize: 20 }} /> Light</ToggleButton>
                  <ToggleButton value="dark"><DarkMode sx={{ mr: 1, fontSize: 20 }} /> Dark</ToggleButton>
                  <ToggleButton value="system"><SettingsBrightness sx={{ mr: 1, fontSize: 20 }} /> System</ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </SectionCard>
          </Grid>
          
          {user?.role === 'admin' && (
            <Grid item xs={12} md={6}>
               <UserManagement />
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
}
