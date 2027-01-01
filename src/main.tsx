import '@fontsource-variable/montserrat'
import './styles/index.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { Toaster } from '@/components/ui/Toaster'
import { queryClient } from '@/lib/query'
import { router } from '@/routes'

const root = document.getElementById('root')
if (!root) throw new Error('Thiếu thẻ #root trong index.html')

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* useTransitions: vừa bấm link là useNavigation() biết ngay, kể cả khi máy chậm đang bận vẽ. */}
      <RouterProvider router={router} useTransitions />
      <Toaster />
    </QueryClientProvider>
  </StrictMode>,
)
