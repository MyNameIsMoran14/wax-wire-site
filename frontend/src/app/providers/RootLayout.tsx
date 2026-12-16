import { keyframes } from '@emotion/react'
import { Box } from '@mui/material'
import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`

function routeGroup(pathname: string): string {
  if (pathname === '/login' || pathname === '/register') return 'auth'
  if (pathname === '/new') return 'new'
  if (pathname === '/faq' || pathname === '/how-to-order') return 'help'
  if (pathname.startsWith('/catalog')) return 'catalog'
  if (pathname.startsWith('/admin')) return 'admin'
  if (pathname === '/cart') return 'cart'
  if (pathname === '/favorites') return 'favorites'
  if (pathname.startsWith('/orders')) return 'orders'
  return 'home'
}

export function RootLayout() {
  const location = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <Box key={routeGroup(location.pathname)} sx={{ animation: `${fadeIn} 600ms cubic-bezier(0.22, 1, 0.36, 1)` }}>
      <Outlet />
    </Box>
  )
}
