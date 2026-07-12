import { Typography, Card, CardContent, Box, Chip } from '@mui/material';
import { ArrowUpward, ArrowDownward } from '@mui/icons-material';

export const PALETTE = {
  indigo:  '#E2725B', // Re-mapped to Terracotta
  cyan:    '#738598', // Re-mapped to Slate Blue
  emerald: '#8F9779', // Re-mapped to Sage
  amber:   '#BD9B78', // Re-mapped to Clay
  rose:    '#C75742', // Re-mapped to Dark Terracotta
  purple:  '#C38D9E', // Re-mapped to Dusty Rose
};

export function SectionLabel({ children }) {
  return (
    <Typography
      variant="overline"
      sx={{
        fontSize: 11,
        fontWeight: 800,
        letterSpacing: 1.8,
        color: 'text.disabled',
        display: 'block',
        mb: 1.5,
      }}
    >
      {children}
    </Typography>
  );
}

export function KpiCard({ title, value, subtitle, icon, color, trend, trendLabel }) {
  const up = trend >= 0;
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: '12px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        transition: 'all 0.2s ease',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 30px rgba(47, 49, 45, 0.04)' },
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box
          sx={{
            width: 36, height: 36, borderRadius: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `${color}15`, border: `1px solid ${color}25`,
            color, mb: 1
          }}
        >
          {icon}
        </Box>
        
        <Box>
          <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ mb: 0.5, letterSpacing: '0.02em' }}>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={700} color="text.primary" sx={{ lineHeight: 1.2 }}>
            {value}
          </Typography>
        </Box>

        <Box sx={{ mt: 'auto', pt: 2, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          {trend !== undefined && (
            <Chip
              size="small"
              icon={up ? <ArrowUpward sx={{ fontSize: '14px !important' }} /> : <ArrowDownward sx={{ fontSize: '14px !important' }} />}
              label={`${Math.abs(trend)}%`}
              sx={{
                height: 24, fontSize: 12, fontWeight: 600,
                background: up ? 'rgba(108, 143, 94, 0.12)' : 'rgba(184, 92, 75, 0.12)',
                color: up ? '#6C8F5E' : '#B85C4B',
                border: 'none',
                '& .MuiChip-icon': { color: 'inherit', ml: '6px' },
              }}
            />
          )}
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {trendLabel || subtitle}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export function SectionCard({ title, subtitle, children, action, sx = {} }) {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        height: '100%',
        ...sx
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Box>
            <Typography variant="h6" fontWeight={700}>{title}</Typography>
            {subtitle && (
              <Typography variant="caption" color="text.disabled">{subtitle}</Typography>
            )}
          </Box>
          {action}
        </Box>
        {children}
      </CardContent>
    </Card>
  );
}
