import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * Live preview iframe. The document is rewritten in place (no srcdoc reload),
 * so the pane keeps its scroll position while editing. The iframe grows to
 * its content height; the surrounding pane scrolls.
 */
export function EmailFrame({ html, width, onSelect, title }: { html: string; width: number; onSelect?: (id: string) => void; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(800)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  useLayoutEffect(() => {
    const frame = ref.current
    const doc = frame?.contentDocument
    if (!frame || !doc) return
    doc.open()
    doc.write(html)
    doc.close()

    const measure = () => {
      const h = doc.documentElement?.scrollHeight ?? 0
      if (h) setHeight(h)
    }
    measure()
    const imgs = [...doc.images]
    imgs.forEach((img) => img.addEventListener('load', measure))
    const ro = new ResizeObserver(measure)
    if (doc.body) ro.observe(doc.body)
    doc.fonts?.ready.then(measure)

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      // Links inside the preview should never navigate.
      if (target.closest('a')) e.preventDefault()
      const block = target.closest('[data-block]') as HTMLElement | null
      if (block?.dataset.block) onSelectRef.current?.(block.dataset.block)
    }
    doc.addEventListener('click', onClick)
    return () => {
      doc.removeEventListener('click', onClick)
      imgs.forEach((img) => img.removeEventListener('load', measure))
      ro.disconnect()
    }
  }, [html, width])

  return <iframe ref={ref} title={title} className="email-frame" style={{ width, height }} />
}

/**
 * Scaled, non-interactive thumbnail. Renders the email at 664px and scales
 * it to the card width; only mounts once the card is near the viewport.
 */
export function EmailThumb({ html, title }: { html: string; title: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)
  const [visible, setVisible] = useState(false)
  const W = 664

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W))
    ro.observe(el)
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), { rootMargin: '400px' })
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return (
    <div className="thumb" ref={box}>
      {visible && (
        <iframe
          title={title}
          srcDoc={html}
          tabIndex={-1}
          aria-hidden
          scrolling="no"
          style={{ width: W, height: Math.ceil(1.35 * W), transform: `scale(${scale})` }}
        />
      )}
    </div>
  )
}
