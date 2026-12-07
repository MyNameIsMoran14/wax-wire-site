import { Add } from '@mui/icons-material'
import {
  Alert, Avatar, Box, Button, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography,
} from '@mui/material'
import { type FormEvent, useState } from 'react'
import { useAuthStore, type UserRole } from '@/entities/user'
import { ApiError } from '@/shared/api/ApiError'
import { resolveAssetUrl } from '@/shared/config/env'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { useAdminUsers, useCreateUser, useUpdateUserRole } from '../model/useAdminUsers'
import type { AdminUser } from '../model/types'

export function UsersTab() {
  const users = useAdminUsers()
  const updateRole = useUpdateUserRole()
  const currentUserId = useAuthStore((s) => s.user?.id)
  const [createOpen, setCreateOpen] = useState(false)
  const [pendingUser, setPendingUser] = useState<AdminUser | null>(null)
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase('ru-RU')
  const filteredUsers = (users.data ?? []).filter((user) =>
    `${user.name} ${user.email}`.toLocaleLowerCase('ru-RU').includes(query),
  )
  const error = updateRole.error instanceof ApiError
    ? updateRole.error.message
    : updateRole.isError ? 'Не удалось изменить роль' : null

  const changeRole = () => {
    if (!pendingUser) return
    const role: UserRole = pendingUser.role === 'admin' ? 'user' : 'admin'
    setNotice('')
    updateRole.mutate({ id: pendingUser.id, role }, {
      onSuccess: () => {
        setPendingUser(null)
        setNotice(`Роль аккаунта «${pendingUser.name}» изменена`)
      },
      onError: () => setPendingUser(null),
    })
  }

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
        <TextField
          label="Поиск по имени или email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          size="small"
          sx={{ width: { xs: '100%', sm: 340 }, '& .MuiOutlinedInput-root': { borderRadius: 999 } }}
        />
        <Button variant="contained" startIcon={<Add />} onClick={() => setCreateOpen(true)} sx={{ borderRadius: 999, px: 3, alignSelf: { xs: 'flex-start', sm: 'auto' } }}>
          Добавить пользователя
        </Button>
      </Stack>
      {notice && (
        <Box role="status" sx={{ bgcolor: 'background.paper', color: 'primary.main', border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 2 }}>
          {notice}
        </Box>
      )}
      {error && <Alert severity="error" onClose={() => updateRole.reset()}>{error}</Alert>}
      {users.isPending && (
        <Stack sx={{ alignItems: 'center', py: 6 }}><CircularProgress aria-label="Загрузка пользователей" /></Stack>
      )}
      {users.isError && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => users.refetch()}>Повторить</Button>}>
          Не удалось загрузить пользователей
        </Alert>
      )}
      {users.isSuccess && (
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, border: '1px solid', borderColor: 'divider', borderRadius: 4, bgcolor: 'background.paper', overflow: 'hidden' }}>
          {filteredUsers.map((user) => (
            <Box
              component="li"
              key={user.id}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 180px 300px' },
                p: { xs: 2.5, sm: 3 },
                gap: 2.5,
                alignItems: 'center',
                '& + li': { borderTop: '1px solid', borderColor: 'divider' },
              }}
            >
              <Stack direction="row" sx={{ gap: 2, alignItems: 'center', flex: 1, minWidth: 0 }}>
                <Avatar src={resolveAssetUrl(user.avatar_url ?? null) ?? undefined} alt={user.name} sx={{ bgcolor: 'primary.main', width: 44, height: 44 }}>
                  {user.name.trim().charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                    {user.name}{user.id === currentUserId ? ' (вы)' : ''}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{user.email}</Typography>
                </Box>
              </Stack>
              <Chip
                label={user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                variant="outlined"
                sx={{ justifySelf: 'center', borderColor: user.role === 'admin' ? 'primary.main' : 'divider', color: user.role === 'admin' ? 'primary.main' : 'text.secondary' }}
              />
              <Button
                variant="outlined"
                disabled={updateRole.isPending}
                onClick={() => {
                  updateRole.reset()
                  setPendingUser(user)
                }}
                aria-label={`${user.role === 'admin' ? 'Сделать пользователем' : 'Назначить администратором'} — ${user.name}`}
                sx={{ borderRadius: 999, textTransform: 'none', px: 2.5, width: '100%', maxWidth: 300, minHeight: 44, justifySelf: 'center' }}
              >
                {user.role === 'admin' ? 'Сделать пользователем' : 'Назначить администратором'}
              </Button>
            </Box>
          ))}
          {filteredUsers.length === 0 && (
            <Box component="li" sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
              {query ? 'Пользователи не найдены' : 'Пользователей пока нет'}
            </Box>
          )}
        </Box>
      )}
      {createOpen && <CreateUserDialog onClose={() => setCreateOpen(false)} onCreated={(name) => setNotice(`Аккаунт «${name}» создан`)} />}
      <ConfirmDialog
        open={pendingUser !== null}
        title={pendingUser?.role === 'admin' ? 'Сделать пользователем?' : 'Назначить администратором?'}
        description={pendingUser?.role === 'admin'
          ? `Аккаунт «${pendingUser.name}» потеряет доступ к админ-панели.`
          : `Аккаунт «${pendingUser?.name ?? ''}» получит доступ к товарам, заказам и управлению пользователями.`}
        confirmLabel="Изменить роль"
        loading={updateRole.isPending}
        onConfirm={changeRole}
        onClose={() => {
          if (!updateRole.isPending) setPendingUser(null)
        }}
      />
    </Stack>
  )
}

function CreateUserDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (name: string) => void }) {
  const createUser = useCreateUser()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('user')
  const error = createUser.error instanceof ApiError
    ? createUser.error.message
    : createUser.isError ? 'Не удалось создать пользователя' : null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    createUser.mutate({ name, email, password, role }, {
      onSuccess: (user) => {
        onCreated(user.name)
        onClose()
      },
    })
  }

  return (
    <Dialog open onClose={createUser.isPending ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="create-user-title" slotProps={{ paper: { sx: { borderRadius: 4 } } }}>
      <Box component="form" onSubmit={submit}>
        <DialogTitle id="create-user-title" sx={{ fontWeight: 700 }}>Новый пользователь</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Имя" value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" required fullWidth disabled={createUser.isPending} />
            <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="off" required fullWidth disabled={createUser.isPending} />
            <TextField label="Пароль" type="password" value={password} onChange={(event) => setPassword(event.target.value)} helperText="Не менее 8 символов" autoComplete="new-password" slotProps={{ htmlInput: { minLength: 8 } }} required fullWidth disabled={createUser.isPending} />
            <TextField select label="Роль" value={role} onChange={(event) => setRole(event.target.value as UserRole)} fullWidth disabled={createUser.isPending}>
              <MenuItem value="user">Пользователь</MenuItem>
              <MenuItem value="admin">Администратор</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={onClose} disabled={createUser.isPending} color="inherit" sx={{ borderRadius: 999 }}>Отмена</Button>
          <Button type="submit" variant="contained" loading={createUser.isPending} sx={{ borderRadius: 999, px: 3 }}>Создать</Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
