import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { Product, UserProfile } from '../backend';
import { ExternalBlob } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity, loginStatus } = useInternetIdentity();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const isAuthReady = loginStatus !== 'initializing' && loginStatus !== 'logging-in';

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) {
        console.log('useIsCallerAdmin: No actor available');
        return false;
      }
      try {
        console.log('useIsCallerAdmin: Checking admin status for principal:', identity?.getPrincipal().toString());
        const result = await actor.isCallerAdmin();
        console.log('useIsCallerAdmin: Result:', result);
        return result;
      } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
      }
    },
    enabled: !!actor && !actorFetching && isAuthenticated && isAuthReady,
    retry: 1,
    retryDelay: 1000,
    staleTime: 10000, // Cache for 10 seconds
  });
}

// Product Queries
export function useGetAllProducts() {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetProductsByCategory(category: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products', 'category', category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProductsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useGetAllCategories() {
  const { actor, isFetching } = useActor();

  return useQuery<string[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      name: string;
      description: string;
      category: string;
      price: bigint;
      media: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addProduct(
        params.name,
        params.description,
        params.category,
        params.price,
        params.media
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

// Shop Details Queries
export function useGetBusinessDescription() {
  const { actor, isFetching } = useActor();

  return useQuery<string>({
    queryKey: ['businessDescription'],
    queryFn: async () => {
      if (!actor) return '';
      return actor.getBusinessDescription();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetContactInfo() {
  const { actor, isFetching } = useActor();

  return useQuery<string>({
    queryKey: ['contactInfo'],
    queryFn: async () => {
      if (!actor) return '';
      return actor.getContactInfo();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSocialMediaLinks() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[string, string]>>({
    queryKey: ['socialMediaLinks'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSocialMediaLinks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateShopDetails() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      description: string;
      contact: string;
      socialLinks: Array<[string, string]>;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateShopDetails(
        params.description,
        params.contact,
        params.socialLinks
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['businessDescription'] });
      queryClient.invalidateQueries({ queryKey: ['contactInfo'] });
      queryClient.invalidateQueries({ queryKey: ['socialMediaLinks'] });
    },
  });
}
