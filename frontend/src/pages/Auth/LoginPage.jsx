import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, CircularProgress, Chip, Divider
} from '@mui/material';
import { Visibility, VisibilityOff, Lock, Email, Business, Google } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { login, loginWithGoogle, clearError } from '../../redux/slices/authSlice';
import { useSnackbar } from 'notistack';

const schema = yup.object({ email: yup.string().email().required(), password: yup.string().required() });

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { isLoading, error } = useSelector(s => s.auth);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    dispatch(clearError());
    const result = await dispatch(login(data));
    if (login.fulfilled.match(result)) navigate('/dashboard');
  };

  const handleGoogleSuccess = async (tokenResponse) => {
    dispatch(clearError());
    const result = await dispatch(loginWithGoogle({ token: tokenResponse.access_token }));
    if (loginWithGoogle.fulfilled.match(result)) navigate('/dashboard');
  };

  const googleLogin = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => enqueueSnackbar('Google sign-in failed', { variant: 'error' })
  });

  return (
    <Box sx={{ width: '100%', maxWidth: 440, px: 2 }}>
      <Card className="glass-card" elevation={0}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Box component="img" src="/logo.jpg" alt="CRM Logo" sx={{ width: 72, height: 72, objectFit: 'contain', mixBlendMode: 'multiply' }} />
            </Box>
            <Typography variant="h4" fontWeight={800} className="gradient-text">CRM Model</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Sign in to your account
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField fullWidth label="Email Address" type="email" margin="normal"
              {...register('email')} error={!!errors.email} helperText={errors.email?.message}
              InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" fontSize="small" /></InputAdornment> }} />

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

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
              <Link to="/forgot-password" style={{ color: '#6366f1', textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>
                Forgot Password?
              </Link>
            </Box>

            <Button type="submit" fullWidth variant="contained" size="large" disabled={isLoading}
              sx={{ mt: 3, py: 1.5, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' } }}>
              {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
            </Button>

          </Box>

          <Divider sx={{ my: 3, color: 'text.disabled', fontSize: 12 }}>OR</Divider>

          <Button fullWidth variant="outlined" startIcon={<Google />} onClick={() => googleLogin()}
            sx={{ py: 1.2, borderColor: 'rgba(148,163,184,0.3)', color: 'text.primary', '&:hover': { borderColor: 'primary.main', background: 'rgba(99,102,241,0.05)' } }}>
            Sign in with Google
          </Button>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account? <Link to="/signup" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>Create one</Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
