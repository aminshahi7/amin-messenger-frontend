'use client'

import Link from 'next/link'
import { useState } from 'react'
import Brand from '@/app/components/Brand'
import {
  IconArrowRight,
  IconClose,
  IconMenu,
} from '@/app/components/icons'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/signup', label: 'Sign up' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="px-3 pt-3 sm:px-5 sm:pt-4" aria-label="Main navigation">
      <div className="mx-auto max-w-6xl">
        <div className="glass flex items-center justify-between gap-3 rounded-2xl border border-line px-3 py-2.5 shadow-[var(--shadow-soft)] sm:px-4">
          <Brand href="/" />

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-0.5 rounded-full border border-line bg-surface-2/60 p-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-muted transition-all duration-200 hover:bg-surface hover:text-ink hover:shadow-[var(--shadow-soft)]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Buttons */}
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/login"
              className="btn-modern btn-ghost-modern h-10 px-5"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="btn-modern btn-primary-modern h-10 px-5"
            >
              Get started
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="icon-btn h-10 w-10 md:hidden"
          >
            {menuOpen ? (
              <IconClose className="h-5 w-5" />
            ) : (
              <IconMenu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="glass-strong animate-pop mt-2 rounded-2xl border border-line p-2 shadow-[var(--shadow-lift)] md:hidden"
          >
            <div className="grid gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
                >
                  {link.label}
                  <IconArrowRight className="h-4 w-4 text-faint" />
                </Link>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-2">
              <Link
                href="/login"
                onClick={closeMenu}
                className="btn-modern btn-ghost-modern h-11"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                onClick={closeMenu}
                className="btn-modern btn-primary-modern h-11"
              >
                Sign up
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
