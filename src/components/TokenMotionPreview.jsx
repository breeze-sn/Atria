import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

const spacingValues = [8, 16, 24]

export default function TokenMotionPreview({
  spacing,
  onSpacingChange,
}) {

  const previewRef = useRef(null)
 const previousSpacing = useRef(spacing)

  useEffect(() => {
    const preview = previewRef.current
    const previous = previousSpacing.current

    previousSpacing.current = spacing

    if (
      !preview ||
      previous === spacing ||
      typeof window.matchMedia !== 'function'
    ) {
      return
    }

    const media = gsap.matchMedia()

    media.add(
      '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      () => {
        gsap.fromTo(
          preview,
          {
            gap: previous,
          },
          {
            gap: spacing,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto',
          },
        )
      },
      preview,
    )

    return () => {
      media.revert()
    }
  }, [spacing])

  return (
    <div className="token-motion">
      <div
        className="token-motion-options"
        role="group"
        aria-label="Preview component spacing"
      >
        {spacingValues.map(value => (
          <button
            key={value}
            type="button"
            aria-pressed={spacing === value}
            onClick={() => onSpacingChange(value)}
          >
            {value}px
          </button>
        ))}
      </div>

      <div className="token-motion-stage">
        <div
          ref={previewRef}
          className="token-motion-example"
          style={{ gap: spacing }}
        >
          <span
            className="token-motion-marker"
            aria-hidden="true"
          />

          <span>Design system</span>
        </div>
      </div>

      <output className="token-motion-value" aria-live="polite">
        Component gap: {spacing}px
      </output>
    </div>
  )
}