import { useGetBusinessDescription } from '../hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';

export default function AboutPage() {
  const { data: description, isLoading } = useGetBusinessDescription();

  return (
    <div className="container py-12 md:py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-8 md:text-5xl">About Us</h1>
        
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : description ? (
          <div className="prose prose-lg max-w-none">
            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {description}
            </p>
          </div>
        ) : (
          <div className="bg-muted/50 rounded-lg p-8 text-center">
            <p className="text-muted-foreground">
              Business description not yet available. Please check back later.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
