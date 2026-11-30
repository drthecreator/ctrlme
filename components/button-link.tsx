'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ComponentProps, KeyboardEvent } from 'react'
import { useIsV3 } from '@/lib/prototype-context'

export function ButtonLink({ href, role, onKeyDown, ...props }: ComponentProps<typeof Link>) {
  const isV3 = useIsV3()
  const router = useRouter()

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !isV3 || event.key !== ' ') return
    event.preventDefault()
    if (typeof href === 'string') {
      router.push(href)
    } else if (href.pathname) {
      const search = href.search ?? ''
      const hash = href.hash ?? ''
      router.push(`${href.pathname}${search}${hash}`)
    }
  }

  return (
    <Link
      href={href}
      role={role ?? (isV3 ? 'button' : undefined)}
      onKeyDown={handleKeyDown}
      {...props}
    />
  )
}
