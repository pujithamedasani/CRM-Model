import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Grid, Card, CardContent, Typography, Box, Avatar, Chip,
  LinearProgress, Divider, Stack, Paper,
} from '@mui/material';
import {
  TrendingUp, People, Receipt, Group,
  ArrowUpward, ArrowDownward, ShoppingCart,
  AccountBalance, PersonAdd, Inventory2,
} from '@mui/icons-material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  BarChart, Bar,
} from 'recharts';
import api from '../../services/api';

import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const STAGE_LABELS = {
  prospecting: 'Prospecting',
  qualification: 'Qualification',
  proposal: 'Proposal',
  negotiation: 'Negotiation',
  closed_won: 'Closed Won',
  closed_lost: 'Closed Lost',
};

const STAGE_COLORS = {
  prospecting: PALETTE.indigo,
  qualification: PALETTE.cyan,
  proposal: PALETTE.emerald,
  negotiation: PALETTE.amber,
  closed_won: PALETTE.rose,
  closed_lost: PALETTE.purple,
};

const formatRelativeTime = (dateValue) => {
  if (!dateValue) return 'Unknown';
  const date = new Date(dateValue);
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

const tooltipStyle = {
  contentStyle: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #D8D2C8',
    borderRadius: '10px',
    boxShadow: '0 8px 30px rgba(47, 49, 45, 0.06)',
    padding: '12px',
  },
  itemStyle: { color: '#2F312D', fontWeight: 600, fontSize: 13 },
};

let cachedDashboardData = null;
let lastFetchTime = 0;
const CACHE_DURATION = 60000; // 60 seconds

