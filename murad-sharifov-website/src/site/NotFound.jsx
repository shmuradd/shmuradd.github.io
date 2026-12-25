import { BASE } from '../lib/content'

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[960px] px-5 py-24 sm:px-8">
      <h1 className="text-3xl font-medium tracking-tight text-ink">There is no page at this address</h1>
      <p className="mt-4">
        <a className="link" href={BASE}>Go to the home page</a>
      </p>
    </main>
  )
}
