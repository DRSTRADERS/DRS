import { prisma } from '@/lib/prisma'

export default async function AdminWhatsAppPage() {
  const templates = await prisma.whatsAppTemplate.findMany()
  const logs = await prisma.whatsAppLog.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">WhatsApp Manager</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-4">Message Templates</h2>
          <div className="space-y-3">
            {templates.map(t => (
              <div key={t.id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium">{t.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${ t.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600' }`}>
                    {t.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <pre className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap font-sans">{t.body}</pre>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-semibold mb-4">Recent Logs</h2>
          <div className="card overflow-hidden">
            <div className="divide-y">
              {logs.map(log => (
                <div key={log.id} className="flex items-center justify-between p-3 text-sm">
                  <div>
                    <span className="capitalize font-medium">{log.type}</span>
                    <span className="text-gray-500 ml-2">{log.template}</span>
                    <div className="text-xs text-gray-400">{log.phone}</div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${ log.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700' }`}>{log.status}</span>
                    <div className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleString('en-IN')}</div>
                  </div>
                </div>
              ))}
              {logs.length === 0 && <div className="p-8 text-center text-gray-400 text-sm">No WhatsApp logs yet</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
