import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Drawer, AppBar, Toolbar, IconButton, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, Avatar, Badge, Menu, MenuItem,
  Divider, Tooltip, Chip, InputBase, Button, Paper, ClickAwayListener, MenuList
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Dashboard, People, TrendingUp, Receipt, Group, Inventory2,
  Assessment, Settings, Notifications, Logout, Menu as MenuIcon,
  ChevronLeft, Business, Search as SearchIcon, Add
} from '@mui/icons-material';
import { logout } from '../redux/slices/authSlice';
import { markAllRead, markAsRead } from '../redux/slices/notificationSlice';

const DRAWER_WIDTH = 260;

const NAV_ITEMS = [
  { label: 'Dashboard',  icon: <Dashboard />,   path: '/dashboard', roles: ['admin', 'sales', 'hr', 'accounts', 'manager'] },
  { label: 'Customers',  icon: <People />,      path: '/customers', roles: ['admin', 'sales', 'accounts', 'manager'] },
  { label: 'Sales',      icon: <TrendingUp />,  path: '/sales',     roles: ['admin', 'sales', 'manager'] },
  { label: 'Billing',    icon: <Receipt />,     path: '/billing',   roles: ['admin', 'accounts', 'sales'] },
  { label: 'HR',         icon: <Group />,       path: '/hr',        roles: ['admin', 'hr'] },
  { label: 'Inventory',  icon: <Inventory2 />,  path: '/inventory', roles: ['admin', 'manager', 'sales'] },
  { label: 'Reports',    icon: <Assessment />,  path: '/reports',   roles: ['admin', 'manager', 'accounts', 'hr', 'sales'] },
  { label: 'Settings',   icon: <Settings />,    path: '/settings',  roles: ['admin', 'manager'] },
];

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) {
      return <div style={{ padding: 40, color: 'red' }}><h1>AppLayout Crash</h1><pre>{this.state.error?.toString()}</pre></div>;
    }
    return this.props.children;
  }
}

