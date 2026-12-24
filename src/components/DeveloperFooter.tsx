import { Code2, Mail, MessageCircle } from 'lucide-react';

const DEVELOPER_PHOTO = '/assets/aistudio/NEW_PHOTO_73f71c53.jpg';
const DEVELOPER_NAME = 'UMA SANKAR MALI';
const DEVELOPER_ROLE = 'ASSISTANT TEACHER';
const WHATSAPP_NUMBER = '7008984489';
const WHATSAPP_LINK = 'https://wa.me/917008984489';
const EMAIL_ID = 'umasankarmali55@gmail.com';

export function DeveloperFooter() {
  return (
    <footer className="no-print mx-auto max-w-7xl px-4 sm:px-6 pb-8 pt-2">
      <div className="relative overflow-hidden rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-r from-indigo-700 via-blue-700 to-teal-600 p-5 sm:px-7 sm:py-6 text-white shadow-lg shadow-indigo-900/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -bottom-12 h-40 w-40 rounded-full bg-teal-300/15 blur-2xl"
        />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-center justify-between gap-5">
          {/* Photo + Identity */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left min-w-0">
            <img
              src={DEVELOPER_PHOTO}
              alt={DEVELOPER_NAME}
              className="h-20 w-20 sm:h-22 sm:w-22 rounded-2xl object-cover object-top ring-4 ring-white/80 shadow-lg shrink-0 bg-slate-900"
            />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                <Code2 className="h-3.5 w-3.5" />
                <span>Developed By</span>
              </div>
              <h3 className="mt-0.5 text-lg sm:text-xl font-extrabold tracking-tight text-white">
                {DEVELOPER_NAME}
              </h3>
              <p className="text-xs sm:text-sm font-bold tracking-wide text-indigo-100">
                {DEVELOPER_ROLE}
              </p>
            </div>
          </div>

          {/* Contact Actions */}
          <div className="flex flex-col sm:items-end gap-2.5 w-full sm:w-auto shrink-0">
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm shadow-emerald-950/25 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>WhatsApp: {WHATSAPP_NUMBER}</span>
            </a>

            <a
              href={`mailto:${EMAIL_ID}`}
              className="inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2.5 text-xs sm:text-sm font-bold text-white backdrop-blur-xs transition-colors whitespace-nowrap"
            >
              <Mail className="h-4 w-4 shrink-0 text-amber-200" />
              <span>{EMAIL_ID}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
