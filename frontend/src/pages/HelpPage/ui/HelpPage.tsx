import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Stack, Typography } from '@mui/material'
import { Link as RouterLink, NavLink } from 'react-router-dom'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'

const QUESTIONS = [
  { question: 'Нужно ли регистрироваться для просмотра каталога?', answer: 'Каталог, новинки и карточки товаров доступны всем. Для избранного, корзины и оформления заказа войдите в аккаунт.' },
  { question: 'Как войти в аккаунт?', answer: 'Откройте страницу входа и введите email и пароль или воспользуйтесь кнопкой «Войти через Google». Новый аккаунт можно создать на странице регистрации.' },
  { question: 'Какие товары попадают в новинки?', answer: 'В разделе «Новинки» собраны товары, добавленные в магазин за последние 30 дней. Фильтры по типу, жанру и цене работают и в этом разделе.' },
  { question: 'Как сохранить понравившуюся пластинку?', answer: 'Войдите в аккаунт и нажмите на сердечко в карточке товара. Сохранённые товары появятся в избранном, которое открывается из верхнего меню.' },
  { question: 'Где посмотреть оформленный заказ?', answer: 'Откройте меню аккаунта и выберите «Мои заказы». Там отображаются состав, сумма и текущий статус каждого вашего заказа.' },
  { question: 'Можно ли отменить заказ?', answer: 'Заказ можно отменить, пока у него статус «Новый» или «В обработке». Откройте «Мои заказы», нажмите «Отменить заказ» и подтвердите действие.' },
]

const ORDER_STEPS = [
  { title: 'Выберите товар', text: 'Откройте каталог или новинки. Пользуйтесь поиском, фильтрами и сортировкой, затем перейдите в карточку подходящего товара.' },
  { title: 'Войдите в аккаунт', text: 'Используйте email и пароль или вход через Google. Если аккаунта ещё нет, зарегистрируйтесь.' },
  { title: 'Добавьте товары в корзину', text: 'В карточке товара выберите количество и нажмите «В корзину». Количество можно изменить и в самой корзине в пределах доступного остатка.' },
  { title: 'Оформите заказ', text: 'Откройте корзину, проверьте товары и сумму. Укажите адрес доставки и телефон, при необходимости оставьте комментарий, затем нажмите «Оформить заказ».' },
  { title: 'Следите за статусом', text: 'После оформления откроется страница «Мои заказы». По мере обработки администратором статус заказа будет меняться. Заказ со статусом «Новый» или «В обработке» можно отменить на этой же странице.' },
]

export function HelpPage({ section }: { section: 'faq' | 'order' }) {
  const isFaq = section === 'faq'
  return (
    <Stack sx={{ minHeight: '100vh' }}>
      <Header />
      <Box component="main" sx={{ px: { xs: 3, md: 8 }, py: { xs: 4, md: 7 } }}>
        <Stack spacing={4} sx={{ maxWidth: 960, mx: 'auto' }}>
          <Typography component="h1" sx={{ fontSize: { xs: 36, md: 56 }, lineHeight: 1.15, letterSpacing: '-0.035em', fontWeight: 700 }}>
            {isFaq ? 'FAQ' : 'Как заказать'}
          </Typography>
          <Stack component="nav" aria-label="Помощь" direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
            <Button component={NavLink} to="/faq" variant="outlined" sx={{ borderRadius: 999, px: 3, '&.active': { bgcolor: 'primary.main', color: 'primary.contrastText' } }}>FAQ</Button>
            <Button component={NavLink} to="/how-to-order" variant="outlined" sx={{ borderRadius: 999, px: 3, '&.active': { bgcolor: 'primary.main', color: 'primary.contrastText' } }}>Как заказать</Button>
          </Stack>
          {isFaq ? (
            <Box>
              {QUESTIONS.map(({ question, answer }, index) => (
                <Accordion key={question} disableGutters elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '16px !important', overflow: 'hidden', mb: 2, '&::before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />} id={`faq-question-${index}`} aria-controls={`faq-answer-${index}`} sx={{ px: { xs: 2, sm: 3 }, py: 1 }}>
                    <Typography component="h2" sx={{ fontSize: { xs: 16, sm: 18 }, fontWeight: 600, pr: 1 }}>{question}</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: { xs: 2, sm: 3 }, pb: 3 }}>
                    <Typography color="text.secondary" sx={{ maxWidth: '70ch', lineHeight: 1.75 }}>{answer}</Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          ) : (
            <Box component="ol" sx={{ m: 0, pl: 3, '& > li::marker': { color: 'primary.main', fontWeight: 700 } }}>
              {ORDER_STEPS.map(({ title, text }) => (
                <Box component="li" key={title} sx={{ pl: 1, pb: 3, mb: 3, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { mb: 0 } }}>
                  <Typography component="h2" sx={{ fontSize: 22, fontWeight: 600, mb: 1 }}>{title}</Typography>
                  <Typography color="text.secondary" sx={{ maxWidth: '70ch', lineHeight: 1.75 }}>{text}</Typography>
                </Box>
              ))}
            </Box>
          )}
          <Button component={RouterLink} to="/catalog" variant="contained" sx={{ alignSelf: 'flex-start', borderRadius: 999, px: 4, py: 1.25 }}>Перейти в каталог</Button>
        </Stack>
      </Box>
      <Footer />
    </Stack>
  )
}
