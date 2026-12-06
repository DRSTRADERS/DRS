import { redirect } from 'next/navigation'

export default function ClothesRedirect({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const query = new URLSearchParams()
  const sub = Array.isArray(searchParams?.subcategory) ? searchParams.subcategory[0] : searchParams?.subcategory
  const col = Array.isArray(searchParams?.collection) ? searchParams.collection[0] : searchParams?.collection
  const search = Array.isArray(searchParams?.search) ? searchParams.search[0] : searchParams?.search
  const filter = Array.isArray(searchParams?.filter) ? searchParams.filter[0] : searchParams?.filter
  if (col) query.set('collection', col)
  else if (sub && sub !== 'saree') query.set('collection', sub)
  if (search) query.set('search', search)
  if (filter) query.set('filter', filter)
  const qs = query.toString()
  redirect(qs ? `/sarees?${qs}` : '/sarees')
}
