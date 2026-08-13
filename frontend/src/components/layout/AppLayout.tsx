import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import MenuIcon from '@mui/icons-material/Menu'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'

import { useAuth } from '../../context/AuthContext'
import { ITENS_NAVEGACAO } from './navegacao'

const LARGURA_DRAWER = 248

export function AppLayout() {
  const theme = useTheme()
  const ehMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [drawerAberto, setDrawerAberto] = useState(false)
  const [menuAncora, setMenuAncora] = useState<HTMLElement | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { usuario, organizacao, logout } = useAuth()

  function encerrarSessao() {
    setMenuAncora(null)
    logout()
    navigate('/login', { replace: true })
  }

  const conteudoDrawer = (
    <>
      <Toolbar sx={{ px: 2.5 }}>
        <Typography variant="h3" sx={{ color: 'primary.main', fontWeight: 700 }}>
          {organizacao?.nome ?? 'Contabilidade'}
        </Typography>
      </Toolbar>
      <Divider />
      <List component="nav" aria-label="Navegação principal" sx={{ px: 1.5, py: 2 }}>
        {ITENS_NAVEGACAO.map(({ rotulo, caminho, Icone }) => {
          const ativo = location.pathname === caminho

          return (
            <ListItemButton
              key={caminho}
              component={NavLink}
              to={caminho}
              selected={ativo}
              onClick={() => setDrawerAberto(false)}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '&:hover': { bgcolor: 'primary.dark' },
                  '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Icone fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={rotulo}
                slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: 600 } } }}
              />
            </ListItemButton>
          )
        })}
      </List>
    </>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="inherit"
        sx={{
          bgcolor: 'background.paper',
          width: { md: `calc(100% - ${LARGURA_DRAWER}px)` },
          ml: { md: `${LARGURA_DRAWER}px` },
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <IconButton
            aria-label="Abrir navegação"
            edge="start"
            onClick={() => setDrawerAberto(true)}
            sx={{ display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ flexGrow: 1 }} />

          <IconButton
            aria-label="Menu do utilizador"
            aria-haspopup="true"
            onClick={(evento) => setMenuAncora(evento.currentTarget)}
            sx={{ gap: 1, borderRadius: 1.5, px: 1 }}
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.875rem' }}>
              {usuario?.nome?.charAt(0).toUpperCase() ?? '?'}
            </Avatar>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, display: { xs: 'none', sm: 'block' } }}
            >
              {usuario?.nome}
            </Typography>
          </IconButton>
          <Menu
            anchorEl={menuAncora}
            open={Boolean(menuAncora)}
            onClose={() => setMenuAncora(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem onClick={encerrarSessao}>
              <ListItemIcon>
                <LogoutOutlinedIcon fontSize="small" />
              </ListItemIcon>
              Terminar sessão
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: LARGURA_DRAWER }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={ehMobile ? 'temporary' : 'permanent'}
          open={ehMobile ? drawerAberto : true}
          onClose={() => setDrawerAberto(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: LARGURA_DRAWER,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
            },
          }}
        >
          {conteudoDrawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${LARGURA_DRAWER}px)` },
          bgcolor: 'background.default',
          minHeight: '100vh',
        }}
      >
        <Toolbar />
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
