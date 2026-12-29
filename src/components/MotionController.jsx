import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default function MotionController() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (
      pathname !== '/' ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }
    const root = document.querySelector('.atria-home-v2')
    if (!root) return
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    media.add(
      '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
      () => {
        const hero = root.querySelector('.home-hero')
        const emphasis = root.querySelector('[data-motion="hero-type"]')
        if (!hero || !emphasis) return
        gsap.to(emphasis, {
          scaleX: 1.08,
          transformOrigin: 'left center',
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      },
      root,
    )
    return () => {
      media.revert()
    }
  }, [pathname])
  return null
}
