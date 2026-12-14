import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ResolvedForm {
  embedUrl: string;
  externalUrl: string;
  shortIdToResolve?: string;
}

function parseFormParam(rawId: string | null): ResolvedForm | null {
  const value = rawId?.trim();
  if (!value) return null;

  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      if (parsed.hostname === 'docs.google.com' && parsed.pathname.startsWith('/forms/')) {
        const external = new URL(parsed.toString());
        external.searchParams.delete('embedded');

        const embed = new URL(parsed.toString());
        embed.searchParams.set('embedded', 'true');

        return {
          embedUrl: embed.toString(),
          externalUrl: external.toString(),
        };
      }

      if (parsed.hostname === 'forms.gle') {
        const shortId = parsed.pathname.replace(/^\/+|\/+$/g, '');
        if (shortId) {
          return {
            embedUrl: '',
            externalUrl: `https://forms.gle/${shortId}`,
            shortIdToResolve: shortId,
          };
        }
      }
    } catch {
      return null;
    }
    return null;
  }

  // Long Google Forms IDs (e.g., 1FAIpQL...) can be embedded directly without redirect resolution
  if (value.startsWith('1FAIpQL') || value.length > 25) {
    const baseUrl = `https://docs.google.com/forms/d/e/${encodeURIComponent(value)}/viewform`;
    return {
      embedUrl: `${baseUrl}?embedded=true`,
      externalUrl: baseUrl,
    };
  }

  // Short forms.gle IDs must be resolved server-side so we can append ?embedded=true
  return {
    embedUrl: '',
    externalUrl: `https://forms.gle/${encodeURIComponent(value)}`,
    shortIdToResolve: value,
  };
}

export default function Form() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');

  const initialForm = useMemo(() => parseFormParam(id), [id]);
  const [resolved, setResolved] = useState<{ embedUrl: string; externalUrl: string } | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);

  useEffect(() => {
    setResolved(null);
    setResolveError(null);

    if (!initialForm?.shortIdToResolve) {
      setIsResolving(false);
      return;
    }

    const controller = new AbortController();
    setIsResolving(true);

    fetch(`/api/resolve-form?id=${encodeURIComponent(initialForm.shortIdToResolve)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.embedUrl) {
          throw new Error(data.error || 'Could not resolve Google Form link.');
        }
        setResolved({
          embedUrl: data.embedUrl,
          externalUrl: data.externalUrl || initialForm.externalUrl,
        });
      })
      .catch((err) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        setResolveError(
          err instanceof Error ? err.message : 'Unable to load embedded form.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsResolving(false);
        }
      });

    return () => controller.abort();
  }, [initialForm]);

  const embedUrl = resolved?.embedUrl || initialForm?.embedUrl || '';
  const externalUrl = resolved?.externalUrl || initialForm?.externalUrl || '';

  return (
    <main className="w-screen h-screen bg-[#050510] flex flex-col overflow-hidden">
      {/* Header Bar */}
      <header className="w-full flex justify-between items-center px-4 md:px-6 py-4 z-50 glass border-b border-white/10 shrink-0">
        <Button
          render={<Link to="/" />}
          variant="outline"
          className="glass border-white/20 bg-black/50 hover:bg-black/80 text-white rounded-full pl-4 pr-5 md:pr-6 h-10 md:h-12 shadow-lg backdrop-blur-md group transition-all"
        >
          <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Back</span>
        </Button>

        {externalUrl && (
          <a 
            href={externalUrl} 
            target="_blank" 
            rel="noreferrer" 
            className="btn-primary px-4 md:px-6 py-2 md:py-3 rounded-full font-bold flex items-center text-sm md:text-base"
          >
            <span className="hidden sm:inline">Open in New Tab</span>
            <span className="sm:hidden">New Tab</span>
            <ExternalLink className="w-4 h-4 ml-2" />
          </a>
        )}
      </header>

      {/* Form Content Area */}
      <div className="grow w-full relative bg-white">
        {!initialForm ? (
          <div className="w-full h-full flex items-center justify-center p-4 bg-[#050510]">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass p-10 rounded-3xl flex flex-col items-center text-center max-w-md w-full border border-white/10"
            >
              <AlertCircle className="w-16 h-16 text-neon-purple mb-6" />
              <h2 className="text-3xl font-display font-bold mb-3 text-white">Form Not Found</h2>
              <p className="text-white/60 text-lg">
                Please provide a valid form ID in the URL.
              </p>
            </motion.div>
          </div>
        ) : isResolving ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-[#050510] text-white/70 gap-4">
            <Loader2 className="w-10 h-10 text-neon-purple animate-spin" />
            <p className="text-base">Loading form...</p>
          </div>
        ) : resolveError || !embedUrl ? (
          <div className="w-full h-full flex items-center justify-center p-4 bg-[#050510]">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass p-10 rounded-3xl flex flex-col items-center text-center max-w-md w-full border border-white/10"
            >
              <AlertCircle className="w-16 h-16 text-neon-purple mb-6" />
              <h2 className="text-2xl font-display font-bold mb-3 text-white">Unable to Embed Form</h2>
              <p className="text-white/60 text-base mb-6">
                {resolveError || 'Google Forms blocked embedding this link directly.'}
              </p>
              {externalUrl && (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary px-6 py-3 rounded-full font-bold flex items-center text-base"
                >
                  Open Form in New Tab
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              )}
            </motion.div>
          </div>
        ) : (
          <iframe
            src={embedUrl}
            className="w-full h-full border-0 absolute inset-0"
            title="Google Form"
            allowFullScreen
          >
            Loading form...
          </iframe>
        )}
      </div>
    </main>
  );
}
