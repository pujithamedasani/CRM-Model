import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, CircularProgress,
} from '@mui/material';
import { Email, VpnKey, ArrowBack } from '@mui/icons-material';
import { useSnackbar } from 'notistack';

const schema = yup.object({ 
  email: yup.string().email().required('Valid email required'), 
});

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const navigate  = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    // Mocking the backend call since there is no /api/auth/forgot-password route configured
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      enqueueSnackbar('If an account exists, a recovery email was sent.', { variant: 'info' });
    }, 1500);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 440, px: 2 }}>
      <Card className="glass-card" elevation={0}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 56, height: 56, borderRadius: 3, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', mb: 2 }}>
              <VpnKey sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Typography variant="h5" fontWeight={800} className="gradient-text">Reset Password</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              {submitted ? "Check your email inbox" : "Enter your email to receive a recovery link"}
            </Typography>
          </Box>

          {!submitted ? (
            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <TextField fullWidth label="Email Address" type="email" margin="normal"
                {...register('email')} error={!!errors.email} helperText={errors.email?.message}
                InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" fontSize="small" /></InputAdornment> }} />

              <Button type="submit" fullWidth variant="contained" size="large" disabled={loading}
                sx={{ mt: 3, py: 1.5, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' } }}>
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Send Reset Link'}
              </Button>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="body2" color="text.secondary" mb={3}>
                We've sent a password reset link to your email address. Please follow the instructions to securely reset your password.
              </Typography>
              <Button fullWidth variant="contained" onClick={() => navigate('/login')}
                sx={{ py: 1.5, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                Return to Login
              </Button>
            </Box>
          )}

          {!submitted && (
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Link to="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <ArrowBack fontSize="small" /> Back to Sign In
              </Link>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
