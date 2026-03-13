import type { AppProps } from 'next/app'
import Head from 'next/head'
import './globals.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Coloring Book Generator | AI-Powered Children's Illustrations</title>
        <meta name="description" content="Generate professional black and white line art illustrations for children's coloring books using AI and fal.ai" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='75' font-size='75'>🎨</text></svg>" />
      </Head>
      <Component {...pageProps} />
    </>
  )
}
