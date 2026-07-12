import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Button, Card, CardContent, Chip, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, InputAdornment } from '@mui/material';
import { Add, Download, Search, Send, Receipt, PriorityHigh, DoneAll } from '@mui/icons-material';
import { fetchInvoices } from '../../redux/slices/billingSlice';
import api from '../../services/api';
import { useSnackbar } from 'notistack';
import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

const STATUS_COLOR = { draft: 'default', sent: 'info', paid: 'success', partial: 'warning', overdue: 'error', cancelled: 'error' };

export default function Billing() {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { items: invoices, isLoading } = useSelector(s => s.billing);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newInvoice, setNewInvoice] = useState({ customerName: '', amount: '', description: '', dueDate: '' });

  useEffect(() => {
    dispatch(fetchInvoices({ page: 1, limit: 50, status: statusFilter || undefined }));
  }, [statusFilter]);

  const downloadPDF = async (invoice) => {
    try {
      const res = await api.get(`/api/invoices/${invoice._id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a   = document.createElement('a');
      a.href = url; a.download = `${invoice.invoiceNumber}.pdf`; a.click();
      URL.revokeObjectURL(url);
      enqueueSnackbar('PDF downloaded!', { variant: 'success' });
    } catch {
      enqueueSnackbar('PDF download failed', { variant: 'error' });
    }
  };

  const markSent = async (id) => {
    await api.put(`/api/invoices/${id}/send`);
    enqueueSnackbar('Invoice marked as sent', { variant: 'info' });
    dispatch(fetchInvoices({ page: 1, limit: 50 }));
  };

  const handleCreate = async () => {
    if (!newInvoice.customerName || !newInvoice.amount || !newInvoice.description) {
      enqueueSnackbar('Please fill all required fields', { variant: 'warning' });
      return;
    }
    try {
      await api.post('/api/invoices', {
        customerId: '000000000000000000000000', // Mock ObjectId for demo
        customerName: newInvoice.customerName,
        dueDate: newInvoice.dueDate || new Date(Date.now() + 7 * 86400000).toISOString(),
        items: [{ description: newInvoice.description, quantity: 1, unitPrice: Number(newInvoice.amount) }],
        status: 'draft'
      });
      enqueueSnackbar('Invoice generated successfully', { variant: 'success' });
      setDialogOpen(false);
      setNewInvoice({ customerName: '', amount: '', description: '', dueDate: '' });
      dispatch(fetchInvoices({ page: 1, limit: 50 }));
    } catch (e) {
      enqueueSnackbar(e.response?.data?.message || 'Failed to create invoice', { variant: 'error' });
    }
  };

  const filtered = invoices.filter(inv =>
    !search || inv.invoiceNumber?.includes(search) || inv.customerName?.toLowerCase().includes(search.toLowerCase())
  );

  const STATUS_TABS = ['', 'draft', 'sent', 'paid', 'partial', 'overdue'];

  const totalBilled = invoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0);
  const pendingAmount = invoices.filter(i => ['draft', 'sent', 'partial', 'overdue'].includes(i.status)).reduce((sum, i) => sum + (i.totalAmount || 0), 0);
  const overdueCount = invoices.filter(i => i.status === 'overdue').length;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>Billing & Invoices</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>India GST-compliant invoicing and collections.</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}
          sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', py: 1.5, px: 3, fontWeight: 700 }}>
          New Invoice
        </Button>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Billing Overview</SectionLabel>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Total Billed"
              value={`₹${(totalBilled / 100000).toFixed(2)}L`}
              icon={<Receipt fontSize="small" />}
              color={PALETTE.indigo}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Pending Collections"
              value={`₹${(pendingAmount / 100000).toFixed(2)}L`}
              icon={<PriorityHigh fontSize="small" />}
              color={PALETTE.amber}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Overdue Invoices"
              value={overdueCount}
              icon={<DoneAll fontSize="small" />}
              color={PALETTE.rose}
            />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Invoice Register</SectionLabel>
        <SectionCard title="All Invoices" subtitle="View and manage generated invoices">

      {}
      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        {STATUS_TABS.map(s => (
          <Chip key={s || 'all'} label={s || 'All'} clickable
            color={statusFilter === s ? 'primary' : 'default'}
            onClick={() => setStatusFilter(s)}
            sx={{ textTransform: 'capitalize' }} />
        ))}
      </Box>

      {}
      <TextField fullWidth placeholder="Search by invoice number or customer…" value={search}
        onChange={e => setSearch(e.target.value)} sx={{ mb: 3 }}
        InputProps={{ startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment> }} />

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {['Invoice No.', 'Customer', 'Amount', 'Tax', 'Due Date', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: 12, textTransform: 'uppercase' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(inv => (
                <TableRow key={inv._id} hover>
                  <TableCell><Typography variant="body2" fontWeight={700} color="primary.main">{inv.invoiceNumber}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{inv.customerName}</Typography></TableCell>
                  <TableCell><Typography variant="body2" fontWeight={600}>₹{Number(inv.totalAmount).toLocaleString('en-IN')}</Typography></TableCell>
                  <TableCell><Typography variant="body2" color="text.secondary">₹{Number(inv.totalTax || 0).toLocaleString('en-IN')}</Typography></TableCell>
                  <TableCell>
                    <Typography variant="caption" color={new Date(inv.dueDate) < new Date() && inv.status !== 'paid' ? 'error.main' : 'text.secondary'}>
                      {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-IN') : '-'}
                    </Typography>
                  </TableCell>
                  <TableCell><Chip label={inv.status} size="small" color={STATUS_COLOR[inv.status] || 'default'} sx={{ textTransform: 'capitalize' }} /></TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" onClick={() => downloadPDF(inv)} title="Download PDF"><Download fontSize="small" /></IconButton>
                      {inv.status === 'draft' && (
                        <IconButton size="small" onClick={() => markSent(inv._id)} title="Mark Sent" sx={{ color: 'info.main' }}><Send fontSize="small" /></IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {!filtered.length && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>No invoices found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </SectionCard>
      </Box>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Create New Invoice</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Customer Name" required
                value={newInvoice.customerName} onChange={e => setNewInvoice({ ...newInvoice, customerName: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Item Description" required placeholder="e.g. Consulting Services"
                value={newInvoice.description} onChange={e => setNewInvoice({ ...newInvoice, description: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Amount (₹)" type="number" required
                value={newInvoice.amount} onChange={e => setNewInvoice({ ...newInvoice, amount: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Due Date" type="date" InputLabelProps={{ shrink: true }}
                value={newInvoice.dueDate} onChange={e => setNewInvoice({ ...newInvoice, dueDate: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained" sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            Generate Invoice
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
