import { useGetContactInfo, useGetSocialMediaLinks } from '../hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import { SiFacebook, SiInstagram } from 'react-icons/si';

export default function ContactPage() {
  const { data: contactInfo, isLoading: contactLoading } = useGetContactInfo();
  const { data: socialLinks = [], isLoading: socialLoading } = useGetSocialMediaLinks();

  const getSocialIcon = (platform: string) => {
    const lower = platform.toLowerCase();
    if (lower.includes('facebook')) return <SiFacebook className="h-6 w-6" />;
    if (lower.includes('instagram')) return <SiInstagram className="h-6 w-6" />;
    if (lower.includes('whatsapp')) return <MessageCircle className="h-6 w-6" />;
    return <MessageCircle className="h-6 w-6" />;
  };

  return (
    <div className="container py-12 md:py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-8 md:text-5xl">Contact Us</h1>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Contact Information */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-4">Get in Touch</h2>
              {contactLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : contactInfo ? (
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {contactInfo}
                </p>
              ) : (
                <p className="text-muted-foreground">
                  Contact information not yet available.
                </p>
              )}
            </div>
          </div>

          {/* Social Media */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-4">Connect With Us</h2>
              {socialLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : socialLinks.length > 0 ? (
                <div className="space-y-3">
                  {socialLinks.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 p-4 rounded-lg border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-colors"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        {getSocialIcon(platform)}
                      </div>
                      <div>
                        <p className="font-medium">{platform}</p>
                        <p className="text-sm text-muted-foreground">Follow us</p>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">
                  Social media links not yet available.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
