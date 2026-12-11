import { Delete, ShoppingCartOutlined } from '@mui/icons-material'
import { Alert, Box, Button, CircularProgress, IconButton, Stack, TextField, Typography } from '@mui/material'
import { type FormEvent, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useCart, useRemoveFromCart, useSetCartQuantity } from '@/entities/cart'
import { useCreateOrder } from '@/entities/order'
import { ApiError } from '@/shared/api/ApiError'
import { resolveAssetUrl } from '@/shared/config/env'
import { Reveal } from '@/shared/ui/Reveal'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'

function formatMoney(value: number | string): string {
  return Number(value).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function CartPage() {
  const navigate = useNavigate()
  const cart = useCart()
  const setQuantity = useSetCartQuantity()
  const removeItem = useRemoveFromCart()
  const createOrder = useCreateOrder()

  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault()
    createOrder.mutate(
      { address, phone, comment: comment.trim() === '' ? undefined : comment },
      { onSuccess: () => navigate('/orders') },
    )
  }

  const checkoutError = createOrder.error instanceof ApiError ? createOrder.error.message : null

  return (
    <Stack sx={{ minHeight: '100vh' }}>
      <Header />

      <Reveal>
        <Stack spacing={4} sx={{ px: { xs: 3, md: 8 }, py: 6 }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Корзина
          </Typography>

          {cart.isLoading ? (
            <Stack sx={{ alignItems: 'center', py: 10 }}>
              <CircularProgress />
            </Stack>
          ) : cart.isError ? (
            <Alert severity="error">Не удалось загрузить корзину</Alert>
          ) : cart.data && cart.data.items.length > 0 ? (
            <Stack spacing={3} sx={{ maxWidth: 640 }}>
              <Stack spacing={2}>
                {cart.data.items.map(({ product, quantity }) => (
                  <Box key={product.id} sx={{ display: 'grid', gridTemplateColumns: { xs: '64px minmax(0, 1fr) 32px', sm: '64px minmax(0, 1fr) auto auto 32px' }, alignItems: 'center', gap: 2 }}>
                    <Box
                      component={RouterLink}
                      to={`/catalog/${product.id}`}
                      sx={{
                        width: 64,
                        height: 64,
                        flexShrink: 0,
                        borderRadius: 1,
                        bgcolor: 'divider',
                        backgroundImage: product.cover_url ? `url(${resolveAssetUrl(product.cover_url)})` : undefined,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    />
                    <Stack sx={{ minWidth: 0 }}>
                      <Typography
                        component={RouterLink}
                        to={`/catalog/${product.id}`}
                        sx={{ fontWeight: 600, color: 'inherit', textDecoration: 'none', overflowWrap: 'anywhere' }}
                      >
                        {product.artist} — {product.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatMoney(product.price)} ₽
                      </Typography>
                    </Stack>

                    <Box sx={{ display: { xs: 'flex', sm: 'contents' }, gridColumn: '1 / -1', gridRow: 2, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                        <IconButton
                          size="small"
                          disabled={quantity <= 1 || setQuantity.isPending}
                          onClick={() => setQuantity.mutate({ productId: product.id, quantity: quantity - 1 })}
                          aria-label="Уменьшить количество"
                        >
                          −
                        </IconButton>
                        <Typography sx={{ minWidth: 20, textAlign: 'center' }}>{quantity}</Typography>
                        <IconButton
                          size="small"
                          disabled={quantity >= product.stock || setQuantity.isPending}
                          onClick={() => setQuantity.mutate({ productId: product.id, quantity: quantity + 1 })}
                          aria-label="Увеличить количество"
                        >
                          +
                        </IconButton>
                      </Stack>

                      <Typography sx={{ textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {formatMoney(Number(product.price) * quantity)} ₽
                      </Typography>

                    </Box>

                    <IconButton size="small" onClick={() => removeItem.mutate(product.id)} aria-label="Убрать из корзины" sx={{ gridColumn: { xs: 3, sm: 5 }, gridRow: 1 }}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Stack>

              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'baseline', pt: 2, borderTop: '1px solid', borderColor: 'divider' }}
              >
                <Typography variant="h6">Итого</Typography>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {formatMoney(cart.data.total)} ₽
                </Typography>
              </Stack>

              <Stack component="form" onSubmit={handleCheckout} spacing={2} sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Оформление заказа
                </Typography>

                {checkoutError && <Alert severity="error">{checkoutError}</Alert>}

                <TextField
                  label="Адрес доставки"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  fullWidth
                />
                <TextField label="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} required fullWidth />
                <TextField
                  label="Комментарий"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  multiline
                  minRows={2}
                  fullWidth
                />

                <Button
                  type="submit"
                  variant="contained"
                  loading={createOrder.isPending}
                  sx={{ borderRadius: 999, alignSelf: 'flex-start', px: 4 }}
                >
                  Оформить заказ
                </Button>
              </Stack>
            </Stack>
          ) : (
            <Stack sx={{ alignItems: 'center', justifyContent: 'center', minHeight: '40vh', textAlign: 'center' }} spacing={1.5}>
              <ShoppingCartOutlined sx={{ fontSize: 40, color: 'divider' }} />
              <Typography sx={{ fontWeight: 600 }}>Корзина пуста</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320 }}>
                Загляните в каталог и добавьте что-нибудь — товары появятся здесь.
              </Typography>
              <Button component={RouterLink} to="/catalog" variant="outlined" sx={{ mt: 1, borderRadius: 999 }}>
                В каталог
              </Button>
            </Stack>
          )}
        </Stack>
      </Reveal>

      <Footer />
    </Stack>
  )
}
