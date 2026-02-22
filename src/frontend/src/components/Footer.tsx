import { SiFacebook, SiInstagram } from 'react-icons/si';
import { MessageCircle, Heart } from 'lucide-react';
import { useGetSocialMediaLinks } from '../hooks/useQueries';

export default function Footer() {
  const { data: socialLinks = [] } = useGetSocialMediaLinks();

  const getSocialIcon = (platform: string) => {
    const lower = platform.toLowerCase();
    if (lower.includes('facebook')) return <SiFacebook className="h-5 w-5" />;
    if (lower.includes('instagram')) return <SiInstagram className="h-5 w-5" />;
    if (lower.includes('whatsapp')) return <MessageCircle className="h-5 w-5" />;
    return null;
  };

  return (
    <footer className="border-t border-border/40 bg-muted/30">
      <div className="container py-8">
        <div className="flex flex-col items-center gap-6">
          {/* Social Media Links */}
          {socialLinks.length > 0 && (
            <div className="flex items-center gap-4">
              {socialLinks.map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                  aria-label={platform}
                >
                  {getSocialIcon(platform)}
                </a>
              ))}
            </div>
          )}

          {/* Copyright */}
          <p className="text-sm text-muted-foreground text-center flex items-center gap-1.5">
            © 2025. Built with <Heart className="h-4 w-4 text-red-500 fill-red-500" /> using{' '}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:text-primary transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
