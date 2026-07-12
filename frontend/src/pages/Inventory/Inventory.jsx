import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Button, Card, CardContent, TextField, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, InputAdornment, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, Tabs, Tab } from '@mui/material';
import { Add, Search, Delete, Inventory2, Category, AccountBalance, LocalShipping, ReceiptLong } from '@mui/icons-material';
import { fetchProducts } from '../../redux/slices/inventorySlice';
import api from '../../services/api';
import { useSnackbar } from 'notistack';
import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

function ProductTab() {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { items: products } = useSelector(s => s.inventory);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => { dispatch(fetchProducts({ page: 1, limit: 50 })); }, [dispatch]);

  const handleCreate = async () => {
    try {
      await api.post('/api/products', form);
      enqueueSnackbar('Product added to inventory!', { variant: 'success' });
      setOpen(false);
      dispatch(fetchProducts({ page: 1, limit: 50 }));
    } catch (e) { enqueueSnackbar(e.response?.data?.message || 'Error creating product', { variant: 'error' }); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/api/products/${id}`);
      enqueueSnackbar('Product deleted', { variant: 'info' });
      dispatch(fetchProducts({ page: 1, limit: 50 }));
    } catch (e) { enqueueSnackbar(e.response?.data?.message || 'Error deleting product', { variant: 'error' }); }
  };

  const filtered = products.filter(p => !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase()));

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <TextField size="small" placeholder="Search by name or SKU…" value={search} onChange={e => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} sx={{ width: 300 }} />
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm({}); setOpen(true); }}>Add Product</Button>
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {['SKU', 'Product Name', 'Category', 'Unit Price', 'Status', 'Actions'].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary', textTransform: 'uppercase' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map(p => (
              <TableRow key={p._id} hover>
                <TableCell><Typography variant="body2" fontWeight={700} color="primary.main">{p.sku}</Typography></TableCell>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell>₹{Number(p.sellingPrice).toLocaleString('en-IN')}</TableCell>
                <TableCell><Chip label={p.isActive ? 'Active' : 'Inactive'} size="small" color={p.isActive ? 'success' : 'default'} /></TableCell>
                <TableCell>
                  <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => handleDelete(p._id)}><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!filtered.length && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6 }}>No products found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>New Product</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            {[['sku','SKU *'],['name','Product Name *'],['category','Category *'],['sellingPrice','Selling Price *'],['unit','Unit (e.g. nos, kg)'],['hsnCode','HSN Code']].map(([k,l]) => (
              <Grid item xs={12} sm={6} key={k}>
                <TextField fullWidth label={l} type={k === 'sellingPrice' ? 'number' : 'text'}
                  value={form[k] || ''} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Save Product</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function SupplierTab() {
  const { enqueueSnackbar } = useSnackbar();
  const [suppliers, setSuppliers] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});

  const load = () => api.get('/api/suppliers?limit=50').then(r => setSuppliers(r.data.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    try {
      await api.post('/api/suppliers', form);
      enqueueSnackbar('Supplier added successfully!', { variant: 'success' });
      setOpen(false); load();
    } catch (e) { enqueueSnackbar('Error creating supplier', { variant: 'error' }); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    try { await api.delete(`/api/suppliers/${id}`); enqueueSnackbar('Deleted', { variant: 'info' }); load(); }
    catch (e) { enqueueSnackbar('Error deleting supplier', { variant: 'error' }); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm({}); setOpen(true); }}>Add Supplier</Button>
      </Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {['Supplier Name', 'Email', 'Phone', 'GSTIN', 'Status', 'Actions'].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary', textTransform: 'uppercase' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {suppliers.map(s => (
              <TableRow key={s._id} hover>
                <TableCell><Typography variant="body2" fontWeight={700}>{s.name}</Typography></TableCell>
                <TableCell>{s.email || '-'}</TableCell>
                <TableCell>{s.phone || '-'}</TableCell>
                <TableCell>{s.gstin || '-'}</TableCell>
                <TableCell><Chip label={s.status} size="small" color={s.status === 'active' ? 'success' : 'default'} /></TableCell>
                <TableCell>
                  <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => handleDelete(s._id)}><Delete fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!suppliers.length && <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6 }}>No suppliers found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Supplier</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            {[['name','Company Name *'],['email','Email Address'],['phone','Phone Number'],['gstin','GSTIN Number'],['contactPerson','Contact Person'],['paymentTerms','Payment Terms (e.g. Net 30)']].map(([k,l]) => (
              <Grid item xs={12} sm={6} key={k}>
                <TextField fullWidth label={l} value={form[k] || ''} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Save Supplier</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function PurchaseOrderTab() {
  const { enqueueSnackbar } = useSnackbar();
  const [pos, setPos] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ supplierId: '', items: [] });

  const load = () => api.get('/api/purchase-orders?limit=50').then(r => setPos(r.data.data || [])).catch(() => {});
  useEffect(() => { 
    load(); 
    api.get('/api/suppliers?limit=100').then(r => setSuppliers(r.data.data || []));
    api.get('/api/products?limit=500').then(r => setProducts(r.data.data || []));
  }, []);

  const handleCreate = async () => {
    if (!form.supplierId) return enqueueSnackbar('Supplier is required', { variant: 'warning' });
    try {
      const payload = {
        ...form,
        supplierName: suppliers.find(s => s._id === form.supplierId)?.name || 'Unknown',
        totalAmount: 1000 // Placeholder logic
      };
      await api.post('/api/purchase-orders', payload);
      enqueueSnackbar('Purchase Order created!', { variant: 'success' });
      setOpen(false); load();
    } catch (e) { enqueueSnackbar('Error creating PO', { variant: 'error' }); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm({ supplierId: '', items: [] }); setOpen(true); }}>New Purchase Order</Button>
      </Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {['PO Number', 'Supplier', 'Order Date', 'Total Amount', 'Status'].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary', textTransform: 'uppercase' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {pos.map(p => (
              <TableRow key={p._id} hover>
                <TableCell><Typography variant="body2" fontWeight={700} color="primary.main">{p.poNumber}</Typography></TableCell>
                <TableCell>{p.supplierName}</TableCell>
                <TableCell>{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>₹{Number(p.totalAmount).toLocaleString('en-IN')}</TableCell>
                <TableCell><Chip label={p.status} size="small" color={p.status === 'confirmed' ? 'success' : 'default'} sx={{ textTransform: 'capitalize' }} /></TableCell>
              </TableRow>
            ))}
            {!pos.length && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 6 }}>No purchase orders found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Purchase Order</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField select fullWidth label="Supplier" value={form.supplierId || ''} 
                onChange={e => setForm(f => ({ ...f, supplierId: e.target.value }))}
                SelectProps={{ native: true }}>
                <option value=""></option>
                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">Item selection logic is simplified for demo. It will default to a 1000 INR order.</Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Create PO</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default function Inventory() {
  const { items: products } = useSelector(s => s.inventory);
  const [tab, setTab] = useState(0);

  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.isActive).length;
  const totalValue = products.reduce((sum, p) => sum + (p.sellingPrice || 0), 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>Inventory</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Manage products, suppliers, and purchase orders.</Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Supply Chain Overview</SectionLabel>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <KpiCard title="Total Products" value={totalProducts} icon={<Inventory2 fontSize="small" />} color={PALETTE.indigo} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard title="Active SKUs" value={activeProducts} icon={<Category fontSize="small" />} color={PALETTE.emerald} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard title="Catalog Value" value={`₹${(totalValue / 1000).toFixed(1)}K`} icon={<AccountBalance fontSize="small" />} color={PALETTE.amber} />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Operations</SectionLabel>
        <SectionCard title="Module Center" subtitle="Manage your stock, suppliers and purchase orders">
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3,
            '& .MuiTab-root': { fontWeight: 600 },
            '& .Mui-selected': { color: 'primary.main' },
            '& .MuiTabs-indicator': { backgroundColor: 'primary.main' } }}>
            <Tab icon={<Inventory2 />} label="Products" iconPosition="start" />
            <Tab icon={<LocalShipping />} label="Suppliers" iconPosition="start" />
            <Tab icon={<ReceiptLong />} label="Purchase Orders" iconPosition="start" />
          </Tabs>
          {tab === 0 && <ProductTab />}
          {tab === 1 && <SupplierTab />}
          {tab === 2 && <PurchaseOrderTab />}
        </SectionCard>
      </Box>
    </Box>
  );
}
