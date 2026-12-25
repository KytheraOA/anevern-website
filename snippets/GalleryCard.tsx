// GalleryCard v0.1.4

import type { MouseEvent, ReactNode } from 'react';

// This tells TypeScript that these hooks exist globally in Mintlify's environment
declare const useState: typeof import('react').useState;
declare const useEffect: typeof import('react').useEffect;
declare const useRef: typeof import('react').useRef;

interface GalleryItem {
  title: string;
  image: string;
  alt?: string;
  date: string;
  media: string;
  description?: ReactNode;
  focalPoint?: string;
}

interface GalleryCardProps {
  items: GalleryItem[];
}

export const GalleryCard = ({ items }: GalleryCardProps) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const openLightbox = (index: number, e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    openerRef.current = e.currentTarget;
    setSelectedIndex(index);
  };
  const closeLightbox = (e?: MouseEvent<HTMLElement>) => {
    if (e && 'stopPropagation' in e) e.stopPropagation();
    setSelectedIndex(null);
    setTimeout(() => {
      openerRef.current?.focus();
    }, 0);
  };
  const showNext = (e?: MouseEvent<HTMLButtonElement>) => {
    if (e) e.stopPropagation();
    setSelectedIndex(function(prev) {
      return prev !== null ? (prev + 1) % items.length : null;
    });
  };
  const showPrev = (e?: MouseEvent<HTMLButtonElement>) => {
    if (e) e.stopPropagation();
    setSelectedIndex(function(prev) {
      return prev !== null ? (prev - 1 + items.length) % items.length : null;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      }
      if (e.key === 'Tab' && lightboxRef.current) {
        const focusable = lightboxRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!lightboxRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    if (selectedIndex !== null) {
      window.addEventListener('keydown', handleKeyDown);
      document.documentElement.classList.add('gallery-open');
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 0);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.classList.remove('gallery-open');
    };
  }, [selectedIndex, items.length]);

  return (
    <div className="not-prose">
      {/* Grid View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {items.map((item: GalleryItem, index: number) => (
          <div 
            key={item.image}
            className="gallery-card group not-prose relative rounded-2xl overflow-hidden transition-all bg-white/5 p-3 border border-white/10"
          >
            <button
              type="button"
              className="w-full p-0 border-0 bg-transparent text-left cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8576c6] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
              aria-label={`Open ${item.title} in gallery`}
              onClick={(e) => openLightbox(index, e)}
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={item.image}
                  alt={item.alt || item.title}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: item.focalPoint || 'center' }}
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold m-0 text-white">{item.title}</h3>
                  <div className="flex flex-col -space-y-1">
                    <p className="text-sm opacity-70 m-0 text-gray-400">
                      {item.date} • {item.media}
                    </p>
                  </div>
              </div>
            </button>
            {item.description && (
              <div className="text-sm px-4 pb-4 text-gray-400 leading-none not-prose">
                {item.description}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox Overlay */}
      {selectedIndex !== null && (
        <div 
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${items[selectedIndex]?.title} image gallery`}
          aria-describedby="gallery-lightbox-caption"
          className="animate-in fade-in duration-200"
          style={{ 
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            width: '100vw',
            height: '100vh',
            zIndex: 99999999, 
            backgroundColor: 'rgba(0, 0, 0, 0.98)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'all'
          }}
          onClick={() => closeLightbox()}
        >
          <div 
            className="w-full max-w-[95vw] max-h-[95vh] flex flex-col items-center justify-between py-4"
            onClick={(e) => e.stopPropagation()} 
          >
            <div className="w-full flex justify-end px-4 mb-2">
              <button 
                ref={closeButtonRef}
                onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
                className="text-white/70 hover:text-white transition-colors p-2 bg-black/20 rounded-full"
                aria-label="Close gallery"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <img 
              src={items[selectedIndex]?.image} 
              alt={items[selectedIndex]?.alt || items[selectedIndex]?.title}
              className="max-w-full max-h-[70vh] object-contain shadow-2xl rounded-md"
            />
            
            <div className="mt-4 flex items-center justify-between w-full max-w-2xl px-4">
              <button 
                onClick={showPrev}
                className="text-white/50 hover:text-white transition-colors p-2"
                aria-label="Previous image"
              >
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <div id="gallery-lightbox-caption" className="text-center mx-4" aria-live="polite">
                <h2 className="text-xl md:text-2xl font-semibold text-white m-0 leading-tight">
                  {items[selectedIndex]?.title}
                </h2>
                <p className="text-white/60 mt-1 text-base md:text-lg m-0">
                  {items[selectedIndex]?.date} • {items[selectedIndex]?.media}
                </p>
              </div>

              <button 
                onClick={showNext}
                className="text-white/50 hover:text-white transition-colors p-2"
                aria-label="Next image"
              >
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};