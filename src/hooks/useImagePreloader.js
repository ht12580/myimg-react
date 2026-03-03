import { useRef, useCallback, useEffect } from 'react';

const imageCache = new Map();
const loadingImages = new Set();

export const useImagePreloader = (images, preloadCount = 10) => {
  const observerRef = useRef(null);
  const imagesRef = useRef(images);
  const lastPreloadRef = useRef({ start: -1, end: -1 });
  const preloadCountRef = useRef(preloadCount);

  imagesRef.current = images;
  preloadCountRef.current = preloadCount;

  const getImageUrl = useCallback((image) => {
    if (!image) return '';
    if (image.url) return image.url;
    if (image.thumbnail) return image.thumbnail;
    if (image.file) return URL.createObjectURL(image.file);
    return '';
  }, []);

  const preloadImage = useCallback((url) => {
    if (!url || imageCache.has(url) || loadingImages.has(url)) {
      return;
    }

    loadingImages.add(url);

    const img = new Image();
    img.onload = () => {
      imageCache.set(url, true);
      loadingImages.delete(url);
    };
    img.onerror = () => {
      loadingImages.delete(url);
    };
    img.src = url;
  }, []);

  const preloadImagesRef = useRef(null);
  
  if (!preloadImagesRef.current) {
    preloadImagesRef.current = (startIndex, count) => {
      const currentImages = imagesRef.current;
      const urlsToPreload = currentImages
        .slice(startIndex, startIndex + count)
        .map(img => {
          if (!img) return '';
          if (img.url) return img.url;
          if (img.thumbnail) return img.thumbnail;
          if (img.file) return URL.createObjectURL(img.file);
          return '';
        })
        .filter(url => url && !imageCache.has(url) && !loadingImages.has(url));

      urlsToPreload.forEach(url => preloadImage(url));
    };
  }

  const handleImageLoad = useCallback((url) => {
    if (!url) return;
    imageCache.set(url, true);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.index, 10);
            if (!isNaN(index)) {
              const count = preloadCountRef.current;
              const imgs = imagesRef.current;
              const newStart = Math.max(0, index - count);
              const newEnd = Math.min(imgs.length, index + count * 2);
              
              const last = lastPreloadRef.current;
              if (last.start !== newStart || last.end !== newEnd) {
                lastPreloadRef.current = { start: newStart, end: newEnd };
                preloadImagesRef.current(newStart, newEnd - newStart);
              }
            }
          }
        });
      },
      {
        root: null,
        rootMargin: '200px',
        threshold: 0.01
      }
    );

    observerRef.current = observer;

    if (imagesRef.current.length > 0) {
      preloadImagesRef.current(0, preloadCountRef.current * 2);
      lastPreloadRef.current = { start: 0, end: preloadCountRef.current * 2 };
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  const observeElement = useCallback((element, index) => {
    if (element && observerRef.current) {
      element.dataset.index = String(index);
      observerRef.current.observe(element);
    }
  }, []);

  return {
    handleImageLoad,
    observeElement,
    getImageUrl,
  };
};

export const clearImageCache = () => {
  imageCache.clear();
  loadingImages.clear();
};

export default useImagePreloader;
