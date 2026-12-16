import { Alert, Box, Button, CircularProgress, MenuItem, Select, type SelectChangeEvent, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { ProductCard, useGenres, useProducts } from '@/entities/product'
import type { ProductsFilters, SortOption } from '@/entities/product'
import { Reveal } from '@/shared/ui/Reveal'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'
import { useCatalogFilters } from '../model/useCatalogFilters'
import { CatalogFilters } from './CatalogFilters'

const SORT_LABELS: Record<SortOption, string> = {
  new: 'Сначала новые',
  price_asc: 'Сначала дешёвые',
  price_desc: 'Сначала дорогие',
}

export function CatalogPage({ newOnly = false }: { newOnly?: boolean }) {
  const { filters, setFilter, reset } = useCatalogFilters()
  const genres = useGenres()

  const productsFilters: ProductsFilters = {
    q: filters.q || undefined,
    type: filters.type === 'all' ? undefined : filters.type,
    genre: filters.genre ? Number(filters.genre) : undefined,
    price_min: filters.priceMin || undefined,
    price_max: filters.priceMax || undefined,
    sort: filters.sort,
    new: newOnly ? 1 : undefined,
  }
  const products = useProducts(productsFilters)
  const items = products.data?.pages.flatMap((page) => page.items) ?? []
  const total = products.data?.pages[0]?.total ?? 0

  return (
    <Stack sx={{ minHeight: '100vh' }}>
      <Header />

      <Stack sx={{ px: { xs: 3, md: 8 }, py: 6 }}>
        <Reveal>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'baseline' }, gap: 2, mb: 4 }}>
            <Stack spacing={1}>
              <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>{newOnly ? 'Новинки' : 'Каталог'}</Typography>
              {newOnly && <Typography color="text.secondary">Товары, добавленные за последние 30 дней</Typography>}
            </Stack>
            <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {total} товаров
              </Typography>
              <Select
                size="small"
                inputProps={{ 'aria-label': 'Сортировка товаров' }}
                value={filters.sort}
                onChange={(e: SelectChangeEvent) => setFilter('sort', e.target.value as SortOption)}
                sx={{ minWidth: 180 }}
              >
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                  <MenuItem key={option} value={option}>
                    {SORT_LABELS[option]}
                  </MenuItem>
                ))}
              </Select>
            </Stack>
          </Stack>
        </Reveal>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 4, md: 6 }}>
          <CatalogFilters filters={filters} genres={genres.data ?? []} onFilterChange={setFilter} onReset={reset} />

          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            {products.isLoading ? (
              <Stack sx={{ alignItems: 'center', py: 10 }}>
                <CircularProgress />
              </Stack>
            ) : products.isError ? (
              <Alert severity="error">Не удалось загрузить каталог</Alert>
            ) : items.length === 0 ? (
              <Stack sx={{ alignItems: 'center', py: 10 }}>
                <Typography sx={{ fontWeight: 600 }}>{newOnly ? 'Новинки не найдены' : 'Ничего не найдено'}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Попробуйте изменить фильтры или сбросить их.
                </Typography>
                {newOnly && <Button component={RouterLink} to="/catalog" variant="outlined" sx={{ mt: 3, borderRadius: 999, px: 3 }}>Весь каталог</Button>}
              </Stack>
            ) : (
              <>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
                    columnGap: { xs: 2, sm: 3 },
                    rowGap: 5,
                    alignContent: 'start',
                  }}
                >
                  {items.map((product, i) => (
                    <Reveal key={product.id} delay={(i % 4) * 80}>
                      <ProductCard product={product} />
                    </Reveal>
                  ))}
                </Box>

                {products.hasNextPage && (
                  <Stack sx={{ alignItems: 'center', mt: 6 }}>
                    <Button
                      variant="outlined"
                      onClick={() => products.fetchNextPage()}
                      loading={products.isFetchingNextPage}
                      sx={{ borderRadius: 999, px: 4 }}
                    >
                      Показать ещё
                    </Button>
                  </Stack>
                )}
              </>
            )}
          </Box>
        </Stack>
      </Stack>

      <Footer />
    </Stack>
  )
}
