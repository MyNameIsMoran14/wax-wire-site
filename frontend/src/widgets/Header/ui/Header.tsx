import { resolveAssetUrl } from '@/shared/config/env'
import { FavoriteBorder, KeyboardArrowDown, ShoppingBagOutlined } from '@mui/icons-material'
import { Alert, AppBar, Avatar, Badge, Box, Button, ButtonBase, InputBase, Menu, MenuItem, Stack, Toolbar, Typography } from '@mui/material'
import { type FormEvent, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useCart } from '@/entities/cart'
import { useFavorites } from '@/entities/favorite'
import { useAuthStore } from '@/entities/user'
import { useLogout } from '@/features/auth/logout'

const NAV_LINKS = [
  { label: 'Каталог', to: '/catalog' },
  { label: 'Новинки', to: '/catalog' },
  { label: 'FAQ' },
  { label: 'Как заказать' },
] as const

export function Header() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const favoriteCount = useFavorites().data?.length ?? 0
  const cartCount = useCart().data?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : '/catalog')
  }

  const handleLogout = () => {
    setMenuAnchor(null)
    logout.mutate(undefined, { onSuccess: () => navigate('/', { replace: true }) })
  }

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        top: 0,
        zIndex: 2,
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ px: { xs: 2, md: 8 }, py: 1.5, gap: { xs: 1.5, lg: 4 }, flexWrap: { xs: 'wrap', lg: 'nowrap' } }}>
        <Typography
          component={RouterLink}
          to="/"
          variant="h6"
          sx={{ fontWeight: 900, fontSize: { xs: 16, sm: 20 }, flexShrink: 0, textDecoration: 'none', color: 'text.primary', whiteSpace: 'nowrap' }}
        >
          WAX & WIRE.
        </Typography>

        <Stack component="nav" aria-label="Основное меню" direction="row" sx={{ order: { xs: 2, lg: 0 }, width: { xs: '100%', lg: 'auto' }, flexGrow: 1, alignItems: 'center', justifyContent: { xs: 'space-between', lg: 'flex-start' }, gap: { xs: 1, lg: 3 }, flexWrap: 'wrap' }}>
          {NAV_LINKS.map((link) =>
            'to' in link ? (
              <Button key={link.label} component={RouterLink} to={link.to} color="inherit" sx={{ minWidth: 0, px: 0, fontSize: { xs: 12, sm: 14 }, whiteSpace: 'nowrap' }}>
                {link.label}
              </Button>
            ) : (
              // Plain (non-interactive) text on purpose: this page doesn't
              // exist yet. A focusable <button> with no onClick would be a
              // dead stop for keyboard/screen-reader users — worse than an
              // honest placeholder. Swap to a real nav Button once it ships.
              <Typography key={link.label} variant="body2" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: { xs: 12, sm: 14 }, whiteSpace: 'nowrap' }}>
                {link.label}
              </Typography>
            ),
          )}
        </Stack>

        <Stack direction="row" sx={{ ml: 'auto', gap: { xs: 1, sm: 2 }, alignItems: 'center', flexShrink: 0 }}>
          {/* Global quick-search: Enter takes you to the catalog with the
              query pre-filled. The catalog's own search field is for
              refining a list you're already looking at — this one is for
              jumping there from anywhere (home, product page, etc). */}
          <Stack
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{ display: { xs: 'none', xl: 'block' } }}
          >
            <InputBase
              placeholder="Поиск пластинок…"
              inputProps={{ 'aria-label': 'Поиск пластинок' }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{
                bgcolor: 'background.default',
                borderRadius: 999,
                px: 2,
                py: 0.75,
                fontSize: 14,
                width: 220,
              }}
            />
          </Stack>

          <Badge
            badgeContent={favoriteCount}
            color="primary"
            sx={{ '& .MuiBadge-badge': { right: 0, top: 2 } }}
          >
            <Button component={RouterLink} to="/favorites" color="inherit" aria-label="Избранное" sx={{ minWidth: { xs: 36, sm: 64 }, px: 1 }}>
              <FavoriteBorder sx={{ display: { xs: 'block', sm: 'none' } }} />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Избранное</Box>
            </Button>
          </Badge>

          <Badge
            badgeContent={cartCount}
            color="primary"
            sx={{ '& .MuiBadge-badge': { right: 0, top: 2 } }}
          >
            <Button component={RouterLink} to="/cart" color="inherit" aria-label="Корзина" sx={{ minWidth: { xs: 36, sm: 64 }, px: 1 }}>
              <ShoppingBagOutlined sx={{ display: { xs: 'block', sm: 'none' } }} />
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Корзина</Box>
            </Button>
          </Badge>

          {user ? (
            <>
              <ButtonBase
                aria-label="Меню аккаунта"
                aria-haspopup="menu"
                aria-expanded={menuAnchor !== null}
                disabled={logout.isPending}
                onClick={(e) => setMenuAnchor(e.currentTarget)}
                sx={{
                  alignItems: 'center',
                  gap: 1,
                  '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3 },
                  borderRadius: 999,
                  pl: 0.5,
                  pr: 1.25,
                  py: 0.5,
                  transition: 'background-color 300ms ease',
                  '&:hover': { bgcolor: 'background.default' },
                }}
              >
                <Avatar
                  src={resolveAssetUrl(user.avatar_url ?? null) ?? undefined}
                  alt={user.name}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'primary.main',
                    fontSize: 14,
                    fontWeight: 700,
                    border: '2px solid',
                    borderColor: 'background.paper',
                    boxShadow: '0 0 0 1px rgba(140,47,39,0.25)',
                  }}
                >
                  {user.name.trim().charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="body2" sx={{ display: { xs: 'none', xl: 'block' }, fontWeight: 500, maxWidth: 120 }} noWrap>
                  {user.name}
                </Typography>
                <KeyboardArrowDown
                  fontSize="small"
                  sx={{
                    display: { xs: 'none', sm: 'block' },
                    color: 'text.secondary',
                    transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                    transform: menuAnchor ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                />
              </ButtonBase>
              <Menu
                anchorEl={menuAnchor}
                open={menuAnchor !== null}
                onClose={() => setMenuAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                  paper: {
                    sx: {
                      mt: 1.5,
                      minWidth: 180,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: 'divider',
                      boxShadow: '0 16px 40px rgba(23,20,15,0.18)',
                    },
                  },
                  list: { sx: { p: 1 } },
                }}
              >
                <MenuItem
                  component={RouterLink}
                  to="/orders"
                  onClick={() => setMenuAnchor(null)}
                  sx={{
                    borderRadius: 1.5,
                    fontWeight: 500,
                    transition: 'background-color 300ms ease, color 300ms ease',
                    '&:hover': { bgcolor: 'rgba(140,47,39,0.08)', color: '#8C2F27' },
                  }}
                >
                  Мои заказы
                </MenuItem>
                <MenuItem
                  component={RouterLink}
                  to="/profile"
                  onClick={() => setMenuAnchor(null)}
                  sx={{
                    borderRadius: 1.5,
                    fontWeight: 500,
                    transition: 'background-color 300ms ease, color 300ms ease',
                    '&:hover': { bgcolor: 'rgba(140,47,39,0.08)', color: '#8C2F27' },
                  }}
                >
                  Профиль
                </MenuItem>
                {user.role === 'admin' && (
                  <MenuItem
                    component={RouterLink}
                    to="/admin"
                    onClick={() => setMenuAnchor(null)}
                    sx={{
                      borderRadius: 1.5,
                      fontWeight: 500,
                      transition: 'background-color 300ms ease, color 300ms ease',
                      '&:hover': { bgcolor: 'rgba(140,47,39,0.08)', color: '#8C2F27' },
                    }}
                  >
                    Админ-панель
                  </MenuItem>
                )}
                <MenuItem
                  onClick={handleLogout}
                  disabled={logout.isPending}
                  sx={{
                    borderRadius: 1.5,
                    fontWeight: 500,
                    transition: 'background-color 300ms ease, color 300ms ease',
                    '&:hover': { bgcolor: 'rgba(140,47,39,0.08)', color: '#8C2F27' },
                  }}
                >
                  Выйти
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button component={RouterLink} to="/login" variant="outlined" sx={{ borderRadius: 999, minWidth: { xs: 56, sm: 64 }, px: { xs: 1.5, sm: 2 }, fontSize: { xs: 12, sm: 14 } }}>
              Войти
            </Button>
          )}
        </Stack>
      </Toolbar>
      {logout.isError && (
        <Alert severity="error" onClose={() => logout.reset()} action={<Button color="inherit" onClick={handleLogout} disabled={logout.isPending}>Повторить</Button>}>
          Не удалось завершить сеанс. Проверьте соединение и повторите выход.
        </Alert>
      )}
    </AppBar>
  )
}
