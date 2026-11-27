'use client'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

const linkClass = 'text-crema/70 transition-colors hover:text-caramel'

// Guests (and Googlebot) get a direct /login link instead of /profile links that redirect
export default function FooterAccountLinks() {
  const { status } = useSession()

  if (status !== 'authenticated') {
    return (
      <li>
        <Link href="/login" className={linkClass} rel="nofollow">Login</Link>
      </li>
    )
  }

  return (
    <>
      <li><Link href="/profile" className={linkClass}>My Profile</Link></li>
      <li><Link href="/profile/orders" className={linkClass}>My Orders</Link></li>
    </>
  )
}
