
'use client';

import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border/40 py-4 px-4 md:px-6 mt-auto bg-card">
      <div className="container mx-auto text-center text-sm text-muted-foreground">
        <p>&copy; {currentYear} Kisan Salahkaar. All rights reserved.</p>
        <p className="mt-1">
          All intellectual property rights for this project belong exclusively to{' '}
          <Link
            href="https://www.udemy.com/user/sagnik-bhattacharya-5/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline underline-offset-4"
          >
            Sagnik Bhattacharya
          </Link>
          .
        </p>
        <p>Unauthorized use, reproduction, or distribution is strictly prohibited.</p>
      </div>
    </footer>
  );
}
