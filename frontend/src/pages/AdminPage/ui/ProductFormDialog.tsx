import { Add, ArrowDownward, ArrowUpward, DeleteOutlined } from '@mui/icons-material'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  IconButton,
  Typography,
  Stack,
  TextField,
} from '@mui/material'
import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react'
import { ApiError } from '@/shared/api/ApiError'
import { resolveAssetUrl } from '@/shared/config/env'
import { useUploadProductImage } from '../model/useAdminProducts'
import {
  EMPTY_PRODUCT_FORM,
  productToFormValues,
  type AdminProduct,
  type Genre,
  type ProductFormValues,
} from '../model/types'

const TYPE_OPTIONS: { value: ProductFormValues['type']; label: string }[] = [
  { value: 'vinyl', label: 'Винил' },
  { value: 'cd', label: 'CD' },
  { value: 'equipment', label: 'Оборудование' },
]

interface ProductFormDialogProps {
  open: boolean
  product: AdminProduct | null
  genres: Genre[]
  submitting: boolean
  error: string | null
  onClose: () => void
  onSubmit: (values: ProductFormValues) => void
}

export function ProductFormDialog({ open, product, genres, submitting, error, onClose, onSubmit }: ProductFormDialogProps) {
  const [values, setValues] = useState<ProductFormValues>(EMPTY_PRODUCT_FORM)
  const [trackError, setTrackError] = useState<string | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const uploadImage = useUploadProductImage()

  useEffect(() => {
    if (open) {
      setValues(product ? productToFormValues(product) : EMPTY_PRODUCT_FORM)
      setCoverUrl(product?.cover_url ?? null)
      setTrackError(null)
      uploadImage.reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product])

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (values.type !== 'equipment' && values.tracklist.some((track) => {
      const [minutes, seconds] = track.duration.split(':').map(Number)
      return !track.title.trim() || track.title.trim().length > 200
        || !/^\d{1,4}:[0-5]\d$/.test(track.duration)
        || minutes * 60 + seconds < 1 || minutes * 60 + seconds > 86399
    })) {
      setTrackError('У каждого трека должны быть название и длительность в формате м:сс, например 3:45')
      return
    }
    setTrackError(null)
    onSubmit(values)
  }

  const moveTrack = (index: number, offset: number) => {
    setValues((current) => {
      const tracklist = [...current.tracklist]
      const target = index + offset
      const moved = tracklist[index]
      tracklist[index] = tracklist[target]
      tracklist[target] = moved
      return { ...current, tracklist }
    })
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !product) return
    uploadImage.mutate(
      { id: product.id, file },
      { onSuccess: (updated) => setCoverUrl(updated.cover_url) },
    )
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            boxShadow: '0 24px 60px rgba(23,20,15,0.2)',
          },
        },
      }}
    >
      <Stack
        component="form"
        onSubmit={handleSubmit}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{product ? 'Редактировать товар' : 'Новый товар'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}

            {product && (
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 3,
                    bgcolor: 'divider',
                    backgroundImage: coverUrl ? `url(${resolveAssetUrl(coverUrl)})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                <Button
                  component="label"
                  variant="outlined"
                  size="small"
                  loading={uploadImage.isPending}
                  sx={{ borderRadius: 999 }}
                >
                  Загрузить обложку
                  <input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
                </Button>
              </Stack>
            )}
            {uploadImage.isError && (
              <Alert severity="error">
                {uploadImage.error instanceof ApiError ? uploadImage.error.message : 'Не удалось загрузить обложку'}
              </Alert>
            )}

            <TextField label="Название" value={values.title} onChange={(e) => set('title', e.target.value)} required fullWidth />
            <TextField label="Исполнитель / бренд" value={values.artist} onChange={(e) => set('artist', e.target.value)} required fullWidth />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                label="Тип"
                value={values.type}
                onChange={(e) => set('type', e.target.value as ProductFormValues['type'])}
                fullWidth
              >
                {TYPE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Жанр"
                value={values.genreId}
                onChange={(e) => set('genreId', e.target.value)}
                fullWidth
              >
                <MenuItem value="">Без жанра</MenuItem>
                {genres.map((genre) => (
                  <MenuItem key={genre.id} value={String(genre.id)}>
                    {genre.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Цена, ₽" value={values.price} onChange={(e) => set('price', e.target.value)} required fullWidth />
              <TextField
                label="Остаток"
                type="number"
                value={values.stock}
                onChange={(e) => set('stock', e.target.value)}
                required
                fullWidth
              />
              <TextField label="Год" type="number" value={values.year} onChange={(e) => set('year', e.target.value)} fullWidth />
            </Stack>

            <TextField
              label="Описание"
              value={values.description}
              onChange={(e) => set('description', e.target.value)}
              multiline
              minRows={3}
              fullWidth
            />
            {values.type !== 'equipment' && (
              <Stack spacing={2} sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 3 }}>
                <Typography component="h2" variant="h6" sx={{ fontWeight: 600 }}>Треклист</Typography>
                <Typography variant="body2" color="text.secondary">
                  Порядок треков будет таким же в карточке товара. Длительность — минуты и секунды.
                </Typography>
                {trackError && <Alert severity="error">{trackError}</Alert>}
                {values.tracklist.length === 0 && <Typography color="text.secondary">Треки пока не добавлены</Typography>}
                {values.tracklist.map((track, index) => (
                  <Stack key={index} spacing={1} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2.5 }}>
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">Трек {index + 1}</Typography>
                      <Stack direction="row">
                        <IconButton size="small" aria-label={`Поднять трек ${index + 1}`} disabled={submitting || index === 0} onClick={() => moveTrack(index, -1)}><ArrowUpward fontSize="small" /></IconButton>
                        <IconButton size="small" aria-label={`Опустить трек ${index + 1}`} disabled={submitting || index === values.tracklist.length - 1} onClick={() => moveTrack(index, 1)}><ArrowDownward fontSize="small" /></IconButton>
                        <IconButton size="small" color="primary" aria-label={`Удалить трек ${index + 1}`} disabled={submitting} onClick={() => set('tracklist', values.tracklist.filter((_, i) => i !== index))}><DeleteOutlined fontSize="small" /></IconButton>
                      </Stack>
                    </Stack>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                      <TextField label="Название трека" value={track.title} required fullWidth disabled={submitting} slotProps={{ htmlInput: { maxLength: 200 } }} onChange={(e) => set('tracklist', values.tracklist.map((item, i) => i === index ? { ...item, title: e.target.value } : item))} />
                      <TextField label="Длительность" placeholder="3:45" value={track.duration} required disabled={submitting} sx={{ width: { xs: '100%', sm: 140 }, flexShrink: 0 }} slotProps={{ htmlInput: { pattern: '[0-9]{1,4}:[0-5][0-9]', maxLength: 7 } }} onChange={(e) => set('tracklist', values.tracklist.map((item, i) => i === index ? { ...item, duration: e.target.value } : item))} />
                    </Stack>
                  </Stack>
                ))}
                <Button variant="outlined" startIcon={<Add />} disabled={submitting || values.tracklist.length >= 100} sx={{ borderRadius: 999, alignSelf: 'flex-start' }} onClick={() => set('tracklist', [...values.tracklist, { title: '', duration: '' }])}>
                  Добавить трек
                </Button>
              </Stack>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={onClose} color="inherit" sx={{ borderRadius: 999 }}>
            Отмена
          </Button>
          <Button type="submit" variant="contained" loading={submitting} sx={{ borderRadius: 999, px: 3 }}>
            Сохранить
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  )
}