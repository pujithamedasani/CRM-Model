import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, Card, CardContent, TextField, Chip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  InputAdornment, Grid, Avatar
} from '@mui/material';
import { Add, Search, Edit, Delete, Phone, Email, Business, TrendingUp, People, PersonAdd } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { customerModule } from '../../redux/slices/customerSlice';
import { useSnackbar } from 'notistack';
import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

const STATUS_COLORS = { active: 'success', inactive: 'error', prospect: 'warning' };

export default function Customers() {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { items: customers, isLoading, pagination } = useSelector(s => s.customers);

  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [page, setPage] = useState(1);

  const { register, handleSubmit, reset, setValue } = useForm();

  const load = (p = 1) => dispatch(customerModule.fetchAll({ page: p, limit: 12, search }));

  useEffect(() => { load(page); }, [page]);
  useEffect(() => { const t = setTimeout(() => load(1), 400); return () => clearTimeout(t); }, [search]);

  const openCreate = () => { reset({}); setEditTarget(null); setDialogOpen(true); };
  const openEdit = (c) => { setEditTarget(c); Object.entries(c).forEach(([k, v]) => setValue(k, v)); setDialogOpen(true); };

  const onSubmit = async (data) => {
    if (editTarget) {
      const r = await dispatch(customerModule.updateOne({ id: editTarget._id, body: data }));
      if (customerModule.updateOne.fulfilled.match(r)) {
        enqueueSnackbar('Customer updated!', { variant: 'success' });
        setDialogOpen(false);
        load(1);
      } else {
        enqueueSnackbar(r.payload || 'Failed to update customer', { variant: 'error' });
      }
    } else {
      const r = await dispatch(customerModule.createOne(data));
      if (customerModule.createOne.fulfilled.match(r)) {
        enqueueSnackbar('Customer created!', { variant: 'success' });
        setDialogOpen(false);
        load(1);
      } else {
        enqueueSnackbar(r.payload || 'Failed to create customer', { variant: 'error' });
      }
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return;
    await dispatch(customerModule.deleteOne(id));
    enqueueSnackbar('Customer deleted', { variant: 'info' });
    load(1);
  };

  return (
    <Box>
      { }
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>Customers</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Manage your customer database and key accounts.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}
          sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', py: 1.5, px: 3, fontWeight: 700 }}>
          Add Customer
        </Button>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Key Metrics</SectionLabel>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Total Customers"
              value={customers.length || '0'}
              icon={<People fontSize="small" />}
              color={PALETTE.indigo}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Active Clients"
              value={customers.filter(c => c.status === 'active').length || '0'}
              icon={<TrendingUp fontSize="small" />}
              color={PALETTE.emerald}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="New Prospects"
              value={customers.filter(c => c.status === 'prospect').length || '0'}
              icon={<PersonAdd fontSize="small" />}
              color={PALETTE.cyan}
            />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Customer Directory</SectionLabel>
        <SectionCard title="All Customers" subtitle="Search and manage existing records">

          { }
          <TextField fullWidth placeholder="Search customers by name, email, company…" value={search}
            onChange={(e) => setSearch(e.target.value)} sx={{ mb: 3 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }} />

          { }
          <Grid container spacing={2}>
            {customers.map((c) => (
              <Grid item xs={12} sm={6} lg={4} key={c._id}>
                <Card className="glass-card" elevation={0}
                  sx={{ transition: 'all 0.2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 12px 30px rgba(0,0,0,0.3)' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                        <Avatar sx={{ width: 44, height: 44, bgcolor: 'primary.main', fontWeight: 700 }}>
                          {c.name.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography fontWeight={700} variant="body1">{c.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{c.company || 'Individual'}</Typography>
                        </Box>
                      </Box>
                      <Chip label={c.status} size="small" color={STATUS_COLORS[c.status] || 'default'} />
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 2 }}>
                      {c.email && <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Email sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">{c.email}</Typography>
                      </Box>}
                      {c.phone && <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Phone sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">{c.phone}</Typography>
                      </Box>}
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                      <IconButton size="small" onClick={() => openEdit(c)} sx={{ color: 'primary.main' }}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(c._id)} sx={{ color: 'error.main' }}><Delete fontSize="small" /></IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {!customers.length && !isLoading && (
              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Business sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.3 }} />
                  <Typography color="text.secondary" mt={2}>No customers found. Add your first customer!</Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        </SectionCard>
      </Box>

      { }
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editTarget ? 'Edit Customer' : 'New Customer'}</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Full Name *" {...register('name', { required: true })} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Email *" type="email" {...register('email', { required: true })} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Phone" {...register('phone')} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Company" {...register('company')} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="GSTIN" {...register('gstin')} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="PAN" {...register('pan')} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Address" multiline rows={2} {...register('address.street')} /></Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSubmit(onSubmit)}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            {editTarget ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
