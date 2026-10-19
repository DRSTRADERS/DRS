import { redirect } from 'next/navigation'

export default function SareesRedirect({ searchParams }: { searchParams: Record<string, string> }) {
  const query = new URLSearchParams(searchParams)
  if (!query.has('subcategory')) {
    query.set('subcategory', 'saree')
  }
  redirect(`/clothes?${query.toString()}`)
}