export default function AppLayout() {
  const [open, setOpen]           = useState(true);
  const [anchorEl, setAnchorEl]   = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [quickAddAnchor, setQuickAddAnchor] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const location   = useLocation();
  const { user }   = useSelector(s => s.auth);
  const { items: notifications, unreadCount } = useSelector(s => s.notifications);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const currentPath = '/' + location.pathname.split('/')[1];
  const userRole = user?.role || 'admin'; // fallback to admin if not found

  const filteredNavItems = NAV_ITEMS.filter(item => !item.roles || item.roles.includes(userRole));
  const searchResults = filteredNavItems.filter(i => i.label.toLowerCase().includes(searchQuery.toLowerCase()));

  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <ErrorBoundary>
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {}
      <AppBar position="fixed" elevation={0} sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar sx={{ gap: 1 }}>
          <IconButton color="inherit" onClick={() => setOpen(!open)} edge="start">
            {open ? <ChevronLeft /> : <MenuIcon />}
          </IconButton>

          <Box sx={{ 
            bgcolor: isDark ? '#FFFFFF' : 'transparent', 
            borderRadius: 1, 
            p: isDark ? 0.5 : 0, 
            mr: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Box component="img" src="/logo.jpg" alt="CRM Logo" sx={{ 
              height: isDark ? 28 : 32, 
              objectFit: 'contain', 
              mixBlendMode: isDark ? 'normal' : 'multiply',
            }} />
          </Box>
          <Typography variant="h6" fontWeight={700} sx={{ display: { xs: 'none', sm: 'block' } }}>
            <span className="gradient-text">CRM</span>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1, fontWeight: 600 }}>
              Enterprise
            </Typography>
          </Typography>

          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', px: 2 }}>
            <ClickAwayListener onClickAway={() => setSearchFocused(false)}>
              <Box sx={{ position: 'relative', display: { xs: 'none', md: 'block' }, width: '100%', maxWidth: 400 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', background: '#F6F4EF', borderRadius: 2, px: 2, py: 0.5, border: '1px solid #D8D2C8' }}>
                  <SearchIcon sx={{ color: '#66635E', fontSize: 20, mr: 1 }} />
                  <InputBase 
                    placeholder="Search modules..." 
                    sx={{ ml: 1, flex: 1, fontSize: 14, color: '#2F312D' }} 
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setSearchFocused(true); }}
                    onFocus={() => setSearchFocused(true)}
                  />
                </Box>
                {searchFocused && searchQuery && (
                  <Paper sx={{ position: 'absolute', top: '100%', left: 0, right: 0, mt: 1, py: 1, boxShadow: '0 8px 30px rgba(0,0,0,0.1)', zIndex: 10, borderRadius: 2 }}>
                    <MenuList>
                      {searchResults.length > 0 ? (
                        searchResults.map(item => (
                          <MenuItem key={item.path} onClick={() => { navigate(item.path); setSearchFocused(false); setSearchQuery(''); }}>
                            <ListItemIcon sx={{ minWidth: 32 }}>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14 }} />
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled><ListItemText primary="No results found" primaryTypographyProps={{ fontSize: 14 }} /></MenuItem>
                      )}
                    </MenuList>
                  </Paper>
                )}
              </Box>
            </ClickAwayListener>
          </Box>

          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<Add />} 
            onClick={(e) => setQuickAddAnchor(e.currentTarget)}
            sx={{ display: { xs: 'none', md: 'flex' }, mr: 2, boxShadow: 'none' }}
          >
            Quick Add
          </Button>
          <Menu anchorEl={quickAddAnchor} open={Boolean(quickAddAnchor)} onClose={() => setQuickAddAnchor(null)} PaperProps={{ sx: { width: 200, mt: 1, borderRadius: 2 } }}>
            <MenuItem onClick={() => { navigate('/customers'); setQuickAddAnchor(null); }}><ListItemIcon><People fontSize="small"/></ListItemIcon>New Customer</MenuItem>
            <MenuItem onClick={() => { navigate('/sales'); setQuickAddAnchor(null); }}><ListItemIcon><TrendingUp fontSize="small"/></ListItemIcon>New Deal</MenuItem>
            <MenuItem onClick={() => { navigate('/billing'); setQuickAddAnchor(null); }}><ListItemIcon><Receipt fontSize="small"/></ListItemIcon>Create Invoice</MenuItem>
            <Divider />
            <MenuItem onClick={() => { navigate('/hr'); setQuickAddAnchor(null); }}><ListItemIcon><Group fontSize="small"/></ListItemIcon>Add Employee</MenuItem>
          </Menu>

          {}
          <Tooltip title="Notifications">
            <IconButton color="inherit" onClick={(e) => setNotifAnchor(e.currentTarget)}>
              <Badge badgeContent={unreadCount} color="error">
                <Notifications />
              </Badge>
            </IconButton>
          </Tooltip>
          <Menu anchorEl={notifAnchor} open={Boolean(notifAnchor)} onClose={() => setNotifAnchor(null)}
            PaperProps={{ sx: { width: 360, maxHeight: 480 } }}>
            <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography fontWeight={700}>Notifications</Typography>
              <Typography variant="caption" color="primary" sx={{ cursor: 'pointer' }}
                onClick={() => dispatch(markAllRead())}>Mark all read</Typography>
            </Box>
            <Divider />
            {notifications.slice(0, 8).map((n, i) => (
              <MenuItem key={i} onClick={() => dispatch(markAsRead(i))} sx={{ whiteSpace: 'normal', py: 1.5, opacity: n.isRead ? 0.6 : 1, display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                {!n.isRead && (
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main', mt: 0.75, flexShrink: 0 }} />
                )}
                <Box sx={{ ml: n.isRead ? 2.5 : 0 }}>
                  <Typography variant="body2" fontWeight={600}>{n.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{n.message}</Typography>
                </Box>
              </MenuItem>
            ))}
            {!notifications.length && <MenuItem disabled><Typography variant="body2" color="text.secondary">No notifications</Typography></MenuItem>}
          </Menu>

          {}
          <Tooltip title={user?.name}>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
              <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
          </Tooltip>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography fontWeight={700}>{user?.name}</Typography>
              <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
              <Box mt={0.5}><Chip label={user?.role} size="small" color="primary" /></Box>
            </Box>
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <Logout fontSize="small" sx={{ mr: 1 }} /> Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {}
      <Drawer variant="persistent" open={open}
        sx={{ width: open ? DRAWER_WIDTH : 0, flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', pt: 8 } }}>
        <List sx={{ px: 1.5 }}>
          {filteredNavItems.map((item) => {
            const active = currentPath === item.path;
            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton 
                  selected={active}
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.label}
                    primaryTypographyProps={{ fontWeight: active ? 600 : 500, fontSize: 14 }} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Drawer>

      {}
      <Box component="main" sx={{ flexGrow: 1, p: 4, pt: 11, minHeight: '100vh', width: '100%',
        transition: 'all 0.25s ease' }}>
        <div className="page-enter">
          <Outlet />
        </div>
      </Box>
    </Box>
    </ErrorBoundary>
  );
}
