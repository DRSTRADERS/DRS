import { prisma } from '@/lib/prisma'
import GstReportsClient from '@/components/admin/GstReportsClient'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminGstReportsPage() {
  let gstin = '33HVZPM3036F1Z7'
  try {
    const setting = await prisma.siteSettings.findUnique({
      where: { key: 'gst_number' },
    })
    if (setting?.value) gstin = setting.value
  } catch {
    // Fallback to default GSTIN
  }

  return <GstReportsClient initialGstin={gstin} />
}
