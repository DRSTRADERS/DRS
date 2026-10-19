import { redirect } from 'next/navigation'

export default function CocopeatRedirect({ searchParams }: { searchParams: Record<string, string> }) {
  const query = new URLSearchParams(searchParams)
  redirect(`/coconut-products?${query.toString()}`)
}
