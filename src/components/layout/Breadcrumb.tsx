'use client'
import React, { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

type TBreadCrumbProps = {
    homeElemet?: ReactNode;
    separator: ReactNode,
    containerClasses?: string,
    listClasses?: string,
    activeClasses?: string,
    capitalizeLinks?: boolean
    /** Explicit trail (excluding Home) — use when URL segments aren't readable labels */
    items?: { label: string; href: string }[]
}

export default function Breadcrumb(
    {
        homeElemet, 
        separator, 
        containerClasses, 
        listClasses, 
        activeClasses,
        capitalizeLinks,
        items
    }: TBreadCrumbProps) {
    const path = usePathname();
    const pathNames = path.split('/').filter(path => path)
    const trail = items ?? pathNames.map((link, index) => ({
        href: '/' + pathNames.slice(0, index + 1).join('/'),
        label: capitalizeLinks ? link[0].toUpperCase() + link.slice(1) : link,
    }))
  return (
    <div>
        <ul className={`flex flex-wrap items-center gap-1 ${containerClasses ?? ''} text-xs text-roast lg:text-sm`}>
            <li className='font-medium transition-colors hover:text-caffia'><Link href='/'>Home</Link></li>
            {trail.map(({ href, label }, index) => (
                <div key={href} className='flex items-center gap-1'>
                    <span className='text-latte'>{separator}</span>
                    <li className={trail.length === index + 1 ? 'font-semibold text-espresso' : 'font-medium transition-colors hover:text-caffia'}>
                        <Link href={href}>{label}</Link>
                    </li>
                </div>
            ))}
        </ul>
    </div>
  )
}
