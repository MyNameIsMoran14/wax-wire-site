import { Alert, Box, Button, CircularProgress, Fade, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { ProductCard, useProducts } from '@/entities/product'
import { useAppReadyStore } from '@/shared/lib/appReadyStore'
import { VinylRecord } from '@/shared/ui/VinylRecord'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'

// Staggered entrance: each hero element gets a growing delay so the page
// reveals top-to-bottom instead of popping in all at once. Gated on
// appReady (splash fully finished), not on this component's own mount.
function delayStyle(mounted: boolean, ms: number) {
  return { transitionDelay: mounted ? `${ms}ms` : '0ms' }
}

export function HomePage() {
  const mounted = useAppReadyStore((s) => s.ready)
  const products = useProducts({ sort: 'new' })
  const items = products.data?.pages.flatMap((page) => page.items).slice(0, 8) ?? []

  return (
    <Stack sx={{ minHeight: '100vh' }}>
      <Header />

      <Stack sx={{ alignItems: 'center', pt: 2, pb: 8, px: 3, overflow: 'visible' }}>
        <Fade in={mounted} timeout={900} style={delayStyle(mounted, 100)}>
          <Box sx={{ position: 'relative', zIndex: 1, width: { xs: 'min(100%, 440px)', md: 740 }, mt: { xs: '-140px', sm: '-190px', md: '-330px' }, mb: { xs: '-16px', md: '-32px' }, '& > svg': { width: '100%', height: 'auto' } }}>
            <VinylRecord size={740} interactive />
          </Box>
        </Fade>

        <Fade in={mounted} timeout={900} style={delayStyle(mounted, 250)}>
          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: 1100 }}
          >
            <Typography sx={{ fontWeight: 900, fontSize: { xs: 44, sm: 56, md: 96 }, color: 'primary.main', lineHeight: 1 }}>
              WAX
            </Typography>
            <Typography sx={{ fontWeight: 900, fontSize: { xs: 44, sm: 56, md: 96 }, color: 'primary.main', lineHeight: 1 }}>
              WIRE
            </Typography>
          </Stack>
        </Fade>

        <Fade in={mounted} timeout={900} style={delayStyle(mounted, 400)}>
          <Typography
            variant="body2"
            sx={{
              mt: 3,
              letterSpacing: 4,
              fontWeight: 600,
              color: 'primary.main',
              textAlign: 'center',
              whiteSpace: 'pre-line',
            }}
          >
            {'МАГАЗИН ВИНИЛОВЫХ ПЛАСТИНОК\nВ РОСТОВЕ-НА-ДОНУ'}
          </Typography>
        </Fade>

        <Fade in={mounted} timeout={900} style={delayStyle(mounted, 550)}>
          <Button
            component={RouterLink}
            to="/catalog"
            variant="contained"
            size="large"
            sx={{ mt: 3, borderRadius: 999, px: 4 }}
          >
            В каталог
          </Button>
        </Fade>
      </Stack>

      <Box component="section" aria-labelledby="home-catalog-title" sx={{ px: { xs: 3, md: 8 }, pb: 10 }}>
        <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2, mb: 4 }}>
            <Typography id="home-catalog-title" component="h2" variant="h4" sx={{ fontWeight: 700 }}>Каталог</Typography>
            <Button component={RouterLink} to="/catalog" variant="outlined" sx={{ borderRadius: 999, px: 3, alignSelf: { xs: 'flex-start', sm: 'auto' } }}>Весь каталог</Button>
          </Stack>
          {products.isPending ? (
            <Stack sx={{ alignItems: 'center', py: 6 }}><CircularProgress aria-label="Загрузка каталога" /></Stack>
          ) : products.isError ? (
            <Alert severity="error" action={<Button color="inherit" onClick={() => products.refetch()}>Повторить</Button>}>Не удалось загрузить каталог</Alert>
          ) : items.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 4 }}>В каталоге пока нет товаров</Typography>
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 2, sm: 3 }, rowGap: 4 }}>
              {items.map((product) => <ProductCard key={product.id} product={product} />)}
            </Box>
          )}
        </Box>
      </Box>

      <Footer />
    </Stack>
  )
}
