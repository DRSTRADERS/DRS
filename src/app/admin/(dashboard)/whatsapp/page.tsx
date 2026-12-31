import { prisma } from '@/lib/prisma'
import { 
  MessageSquare, 
  CheckCircle2, 
  XCircle, 
  Send, 
  Phone, 
  Sparkles, 
  ShieldCheck,
  ExternalLink,
  Info,
  Mail,
  Smartphone
} from 'lucide-react'
import CommunicationsTester from '@/components/admin/CommunicationsTester'
import { getLiveNotificationChannelsStatus } from '@/lib/notifications'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminWhatsAppPage() {
  const [templates, logs, totalSent, totalFailed, channelStatus] = await Promise.all([
    prisma.whatsAppTemplate.findMany({ orderBy: { name: 'asc' } }),
    prisma.whatsAppLog.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
    prisma.whatsAppLog.count({ where: { status: 'sent' } }),
    prisma.whatsAppLog.count({ where: { status: 'failed' } }),
    getLiveNotificationChannelsStatus(),
  ])
  const totalLogs = totalSent + totalFailed
  const successRate = totalLogs > 0 ? Math.round((totalSent / totalLogs) * 100) : 100

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Multi-Channel Messaging Engine
            </span>
            <span className="text-xs text-gray-500 font-medium">· WhatsApp · SMS · Email</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">
            Communications & Alerts Hub
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Automated WhatsApp, SMS, and Email messaging engine for order receipts, tracking links, and real-time customer alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://wa.me/916374966736"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all hover:-translate-y-0.5"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Open Business WhatsApp (+91 6374966736)</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>
      </div>

      {/* Gateway Status Cards (WhatsApp, SMS, Email) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {/* WhatsApp Channel */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-5 shadow-sm shadow-purple-950/5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              channelStatus.whatsapp.configured 
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              {channelStatus.whatsapp.configured ? 'Meta API Ready' : 'Pending Keys'}
            </span>
          </div>
          <div className="text-lg font-display font-bold text-gray-900 mb-0.5">
            WhatsApp Messenger
          </div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Cloud API V18.0</div>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${channelStatus.whatsapp.configured ? 'bg-emerald-500' : 'bg-amber-400'}`} />
            Order confirmation & live track pings
          </div>
        </div>

        {/* SMS Channel */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-5 shadow-sm shadow-purple-950/5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              channelStatus.sms.configured 
                ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' 
                : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              {channelStatus.sms.fast2sms ? 'Fast2SMS Ready' : channelStatus.sms.twilio ? 'Twilio Ready' : 'Pending Keys'}
            </span>
          </div>
          <div className="text-lg font-display font-bold text-gray-900 mb-0.5">
            SMS Gateway
          </div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Fast2SMS / Twilio</div>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${channelStatus.sms.configured ? 'bg-indigo-500' : 'bg-amber-400'}`} />
            Transactional SMS & Login OTP
          </div>
        </div>

        {/* Email Channel */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-5 shadow-sm shadow-purple-950/5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              channelStatus.email.configured 
                ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              {channelStatus.email.smtp ? 'SMTP Active' : channelStatus.email.gmail ? 'Gmail Ready' : 'Pending Keys'}
            </span>
          </div>
          <div className="text-lg font-display font-bold text-gray-900 mb-0.5">
            Email Delivery
          </div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Nodemailer Engine</div>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${channelStatus.email.configured ? 'bg-purple-500' : 'bg-amber-400'}`} />
            HTML order invoices & receipts
          </div>
        </div>
      </div>

      {/* Interactive Dispatch & Testing Console */}
      <CommunicationsTester />

      {/* Main Grid: Templates and Live Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Templates Column */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-xl text-gray-900">Message Blueprints</h3>
              <p className="text-xs text-gray-500">Structured messages triggered across order stages</p>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-xl">
              {templates.length} Templates
            </span>
          </div>

          <div className="space-y-4">
            {templates.map((t) => (
              <div
                key={t.id}
                className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-5 sm:p-6 shadow-sm shadow-purple-950/5 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                      WA
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-900">{t.title}</h4>
                      <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                        {t.name}
                      </span>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    t.isActive
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {t.isActive ? 'Active' : 'Disabled'}
                  </span>
                </div>

                {/* WhatsApp Chat Bubble Mock */}
                <div className="bg-[#e7fedb]/60 border border-[#b2e59e]/50 rounded-2xl p-4 text-xs text-gray-800 leading-relaxed font-sans shadow-inner whitespace-pre-wrap">
                  {t.body}
                </div>

                <div className="flex items-center justify-between mt-3 pt-2 text-[11px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <Info className="w-3 h-3 text-purple-600" />
                    Dynamic variables like customer name and tracking links are populated at runtime.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Logs Column */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-xl text-gray-900">Transmission Log History</h3>
              <p className="text-xs text-gray-500">Real-time log of customer and owner communications</p>
            </div>
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-xl">
              Latest {logs.length}
            </span>
          </div>

          <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 shadow-sm shadow-purple-950/5 overflow-hidden">
            {logs.length === 0 ? (
              <div className="py-20 text-center text-gray-400 px-4">
                <Send className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="font-medium text-sm">No notification logs recorded yet</p>
                <p className="text-xs text-gray-400 max-w-xs mx-auto mt-1">
                  Once orders are placed or status is updated, automated WhatsApp and multi-channel dispatches will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                {logs.map((log) => (
                  <div key={log.id} className="p-4 sm:p-5 hover:bg-purple-50/20 transition-colors flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          log.type === 'customer'
                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          {log.type}
                        </span>
                        <span className="font-mono text-xs font-bold text-gray-900">
                          {log.template}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-gray-600 font-mono mt-0.5">
                        <Phone className="w-3 h-3 text-gray-400" />
                        <span>{log.phone.startsWith('+') ? log.phone : `+${log.phone}`}</span>
                      </div>

                      {log.error && (
                        <p className="text-[11px] text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-1.5 mt-2 font-mono">
                          Error: {log.error}
                        </p>
                      )}
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                        log.status === 'sent' || log.status === 'received'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {log.status === 'sent' || log.status === 'received' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {log.status}
                      </span>
                      <div className="text-[10px] text-gray-400 mt-1">
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
