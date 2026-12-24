'use client'

import { type MouseEvent, type ReactNode, useRef, useState } from 'react'

/** A link to a magazine issue that opens the issue on top of this page. Without JavaScript it is a plain link. */
export function ReadIssue({ href, embed, title, className, label, children }: { href: string; embed: string; title: string; className?: string; label?: string; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null)
  const [open, set] = useState(false)
  const show = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !box.current?.showModal) return
    e.preventDefault()
    set(true)
    box.current.showModal()
    document.documentElement.style.overflow = 'hidden'
  }
  const closed = () => {
    set(false)
    document.documentElement.style.overflow = ''
  }
  return (
    <>
      <a className={className} href={href} aria-label={label} aria-haspopup="dialog" onClick={show}>
        {children}
      </a>
      <dialog ref={box} className="rd" aria-label={title} onClose={closed} onClick={(e) => e.target === box.current && box.current?.close()}>
        <div className="rd-bar">
          <b>{title}</b>
          <button type="button" onClick={() => box.current?.close()}>Close ✕</button>
        </div>
        {open ? <iframe src={embed} title={title} allow="fullscreen; clipboard-write" allowFullScreen /> : null}
      </dialog>
    </>
  )
}
