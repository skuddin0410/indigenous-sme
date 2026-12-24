import React from 'react'

/** Login-page logo: the Indigenous-SME wordmark used on the website header. */
export const Logo = () => (
  <div className="csme-logo">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/brand/logo.png" alt="Indigenous-SME Business Magazine" width={360} height={60} />
    <div className="csme-logo__tag">Newsroom · Content dashboard</div>
  </div>
)

export default Logo
