import { useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, MenuItem, TextField } from '@mui/material';
import { Assessment, Download, Description, TableChart, InsertChart } from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import api from '../../services/api';
import { SectionLabel, KpiCard, SectionCard, PALETTE } from '../../components/SharedComponents';

export default function Reports() {
  const { enqueueSnackbar } = useSnackbar();
  const [reportType, setReportType] = useState('sales');
  const [format, setFormat] = useState('csv');

  const downloadReport = async (overrideType, overrideFormat) => {
    const t = overrideType || reportType;
    const f = overrideFormat || format;
    try {
      enqueueSnackbar(`Generating ${t} report, please wait...`, { variant: 'info' });

      const res = await api.get(`/api/reports/${t}?format=${f}`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${t}_report.${f}`;
      a.click();
      URL.revokeObjectURL(url);
      enqueueSnackbar('Report downloaded successfully!', { variant: 'success' });
    } catch (e) {
      console.error('Report export failed', e);
      enqueueSnackbar('Report generation failed. Please verify your selection and try again.', { variant: 'error' });
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: -0.5 }}>Reports & Analytics</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Export customer, sales, billing, and employee data.</Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Analytics Hub</SectionLabel>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Available Reports"
              value="4"
              icon={<InsertChart fontSize="small" />}
              color={PALETTE.indigo}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="Export Formats"
              value="3"
              icon={<Download fontSize="small" />}
              color={PALETTE.emerald}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <KpiCard
              title="System Modules"
              value="8"
              icon={<Assessment fontSize="small" />}
              color={PALETTE.cyan}
            />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 4 }}>
        <SectionLabel>Data Export & Templates</SectionLabel>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <SectionCard title="Export Center" subtitle="Download structured data across modules">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField select fullWidth label="Report Type" value={reportType} onChange={e => setReportType(e.target.value)}>
                  <MenuItem value="sales">Sales Pipeline & Orders</MenuItem>
                  <MenuItem value="customers">Customers List</MenuItem>
                  <MenuItem value="billing">Invoices & Tax Summary</MenuItem>
                  <MenuItem value="employees">Employee Directory</MenuItem>
                </TextField>

                <TextField select fullWidth label="File Format" value={format} onChange={e => setFormat(e.target.value)}>
                  <MenuItem value="csv">CSV Spreadsheet</MenuItem>
                  <MenuItem value="xlsx">Excel (XLSX)</MenuItem>
                  <MenuItem value="pdf">PDF Report</MenuItem>
                </TextField>

                <Button variant="contained" size="large" startIcon={<Download />} onClick={downloadReport}
                  sx={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', py: 1.5 }}>
                  Export Data
                </Button>
              </Box>
            </SectionCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <SectionCard title="Common Reports" subtitle="Popular reporting templates">
              <Grid container spacing={2}>
            {[
              { title: 'GST Report', type: 'billing', desc: 'Summary of CGST, SGST, IGST calculations for tax filing', icon: <Description /> },
              { title: 'Sales Performance', type: 'sales', desc: 'Pipeline velocity, conversion rate, and target tracking', icon: <Assessment /> },
              { title: 'Attendance Logs', type: 'employees', desc: 'Daily punch records, work hours and leave stats', icon: <TableChart /> }
            ].map(r => (
              <Grid item xs={12} key={r.title}>
                <Card className="glass-card" elevation={0} onClick={() => downloadReport(r.type, 'csv')} 
                  sx={{ cursor: 'pointer', transition: '0.2s', '&:hover': { transform: 'translateY(-2px)', borderColor: 'primary.main' } }}>
                  <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'rgba(99,102,241,0.1)', color: 'primary.main' }}>{r.icon}</Box>
                    <Box>
                      <Typography fontWeight={700}>{r.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{r.desc}</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
