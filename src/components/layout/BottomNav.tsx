'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Home, Coffee, ShoppingBag, UserRound } from 'lucide-react'
import { useCartStore } from '@/lib/stores/cartStore'
import { useLoginUi } from '@/lib/stores/loginUiStore'
import { bottomNavItems, isNavActive, showBottomNav } from '@/lib/bottom-nav'
import { cn } from '@/lib/utils'

const icons = { Home, Shop: Coffee, Cart: ShoppingBag, Account: UserRound }

// App-style tab bar for phones. Desktop keeps the top navigation.
export default function BottomNav() {
  const pathname = usePathname()
  const { status } = useSession()
  const count = useCartStore((state) => state.cartData?.totalItems) || 0
  const showLogin = useLoginUi((state) => state.show)

  if (!showBottomNav(pathname)) return null

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-latte bg-cream/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(42,26,20,0.06)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-4">
        {bottomNavItems(status === 'authenticated').map((item) => {
          const Icon = icons[item.label]
          const active = isNavActive(pathname, item.match)
          const content = (
            <>
              <span className="relative">
                <Icon size={22} strokeWidth={active ? 2.25 : 1.75} />
                {item.label === 'Cart' && count > 0 && (
                  <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-caramel px-1 text-[10px] font-bold text-white">
                    {count}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-semibold">{item.label}</span>
            </>
          )
          const classes = cn(
            'flex h-14 w-full flex-col items-center justify-center gap-0.5 transition-colors',
            active ? 'text-caffia' : 'text-espresso/60'
          )
          return (
            <li key={item.label}>
              {item.href ? (
                <Link href={item.href} className={classes} aria-current={active ? 'page' : undefined}>
                  {content}
                </Link>
              ) : (
                <button type="button" onClick={() => showLogin()} className={classes}>
                  {content}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
