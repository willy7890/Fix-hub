import { ApiError, apiRequest } from './api'
import {
  conversationsFixture,
  customerDashboardFixture,
  providerDashboardFixture,
  recommendationItems,
  serviceCategories,
  serviceListings,
} from './fixtures'
import type { ApiResult } from '@/types/domain'
import type {
  Conversation,
  CustomerDashboardDTO,
  ProviderDashboardDTO,
  RecommendationFeedback,
  RecommendationItemDTO,
  ServiceCategoryDTO,
  ServiceListing,
  ServiceRequestPayload,
} from '@/types/domain'

function shouldFallback(error: unknown): boolean {
  if (error instanceof ApiError) return error.status === 0 || error.status >= 400
  return true
}

async function liveFirst<T>(path: string, fallback: T, token?: string | null): Promise<ApiResult<T>> {
  try {
    const data = await apiRequest<T>(path, { token })
    return { data, live: true }
  } catch (error) {
    if (shouldFallback(error)) return { data: fallback, live: false }
    throw error
  }
}

async function tryPost<T>(path: string, body: unknown, token?: string | null): Promise<ApiResult<T | null>> {
  try {
    const data = await apiRequest<T>(path, { method: 'POST', body, token })
    return { data, live: true }
  } catch (error) {
    if (shouldFallback(error)) return { data: null, live: false }
    throw error
  }
}

export interface DiscoveryQuery {
  q?: string
  category?: string
  location?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  availability?: string
  sort?: string
}

export const dataService = {
  getCategories(token?: string | null): Promise<ApiResult<ServiceCategoryDTO[]>> {
    return liveFirst('/api/v1/services/categories', serviceCategories, token)
  },

  getServices(query: DiscoveryQuery, token?: string | null): Promise<ApiResult<ServiceListing[]>> {
    const params = new URLSearchParams()
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== 'all') params.set(key, String(value))
    })
    const suffix = params.toString() ? `?${params.toString()}` : ''
    return liveFirst(`/api/v1/discover/services${suffix}`, serviceListings, token)
  },

  getServiceById(id: string, token?: string | null): Promise<ApiResult<ServiceListing | null>> {
    const fallback = serviceListings.find((item) => item.id === id) ?? null
    return liveFirst(`/api/v1/services/${encodeURIComponent(id)}`, fallback, token)
  },

  getCustomerDashboard(token?: string | null): Promise<ApiResult<CustomerDashboardDTO>> {
    return liveFirst('/api/v1/customer/dashboard', customerDashboardFixture, token)
  },

  getProviderDashboard(token?: string | null): Promise<ApiResult<ProviderDashboardDTO>> {
    return liveFirst('/api/v1/provider/dashboard', providerDashboardFixture, token)
  },

  getRecommendations(token?: string | null): Promise<ApiResult<RecommendationItemDTO[]>> {
    return liveFirst('/api/v1/recommendations', recommendationItems, token)
  },

  submitRecommendationFeedback(
    id: string,
    feedback: RecommendationFeedback,
    token?: string | null,
  ): Promise<ApiResult<null>> {
    return tryPost(`/api/v1/recommendations/${encodeURIComponent(id)}/feedback`, { feedback }, token)
  },

  submitServiceRequest(payload: ServiceRequestPayload, token?: string | null): Promise<ApiResult<null>> {
    return tryPost('/api/v1/service-requests', payload, token)
  },

  getConversations(token?: string | null): Promise<ApiResult<Conversation[]>> {
    return liveFirst('/api/v1/conversations', conversationsFixture, token)
  },

  sendMessage(conversationId: string, body: unknown, token?: string | null): Promise<ApiResult<null>> {
    return tryPost(`/api/v1/conversations/${encodeURIComponent(conversationId)}/messages`, body, token)
  },

  respondToQuote(quoteId: string, body: unknown, token?: string | null): Promise<ApiResult<null>> {
    return tryPost(`/api/v1/quotations/${encodeURIComponent(quoteId)}/respond`, body, token)
  },

  updateAvailability(availability: string, token?: string | null): Promise<ApiResult<null>> {
    return tryPost('/api/v1/provider/availability', { availability }, token)
  },

  submitEscrowPayment(body: unknown, token?: string | null): Promise<ApiResult<null>> {
    return tryPost('/api/v1/payments/escrow', body, token)
  },
}
