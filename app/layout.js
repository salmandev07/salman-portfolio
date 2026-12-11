import { Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
})

export const metadata = {
  title: 'Salman Khan — Full Stack Developer',
  description:
    'Premium portfolio of Salman Khan — Full Stack Developer. React, Next.js, Django, Flask, PostgreSQL, Docker and Machine Learning.',
  keywords: [
    'Salman Khan',
    'Full Stack Developer',
    'React',
    'Django',
    'Next.js',
    'Portfolio',
    'Kerala',
    'MSc Computer Science',
  ],
  authors: [{ name: 'Salman Khan' }],
  openGraph: {
    title: 'Salman Khan — Full Stack Developer',
    description: 'Crafting premium digital experiences with modern web technologies.',
    type: 'website',
  },
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F2F2F2' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
}

// Runs before paint so the correct theme is applied without a flash.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.classList.toggle('dark',t==='dark');document.documentElement.style.colorScheme=t;}catch(e){}})();`

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}>
        {children}
      </body>
    </html>
  )
}
