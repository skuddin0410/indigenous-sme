'use client'

import { useEffect, useRef, useState } from 'react'

/** An outside form in its own reserved space, with a message until it is there. */
export function FormFrame({ src, title }: { src: string; title: string }) {
  const [ready, setReady] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  // The address is set here, so that the load event is never missed before this script runs.
  useEffect(() => {
    if (frame.current) frame.current.src = src
  }, [src])
  return (
    <div className="ff" aria-busy={!ready}>
      {ready ? null : (
        <p className="ff-wait" role="status">
          <i aria-hidden="true" />
          Loading the form…
        </p>
      )}
      <iframe ref={frame} title={title} onLoad={(e) => e.currentTarget.src && setReady(true)} />
      <noscript>
        <a href={src}>Open the form</a>
      </noscript>
    </div>
  )
}
