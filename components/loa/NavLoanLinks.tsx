// components/loa/NavLoanLinks.tsx
'use client'
import React from 'react'
import Link from 'next/link'

export function NavLoanLinks() {
  return (
    <div className="flex items-center gap-3">
      <Link href="/loa/borrower" className="text-sm hover:underline">My Loan</Link>
      <Link href="/loa/console" className="text-sm hover:underline">Loan Assistant</Link>
    </div>
  )
}
