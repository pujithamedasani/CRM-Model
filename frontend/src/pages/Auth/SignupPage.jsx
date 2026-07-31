import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, CircularProgress, Divider, MenuItem,
} from '@mui/material';
import { Visibility, VisibilityOff, Lock, Email, Person, Business, Google, Badge } from '@mui/icons-material';
import { clearError, loginWithGoogle } from '../../redux/slices/authSlice';
import api from '../../services/api';
import { useGoogleLogin } from '@react-oauth/google';
import { useSnackbar } from 'notistack';

const schema = yup.object({ 
  name: yup.string().required('Name is required'),
  email: yup.string().email().required('Valid email required'), 
  role: yup.string().required('Role is required'),
  password: yup.string().min(8).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase, and number').required('Password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('password'), null], 'Passwords must match').required('Confirm password is required')
});

export default function SignupPage() {
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  
  const navigate  = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await api.post('/api/auth/register', { ...data });
      enqueueSnackbar('Account created successfully! Please log in.', { variant: 'success' });
      navigate('/login');
    } catch (e) {
      setErrorMsg(e.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (tokenResponse) => {
    dispatch(clearError());
    const result = await dispatch(loginWithGoogle({ token: tokenResponse.access_token }));
    if (loginWithGoogle.fulfilled.match(result)) navigate('/dashboard');
  };

  const googleLogin = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => enqueueSnackbar('Google sign-up failed', { variant: 'error' })
  });


  return (
    <Box sx={{ width: '100%', maxWidth: 440, px: 2 }}>
      <Card className="glass-card" elevation={0}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Box component="img" src="/logo.jpg" alt="CRM Logo" sx={{ width: 64, height: 64, objectFit: 'contain', mixBlendMode: 'multiply' }} />
            </Box>
            <Typography variant="h5" fontWeight={800} className="gradient-text">Create Account</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Join CRM Model today
            </Typography>
          </Box>

          {errorMsg && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMsg(null)}>{errorMsg}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField fullWidth label="Full Name" margin="normal"
              {...register('name')} error={!!errors.name} helperText={errors.name?.message}
              InputProps={{ startAdornment: <InputAdornment position="start"><Person color="action" fontSize="small" /></InputAdornment> }} />

            <TextField fullWidth label="Email Address" type="email" margin="normal"
              {...register('email')} error={!!errors.email} helperText={errors.email?.message}
              InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" fontSize="small" /></InputAdornment> }} />

            <TextField fullWidth select label="Role" margin="normal" defaultValue=""
              {...register('role')} error={!!errors.role} helperText={errors.role?.message}
              InputProps={{ startAdornment: <InputAdornment position="start"><Badge color="action" fontSize="small" /></InputAdornment> }}>
              <MenuItem value="admin">Admin</MenuItem>
              <MenuItem value="manager">Manager</MenuItem>
              <MenuItem value="sales">Sales</MenuItem>
              <MenuItem value="hr">HR</MenuItem>
              <MenuItem value="accounts">Accounts</MenuItem>
              <MenuItem value="employee">Employee</MenuItem>
            </TextField>

            <TextField fullWidth label="Password" margin="normal"
              type={showPass ? 'text' : 'password'}
              {...register('password')} error={!!errors.password} helperText={errors.password?.message}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock color="action" fontSize="small" /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPass(!showPass)} size="small">
                      {showPass ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }} />

            <TextField fullWidth label="Confirm Password" margin="normal"
              type={showConfirmPass ? 'text' : 'password'}
              {...register('confirmPassword')} error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock color="action" fontSize="small" /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirmPass(!showConfirmPass)} size="small">
                      {showConfirmPass ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }} />

            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}
              sx={{ mt: 2, py: 1.5, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' } }}>
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign Up'}
            </Button>
          </Box>

          <Divider sx={{ my: 3, color: 'text.disabled', fontSize: 12 }}>OR</Divider>

          <Button fullWidth variant="outlined" startIcon={<Google />} onClick={() => googleLogin()}
            sx={{ py: 1.2, borderColor: 'rgba(148,163,184,0.3)', color: 'text.primary', '&:hover': { borderColor: 'primary.main', background: 'rgba(99,102,241,0.05)' } }}>
            Sign up with Google
          </Button>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Already have an account? <Link to="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
