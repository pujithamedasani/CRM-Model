import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Tabs, Tab, Card, CardContent, Avatar, Chip,
  Grid, Button, Table, TableHead, TableRow, TableCell, TableBody,
  TableContainer, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Tooltip } from '@mui/material';
import { Add, CheckCircle, Cancel, Person, Group, EventNote, Payments, HowToReg, FollowTheSigns, AccessTime, Login, Logout, InfoOutlined, Download } from '@mui/icons-material';
import { fetchEmployees } from '../../redux/slices/hrSlice';
import api from '../../services/api';
import { useSnackbar } from 'notistack';
import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

const STATUS_COLOR = { active: 'success', inactive: 'default', on_leave: 'warning', terminated: 'error' };

function EmployeeTab() {
  const dispatch = useDispatch();
  const { items: employees } = useSelector(s => s.hr);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => { dispatch(fetchEmployees({ limit: 50 })); }, []);

  const create = async () => {
    try {
      await api.post('/api/employees', form);
      enqueueSnackbar('Employee created!', { variant: 'success' });
      setOpen(false);
      dispatch(fetchEmployees({ limit: 50 }));
    } catch (e) { enqueueSnackbar(e.response?.data?.message || 'Error', { variant: 'error' }); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm({}); setOpen(true); }}
          sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>Add Employee</Button>
      </Box>

      <Grid container spacing={2}>
        {employees.map(e => (
          <Grid item xs={12} sm={6} lg={4} key={e._id}>
            <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 30px rgba(0,0,0,0.05)' } }}>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 1.5 }}>
                  <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main', fontWeight: 700 }}>
                    {e.firstName?.charAt(0)}{e.lastName?.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography fontWeight={700}>{e.firstName} {e.lastName}</Typography>
                    <Typography variant="caption" color="text.secondary">{e.designation}</Typography>
                    <Typography variant="caption" color="text.disabled" sx={{ display: 'block' }}>{e.email}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary">{e.employeeId}</Typography>
                  <Chip label={e.status} size="small" color={STATUS_COLOR[e.status] || 'default'} />
                </Box>
              </Box>
          </Grid>
        ))}
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Employee</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            {[['firstName','First Name *'],['lastName','Last Name *'],['email','Email *'],['phone','Phone'],
              ['designation','Designation *'],['joiningDate','Joining Date *'],['basicSalary','Basic Salary']].map(([k,l]) => (
              <Grid item xs={12} sm={6} key={k}>
                <TextField fullWidth label={l} type={k === 'joiningDate' ? 'date' : k === 'basicSalary' ? 'number' : 'text'}
                  InputLabelProps={{ shrink: true }} value={form[k] || ''}
                  onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={create} sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function LeaveTab() {
  const [leaves, setLeaves] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ employeeId: '', leaveType: 'annual', startDate: '', endDate: '', reason: '' });
  const { enqueueSnackbar } = useSnackbar();
  
  const { user } = useSelector(s => s.auth);
  const { items: employees } = useSelector(s => s.hr);

  const load = () => api.get('/api/leaves?limit=50').then(r => setLeaves(r.data.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const act = async (id, action) => {
    try {
      await api.put(`/api/leaves/${id}/${action}`, { reason: action === 'reject' ? 'Not approved' : undefined });
      enqueueSnackbar(`Leave ${action}d`, { variant: 'success' });
      load();
    } catch (e) { enqueueSnackbar(e.response?.data?.message || 'Error', { variant: 'error' }); }
  };

  const applyLeave = async () => {
    if (!form.employeeId || !form.startDate || !form.endDate || !form.reason) return enqueueSnackbar('Fill all fields', { variant: 'warning' });
    try {
      await api.post('/api/leaves', form);
      enqueueSnackbar('Leave application submitted', { variant: 'success' });
      setOpen(false);
      setForm({ employeeId: '', leaveType: 'annual', startDate: '', endDate: '', reason: '' });
      load();
    } catch (e) { enqueueSnackbar(e.response?.data?.message || 'Error', { variant: 'error' }); }
  };

  return (
    <Box>
      {user?.role !== 'admin' && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            Apply for Leave
          </Button>
        </Box>
      )}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {['Employee','Type','From','To','Days','Status','Actions'].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary', textTransform: 'uppercase' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {leaves.map(l => (
              <TableRow key={l._id} hover>
                <TableCell>{l.employeeId?.firstName} {l.employeeId?.lastName}</TableCell>
                <TableCell sx={{ textTransform: 'capitalize' }}>{l.leaveType?.replace('_', ' ')}</TableCell>
                <TableCell>{new Date(l.startDate).toLocaleDateString('en-IN')}</TableCell>
                <TableCell>{new Date(l.endDate).toLocaleDateString('en-IN')}</TableCell>
                <TableCell>{l.totalDays}</TableCell>
                <TableCell><Chip label={l.status} size="small"
                  color={l.status === 'approved' ? 'success' : l.status === 'rejected' ? 'error' : 'warning'} /></TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {l.reason && (
                      <Tooltip title={l.reason} placement="top">
                        <IconButton size="small" sx={{ color: 'text.secondary' }}><InfoOutlined fontSize="small" /></IconButton>
                      </Tooltip>
                    )}
                    {l.status === 'pending' && ['admin', 'hr'].includes(user?.role) && <>
                      <IconButton size="small" sx={{ color: 'success.main' }} onClick={() => act(l._id, 'approve')}><CheckCircle fontSize="small" /></IconButton>
                      <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => act(l._id, 'reject')}><Cancel fontSize="small" /></IconButton>
                    </>}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
            {!leaves.length && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>No leave requests</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Apply for Leave</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Employee"
                value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })}
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="">Select Employee</MenuItem>
                {employees.map(e => <MenuItem key={e._id} value={e._id}>{e.firstName} {e.lastName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="Leave Type"
                value={form.leaveType} onChange={e => setForm({ ...form, leaveType: e.target.value })}
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="annual">Annual</MenuItem>
                <MenuItem value="sick">Sick</MenuItem>
                <MenuItem value="casual">Casual</MenuItem>
                <MenuItem value="unpaid">Unpaid</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="date" label="Start Date" value={form.startDate} InputLabelProps={{ shrink: true }}
                onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="date" label="End Date" value={form.endDate} InputLabelProps={{ shrink: true }}
                onChange={e => setForm({ ...form, endDate: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline rows={3} label="Reason for Leave" value={form.reason}
                onChange={e => setForm({ ...form, reason: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={applyLeave} sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>Submit Request</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function PayrollTab() {
  const [payrolls, setPayrolls] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), employeeId: '' });
  const { enqueueSnackbar } = useSnackbar();
  
  const { user } = useSelector(s => s.auth);
  const { items: employees } = useSelector(s => s.hr);

  const load = () => api.get('/api/payroll?limit=50').then(r => setPayrolls(r.data.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const generate = async () => {
    if (!form.employeeId || !form.month || !form.year) return enqueueSnackbar('Fill all fields', { variant: 'warning' });
    try {
      await api.post('/api/payroll', form);
      enqueueSnackbar('Payroll generated successfully', { variant: 'success' });
      setOpen(false);
      load();
    } catch (e) {
      enqueueSnackbar(e.response?.data?.message || 'Error generating payroll', { variant: 'error' });
    }
  };

  const downloadPDF = async (p) => {
    try {
      enqueueSnackbar('Generating Salary Slip...', { variant: 'info' });
      const res = await api.get(`/api/payroll/${p._id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a   = document.createElement('a');
      a.href = url; a.download = `SalarySlip_${p.month}_${p.year}.pdf`; a.click();
      URL.revokeObjectURL(url);
      enqueueSnackbar('Salary Slip downloaded!', { variant: 'success' });
    } catch {
      enqueueSnackbar('Failed to download Salary Slip', { variant: 'error' });
    }
  };

  return (
    <Box>
      {user?.role === 'admin' && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}
            sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            Generate Payroll
          </Button>
        </Box>
      )}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {['Employee','Period','Gross','Deductions','Net Pay','Status','Actions'].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary', textTransform: 'uppercase' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {payrolls.map(p => (
              <TableRow key={p._id} hover>
                <TableCell>{p.employeeId?.firstName} {p.employeeId?.lastName}</TableCell>
                <TableCell>{p.payPeriod}</TableCell>
                <TableCell>₹{Number(p.grossSalary).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ color: 'error.main' }}>- ₹{Number(p.totalDeductions).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ fontWeight: 700, color: 'success.main' }}>₹{Number(p.netPay).toLocaleString('en-IN')}</TableCell>
                <TableCell><Chip label={p.status} size="small" color={p.status === 'paid' ? 'success' : p.status === 'processed' ? 'info' : 'default'} /></TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => downloadPDF(p)} title="Download Salary Slip"><Download fontSize="small" /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {!payrolls.length && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>No payroll records</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Generate Payroll Record</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField select fullWidth label="Employee"
                value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })}
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="">Select Employee</MenuItem>
                {employees.map(e => <MenuItem key={e._id} value={e._id}>{e.firstName} {e.lastName}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="number" label="Month (1-12)" value={form.month}
                onChange={e => setForm({ ...form, month: e.target.value })} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth type="number" label="Year" value={form.year}
                onChange={e => setForm({ ...form, year: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={generate} sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>Generate</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default function HRModule() {
  const [tab, setTab] = useState(0);
  const { items: employees } = useSelector(s => s.hr);
  
  const totalEmployees = employees.length;
  const activeStaff = employees.filter(e => e.status === 'active').length;
  const onLeave = employees.filter(e => e.status === 'on_leave').length;

function AttendanceTab() {
  const { user } = useSelector(s => s.auth);
  const [records, setRecords] = useState([]);
  const { enqueueSnackbar } = useSnackbar();

  const fetchAttendance = async () => {
    try {
      const res = await api.get('/api/attendance');
      setRecords(res.data.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { fetchAttendance(); }, []);

  const handleCheckIn = async () => {
    try {
      const currentEmp = employees.find(e => e.email === user?.email);
      if (!currentEmp) {
        enqueueSnackbar('Your user account is not linked to an employee profile', { variant: 'error' });
        return;
      }
      await api.post('/api/attendance/check-in', { employeeId: currentEmp._id });
      enqueueSnackbar('Checked in successfully', { variant: 'success' });
      fetchAttendance();
    } catch (e) {
      enqueueSnackbar(e.response?.data?.message || 'Error checking in', { variant: 'error' });
    }
  };

  const handleCheckOut = async () => {
    try {
      const currentEmp = employees.find(e => e.email === user?.email);
      if (!currentEmp) {
        enqueueSnackbar('Your user account is not linked to an employee profile', { variant: 'error' });
        return;
      }
      await api.post('/api/attendance/check-out', { employeeId: currentEmp._id });
      enqueueSnackbar('Checked out successfully', { variant: 'success' });
      fetchAttendance();
    } catch (e) {
      enqueueSnackbar(e.response?.data?.message || 'Error checking out', { variant: 'error' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mb: 3 }}>
        <Button variant="contained" startIcon={<Login />} onClick={handleCheckIn} sx={{ bgcolor: PALETTE.emerald }}>Check In</Button>
        <Button variant="contained" startIcon={<Logout />} onClick={handleCheckOut} sx={{ bgcolor: PALETTE.rose }}>Check Out</Button>
      </Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Employee</TableCell>
              <TableCell>Check In</TableCell>
              <TableCell>Check Out</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {records.map(r => (
              <TableRow key={r._id}>
                <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                <TableCell>{r.employeeId?.firstName} {r.employeeId?.lastName}</TableCell>
                <TableCell>{r.checkIn ? new Date(r.checkIn).toLocaleTimeString() : '-'}</TableCell>
                <TableCell>{r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : '-'}</TableCell>
                <TableCell><Chip label={r.status} size="small" color={r.status === 'present' ? 'success' : 'default'} /></TableCell>
              </TableRow>
            ))}
            {records.length === 0 && <TableRow><TableCell colSpan={5} align="center">No attendance records found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>HR Management</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Employees, Attendance, Leave & Payroll.</Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Workforce Overview</SectionLabel>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Total Employees"
              value={totalEmployees}
              icon={<Group fontSize="small" />}
              color={PALETTE.indigo}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Active Staff"
              value={activeStaff}
              icon={<HowToReg fontSize="small" />}
              color={PALETTE.emerald}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="On Leave"
              value={onLeave}
              icon={<FollowTheSigns fontSize="small" />}
              color={PALETTE.amber}
            />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>HR Operations</SectionLabel>
        <SectionCard title="Module Center" subtitle="Manage your team and HR tasks">

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3,
        '& .MuiTab-root': { fontWeight: 600 },
        '& .Mui-selected': { color: 'primary.main' },
        '& .MuiTabs-indicator': { backgroundColor: 'primary.main' } }}>
        <Tab icon={<Person />} label="Employees" iconPosition="start" />
        <Tab icon={<AccessTime />} label="Attendance" iconPosition="start" />
        <Tab icon={<EventNote />} label="Leaves"    iconPosition="start" />
        <Tab icon={<Payments />} label="Payroll"   iconPosition="start" />
      </Tabs>

      {tab === 0 && <EmployeeTab />}
      {tab === 1 && <AttendanceTab />}
      {tab === 2 && <LeaveTab />}
      {tab === 3 && <PayrollTab />}
      </SectionCard>
      </Box>
    </Box>
  );
}