export default function Dashboard() {
  const { user } = useSelector(s => s.auth);
  const userRole = user?.role || 'admin';

  const [stats, setStats] = useState({ customers: 0, employees: 0, activeEmployees: 0, invoices: 0, pendingInvoices: 0, monthlyRevenue: '₹0', monthlyTrend: 0 });
  const [revenueData, setRevenueData] = useState([]);
  const [invoiceStatusData, setInvoiceStatusData] = useState([]);
  const [deptData, setDeptData] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const buildChartData = (invoices) => {
      const year = new Date().getFullYear();
      const monthly = MONTHS.map((month, index) => {
        const total = invoices
          .filter(inv => new Date(inv.invoiceDate || inv.createdAt).getFullYear() === year)
          .filter(inv => new Date(inv.invoiceDate || inv.createdAt).getMonth() === index)
          .reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);
        return { month, revenue: total, target: Math.round(total * 1.1) };
      });
      return monthly;
    };

    const buildDeptData = (employees) => {
      const counts = employees.reduce((acc, emp) => {
        const dept = emp.department?.name || emp.department || 'Unassigned';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      }, {});
      return Object.entries(counts)
        .map(([dept, headcount]) => ({ dept, headcount }))
        .sort((a, b) => b.headcount - a.headcount)
        .slice(0, 6);
    };

    const renderActivity = (customers, invoices, opportunities) => {
      const events = [];
      customers.forEach(customer => {
        events.push({
          action: `New customer added: ${customer.name}`,
          timestamp: customer.createdAt ? new Date(customer.createdAt).getTime() : Date.now(),
          color: PALETTE.indigo,
        });
      });
      invoices.forEach(invoice => {
        events.push({
          action: `Invoice ${invoice.invoiceNumber} ${invoice.status}`,
          timestamp: invoice.invoiceDate ? new Date(invoice.invoiceDate).getTime() : invoice.createdAt ? new Date(invoice.createdAt).getTime() : Date.now(),
          color: invoice.status === 'paid' ? PALETTE.emerald : PALETTE.amber,
        });
      });
      opportunities.forEach(opp => {
        events.push({
          action: `${STAGE_LABELS[opp.stage] || 'Deal'}: ${opp.title}`,
          timestamp: opp.createdAt ? new Date(opp.createdAt).getTime() : Date.now(),
          color: PALETTE.cyan,
        });
      });
      return events
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 6)
        .map(event => ({ ...event, time: formatRelativeTime(event.timestamp) }));
    };

    const loadDashboard = async () => {
      try {
        if (cachedDashboardData && (Date.now() - lastFetchTime < CACHE_DURATION)) {
          if (!isMounted) return;
          setStats(cachedDashboardData.stats);
          setRevenueData(cachedDashboardData.revenueData);
          setInvoiceStatusData(cachedDashboardData.invoiceStatusData);
          setDeptData(cachedDashboardData.deptData);
          setPipeline(cachedDashboardData.pipeline);
          setRecentActivity(cachedDashboardData.recentActivity);
          setLoading(false);
          return;
        }

        const [custStats, empStats, invStats, boardRes, invoicesRes, employeesRes, recentCustomersRes, recentOppsRes, productsRes] = await Promise.all([
          api.get('/api/customers/stats'),
          api.get('/api/employees/stats'),
          api.get('/api/invoices/stats'),
          api.get('/api/opportunities/board'),
          api.get('/api/invoices', { params: { limit: 200, sort: '-invoiceDate' } }),
          api.get('/api/employees', { params: { limit: 200 } }),
          api.get('/api/customers', { params: { limit: 5 } }),
          api.get('/api/opportunities', { params: { limit: 5 } }),
          api.get('/api/products', { params: { limit: 100 } }).catch(() => ({ data: { data: [] } })),
        ]);

        if (!isMounted) return;

        const customerTotal = custStats.data.data?.total || 0;
        const employeeTotal = empStats.data.data?.total || 0;
        const invoiceStatuses = invStats.data.data?.byStatus || [];
        const invoiceTotalCount = invoiceStatuses.reduce((sum, item) => sum + (item.count || 0), 0);
        const pendingCount = invoiceStatuses
          .filter(item => ['draft', 'sent', 'partial', 'overdue'].includes(item._id))
          .reduce((sum, item) => sum + (item.count || 0), 0);

        const invoices = invoicesRes.data.data || [];
        const revenueChart = buildChartData(invoices);
        const currentMonth = new Date().getMonth();
        const currentRevenue = revenueChart[currentMonth]?.revenue || 0;
        const previousRevenue = revenueChart[currentMonth - 1]?.revenue || 0;
        const revenueTrend = previousRevenue ? Math.round(((currentRevenue - previousRevenue) / previousRevenue) * 100) : 0;

        const statusChart = invoiceTotalCount > 0
          ? invoiceStatuses.map(item => ({
              name: item._id.charAt(0).toUpperCase() + item._id.slice(1).replace('_', ' '),
              value: Math.round((item.count / invoiceTotalCount) * 100),
              color: item._id === 'paid' ? PALETTE.emerald : item._id === 'overdue' ? PALETTE.rose : item._id === 'sent' || item._id === 'partial' ? PALETTE.amber : PALETTE.indigo,
            }))
          : [];

        const employees = employeesRes.data.data || [];
        const activeEmployees = empStats.data.data?.active || 0;
        const employeesOnLeave = employees.filter(emp => emp.status === 'on_leave').length;
        const departments = buildDeptData(employees);

        const board = boardRes.data.data || [];
        const totalPipelineValue = board.reduce((sum, item) => sum + (item.totalValue || 0), 0);
        const closedWonCount = board.find(item => item._id === 'closed_won')?.count || 0;
        const pipelineRows = board.map(item => ({
          stage: STAGE_LABELS[item._id] || item._id,
          count: item.count || 0,
          value: item.totalValue ? Math.min(100, Math.round((item.totalValue / Math.max(1, totalPipelineValue)) * 100)) : 0,
          totalValue: item.totalValue || 0,
          color: STAGE_COLORS[item._id] || PALETTE.indigo,
        }));

        const recentCustomers = recentCustomersRes.data.data || [];
        const recentOpps = recentOppsRes.data.data || [];
        const activity = renderActivity(recentCustomers, invoices.slice(0, 3), recentOpps);

        const totalDeals = board.reduce((sum, item) => sum + (item.count || 0), 0);
        const pipelineValueText = totalPipelineValue ? `₹${(totalPipelineValue / 100000).toFixed(2)}L` : '₹0';
        const winRate = totalDeals > 0 ? Math.round((closedWonCount / totalDeals) * 100) : 0;

        const products = productsRes.data.data || [];
        const totalProducts = products.length;
        const lowStock = products.filter(p => (p.stockQuantity || 0) < 10).length;
        const totalInvValue = products.reduce((sum, p) => sum + ((p.sellingPrice || 0) * (p.stockQuantity || 0)), 0);

        const finalStats = {
          customers: customerTotal,
          employees: employeeTotal,
          activeEmployees,
          invoices: invoiceTotalCount,
          pendingInvoices: pendingCount,
          monthlyRevenue: `₹${(currentRevenue / 100000).toFixed(2)}L`,
          monthlyTrend: revenueTrend,
          totalDeals,
          pipelineValue: pipelineValueText,
          newLeads: recentCustomers.length,
          winRate,
          activeStaff: activeEmployees,
          onLeave: employeesOnLeave,
          totalProducts,
          lowStock,
          totalInvValue: `₹${(totalInvValue / 100000).toFixed(2)}L`
        };

        setStats(finalStats);
        setRevenueData(revenueChart);
        setInvoiceStatusData(statusChart);
        setDeptData(departments);
        setPipeline(pipelineRows);
        setRecentActivity(activity);

        cachedDashboardData = {
          stats: finalStats,
          revenueData: revenueChart,
          invoiceStatusData: statusChart,
          deptData: departments,
          pipeline: pipelineRows,
          recentActivity: activity
        };
        lastFetchTime = Date.now();

      } catch (err) {
        console.error('Dashboard load failed', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDashboard();
    return () => { isMounted = false; };
  }, []);

  return (
    <Box>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Welcome back ! Here is your business overview for today.
        </Typography>
      </Box>

      <Box sx={{ mb: 5 }}>
        <SectionLabel>Business Overview</SectionLabel>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} lg={3}>
            <KpiCard
              title="Total Customers"
              value={loading ? 'Loading…' : stats.customers}
              trend={stats.monthlyTrend}
              trendLabel="from last month"
              icon={<People fontSize="small" />}
              color={PALETTE.indigo}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <KpiCard
              title="Active Employees"
              value={loading ? 'Loading…' : stats.activeEmployees || stats.employees}
              trend={0}
              trendLabel="current headcount"
              icon={<Group fontSize="small" />}
              color={PALETTE.cyan}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <KpiCard
              title="Monthly Revenue"
              value={loading ? 'Loading…' : stats.monthlyRevenue}
              trend={stats.monthlyTrend}
              trendLabel={stats.monthlyTrend >= 0 ? 'above last month' : 'below last month'}
              icon={<TrendingUp fontSize="small" />}
              color={PALETTE.emerald}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <KpiCard
              title="Pending Invoices"
              value={loading ? 'Loading…' : stats.pendingInvoices}
              trend={stats.pendingInvoices > 0 ? -Math.min(stats.pendingInvoices, 20) : 0}
              trendLabel="need collection"
              icon={<Receipt fontSize="small" />}
              color={PALETTE.amber}
            />
          </Grid>
        </Grid>
      </Box>

      {['admin', 'accounts', 'manager'].includes(userRole) && (
        <Box sx={{ mb: 5 }}>
        <SectionLabel>Revenue Analytics</SectionLabel>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <SectionCard
              title="Revenue Overview"
              subtitle="Monthly revenue vs target - current year"
            >
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={revenueData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={PALETTE.indigo} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={PALETTE.indigo} stopOpacity={0}    />
                    </linearGradient>
                    <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={PALETTE.cyan} stopOpacity={0.15} />
                      <stop offset="95%" stopColor={PALETTE.cyan} stopOpacity={0}    />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false} tickLine={false}
                    tickFormatter={v => `₹${(v / 100000).toFixed(1)}L`}
                    width={52}
                  />
                  <Tooltip
                    {...tooltipStyle}
                    formatter={(v, name) => [`₹${(v / 100000).toFixed(2)}L`, name === 'revenue' ? 'Revenue' : 'Target']}
                  />
                  <Legend
                    iconType="circle" iconSize={8}
                    wrapperStyle={{ fontSize: 12, paddingTop: 16, color: '#94a3b8' }}
                    formatter={v => v === 'revenue' ? 'Actual Revenue' : 'Target'}
                  />
                  <Area type="monotone" dataKey="target"  stroke={PALETTE.cyan}   strokeWidth={1.5} strokeDasharray="4 4" fill="url(#targetGrad)" />
                  <Area type="monotone" dataKey="revenue" stroke={PALETTE.indigo} strokeWidth={2.5} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </SectionCard>
          </Grid>

          <Grid item xs={12} lg={4}>
            <SectionCard
              title="Invoice Status"
              subtitle="Distribution by payment state"
            >
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={invoiceStatusData} cx="50%" cy="50%"
                    innerRadius={52} outerRadius={78}
                    paddingAngle={3} dataKey="value"
                  >
                    {invoiceStatusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} formatter={(v, name) => [`${v}%`, name]} />
                </PieChart>
              </ResponsiveContainer>

              <Stack spacing={1} sx={{ mt: 1 }}>
                {invoiceStatusData.map(({ name, value, color }) => (
                  <Box key={name} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>{name}</Typography>
                    <Typography variant="body2" fontWeight={700}>{value}%</Typography>
                    <Box sx={{ width: 64 }}>
                      <LinearProgress
                        variant="determinate" value={value}
                        sx={{
                          height: 4, borderRadius: 2,
                          background: 'rgba(148,163,184,0.1)',
                          '& .MuiLinearProgress-bar': { background: color, borderRadius: 2 },
                        }}
                      />
                    </Box>
                  </Box>
                ))}
              </Stack>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>
      )}

      {['admin', 'sales', 'manager', 'hr'].includes(userRole) && (
        <Box sx={{ mb: 5 }}>
        <SectionLabel>Sales Performance</SectionLabel>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={7}>
            <SectionCard title="Sales Pipeline" subtitle="Deals by stage - current quarter">
              <Stack spacing={2}>
                {pipeline.map(({ stage, count, value, color }) => (
                  <Box key={stage}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                        <Typography variant="body2" fontWeight={600}>{stage}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="caption" color="text.secondary">{count} deals</Typography>
                        <Typography variant="caption" fontWeight={700} sx={{ color, minWidth: 32, textAlign: 'right' }}>
                          {value}%
                        </Typography>
                      </Box>
                    </Box>
                    <LinearProgress variant="determinate" value={value}
                      sx={{ height: 6, borderRadius: 3, background: 'rgba(47,49,45,0.04)', '& .MuiLinearProgress-bar': { background: color, borderRadius: 3 } }} />
                  </Box>
                ))}
              </Stack>
            </SectionCard>
          </Grid>

          <Grid item xs={12} lg={5}>
            <SectionCard title="Headcount by Dept" subtitle="Current active employees">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={deptData} margin={{ top: 10, right: 0, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(47,49,45,0.05)" horizontal={true} vertical={false} />
                  <XAxis dataKey="dept" tick={{ fill: '#66635E', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#66635E', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} formatter={(v) => [v, 'Employees']} />
                  <Bar dataKey="headcount" radius={[6, 6, 0, 0]} fill={PALETTE.cyan} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
              <Divider sx={{ my: 2.5, borderColor: 'divider' }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                {[
                  { label: 'Total', value: loading ? '…' : stats.employees ?? '0' },
                  { label: 'On Leave', value: loading ? '…' : stats.onLeave ?? '0'  },
                  { label: 'Active', value: loading ? '…' : stats.activeEmployees ?? '0'  },
                ].map(({ label, value }) => (
                  <Box key={label} sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" fontWeight={700} color="text.primary">{value}</Typography>
                    <Typography variant="caption" color="text.secondary">{label}</Typography>
                  </Box>
                ))}
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>
      )}

      <Box>
        <Grid container spacing={3}>
          {['admin', 'manager', 'sales'].includes(userRole) && (
            <Grid item xs={12} lg={5}>
              <SectionLabel>Operations Center</SectionLabel>
              <SectionCard title="Inventory Overview" subtitle="Live product and stock metrics">
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Inventory2 sx={{ fontSize: 40, color: PALETTE.emerald, mb: 1.5, opacity: 0.9 }} />
                  <Typography variant="h3" fontWeight={700} color={PALETTE.emerald} sx={{ mb: 0.5 }}>{stats.totalProducts ?? 0}</Typography>
                  <Typography variant="body2" color="text.secondary" mb={4}>Total Managed Products</Typography>
                </Box>
                <Divider sx={{ my: 2.5, borderColor: 'divider' }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  {[
                    { label: 'Low Stock', value: loading ? '…' : stats.lowStock ?? 0, color: PALETTE.rose },
                    { label: 'Stock Value', value: loading ? '…' : stats.totalInvValue ?? '₹0', color: PALETTE.cyan },
                  ].map(({ label, value, color }) => (
                    <Box key={label} sx={{ textAlign: 'center', width: '50%' }}>
                      <Typography variant="h5" fontWeight={700} color={color} sx={{ mb: 0.5 }}>{value}</Typography>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                    </Box>
                  ))}
                </Box>
              </SectionCard>
            </Grid>
          )}

          <Grid item xs={12} lg={['admin', 'manager', 'sales'].includes(userRole) ? 7 : 12}>
            <SectionLabel>Recent Activity</SectionLabel>
            <Card
              elevation={0}
              sx={{
                borderRadius: '12px', border: '1px solid', borderColor: 'divider',
                bgcolor: 'background.paper', height: '100%'
              }}
            >
              <CardContent sx={{ p: 0 }}>
                {recentActivity.map(({ action, time, color }, i) => (
                  <Box key={i}>
                    <Box
                      sx={{
                        display: 'flex', alignItems: 'center', gap: 2,
                        px: 3, py: 2.5,
                        '&:hover': { background: 'rgba(47,49,45,0.02)' },
                        transition: 'background 0.2s ease',
                      }}
                    >
                      <Box
                        sx={{
                          width: 8, height: 8, borderRadius: '50%',
                          background: color, flexShrink: 0
                        }}
                      />
                      <Typography variant="body2" fontWeight={500} sx={{ flex: 1, color: 'text.primary' }}>
                        {action}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, fontWeight: 500 }}>
                        {time}
                      </Typography>
                    </Box>
                    {i < recentActivity.length - 1 && (
                      <Divider sx={{ borderColor: 'divider' }} />
                    )}
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

    </Box>
  );
}
