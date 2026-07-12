import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Card, Chip, Grid, Avatar, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Button } from '@mui/material';
import { TrendingUp, AttachMoney, AccountBalance, ShoppingCart, DoneAll } from '@mui/icons-material';
import { fetchOpportunities } from '../../redux/slices/salesSlice';
import api from '../../services/api';
import { useState } from 'react';
import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

const STAGES = [
  { key: 'prospecting',   label: 'Prospecting',    color: '#6366f1' },
  { key: 'qualification', label: 'Qualification',   color: '#06b6d4' },
  { key: 'proposal',      label: 'Proposal',        color: '#10b981' },
  { key: 'negotiation',   label: 'Negotiation',     color: '#f59e0b' },
  { key: 'closed_won',    label: 'Closed Won ',   color: '#22c55e' },
  { key: 'closed_lost',   label: 'Closed Lost ',  color: '#ef4444' },
];

export default function Sales() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { items } = useSelector(s => s.sales);
  const [board, setBoard] = useState({});
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', customerName: '', value: '', stage: 'prospecting' });

  useEffect(() => {
    dispatch(fetchOpportunities({ limit: 200 }));
    api.get('/api/opportunities/board').then(({ data }) => {
      const map = {};
      data.data.forEach(col => { map[col._id] = col.opportunities || []; });
      setBoard(map);
    }).catch(() => {});
  }, []);


  const grouped = STAGES.reduce((acc, s) => {
    acc[s.key] = board[s.key] ?? items.filter(o => o.stage === s.key);
    return acc;
  }, {});

  const totalDeals = items.length;
  const pipelineValue = items.reduce((sum, item) => sum + (item.value || 0), 0);
  const wonDeals = items.filter(o => o.stage === 'closed_won').length;

  const handleAddDeal = async () => {
    try {
      await api.post('/api/opportunities', { ...form, value: Number(form.value) });
      setOpen(false);
      setForm({ title: '', customerName: '', value: '', stage: 'prospecting' });
      dispatch(fetchOpportunities({ limit: 200 }));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>Sales Pipeline</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Track deals, negotiate, and close.</Typography>
        </Box>
        {user?.role !== 'admin' && (
          <Button variant="contained" onClick={() => setOpen(true)}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            New Deal
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Sales Overview</SectionLabel>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Pipeline Value"
              value={`₹${(pipelineValue / 100000).toFixed(2)}L`}
              icon={<AccountBalance fontSize="small" />}
              color={PALETTE.indigo}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Total Deals"
              value={totalDeals}
              icon={<ShoppingCart fontSize="small" />}
              color={PALETTE.cyan}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Deals Won"
              value={wonDeals}
              icon={<DoneAll fontSize="small" />}
              color={PALETTE.emerald}
            />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Pipeline Board</SectionLabel>
        <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 3 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" fontWeight={700}>Kanban Board</Typography>
            <Typography variant="caption" color="text.disabled">Drag cards through the pipeline stages to track your deals</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2, width: '100%', '&::-webkit-scrollbar': { height: 8 }, '&::-webkit-scrollbar-thumb': { background: '#475569', borderRadius: 4 } }}>
            {STAGES.map(({ key, label, color }) => (
              <Box key={key} className="kanban-column" sx={{ flexShrink: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ color }}>{label}</Typography>
                  <Chip label={grouped[key]?.length || 0} size="small"
                    sx={{ height: 22, fontSize: 11, background: `${color}22`, color }} />
                </Box>
    
                {(grouped[key] || []).map((opp, i) => (
                  <Card key={opp._id || i} className="kanban-card" elevation={0}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: `${color}33`, color }}>
                        {(opp.title || opp.customerName || '?').charAt(0)}
                      </Avatar>
                      <Typography variant="body2" fontWeight={600} noWrap>{opp.title || 'Untitled'}</Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                      {opp.customerName || '-'}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <AttachMoney sx={{ fontSize: 14, color: '#10b981' }} />
                        <Typography variant="caption" color="#10b981" fontWeight={700}>
                          ₹{((opp.value || 0) / 1000).toFixed(0)}K
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {opp.probability || 0}% prob.
                      </Typography>
                    </Box>
                  </Card>
                ))}
    
                {!(grouped[key]?.length) && (
                  <Box sx={{ textAlign: 'center', py: 4, opacity: 0.4 }}>
                    <TrendingUp sx={{ fontSize: 32 }} />
                    <Typography variant="caption" display="block" mt={1}>No deals</Typography>
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* New Deal Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Deal</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField fullWidth label="Deal Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Customer Name" value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Deal Value (₹)" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Stage" value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value })}>
                {STAGES.map(s => <MenuItem key={s.key} value={s.key}>{s.label}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleAddDeal} sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>Create Deal</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
