import { useEffect, useRef } from 'react'

export function useScrollReveal(delay = 0) {
  const ref = useRef<any>(null)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target as HTMLElement;
          target.style.opacity = '1'
          target.style.transform = 'translateY(0)'
          observer.unobserve(target)
        }
      });
    }, { threshold: 0.15 })

    const elementsToObserve: HTMLElement[] = [];

    // Observe ref if provided
    if (ref.current) {
      elementsToObserve.push(ref.current);
    }

    // Observe all .scroll-reveal elements
    const classElements = document.querySelectorAll('.scroll-reveal');
    classElements.forEach(el => elementsToObserve.push(el as HTMLElement));

    elementsToObserve.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`;
      observer.observe(el);
    });

    return () => observer.disconnect()
  }, [delay])

  return ref
}
