import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query'
import { contentService } from '@/services/content'

export function useDashboard() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: contentService.dashboard })
}

export function useAnnouncements() {
  return useQuery({ queryKey: queryKeys.announcements, queryFn: contentService.announcements })
}

export function useBanners() {
  return useQuery({ queryKey: queryKeys.banners, queryFn: contentService.banners })
}

export function useFaqs() {
  return useQuery({ queryKey: queryKeys.faqs, queryFn: contentService.faqs })
}

export function usePosts() {
  return useQuery({ queryKey: queryKeys.posts, queryFn: contentService.posts })
}

export function usePost(slug: string, { isEnabled = true } = {}) {
  return useQuery({ queryKey: queryKeys.post(slug), queryFn: () => contentService.post(slug), enabled: isEnabled })
}

export function useTerms() {
  return useQuery({ queryKey: queryKeys.terms, queryFn: contentService.terms })
}
