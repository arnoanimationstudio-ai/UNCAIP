import { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { UNIVERSITY_BRANDING } from '../config/branding';
import { Dictionary, Lang } from '../i18n/dictionary';

interface AboutPanelProps {
  dict: Dictionary;
  lang: Lang;
}

interface CfFile {
  name: string;
  content: string;
}

export function AboutPanel({ dict, lang }: AboutPanelProps) {
  const [cfFiles, setCfFiles] = useState<CfFile[] | null>(null);
  const [activeTab, setActiveTab] = useState('wrangler.toml');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const toggleCloudflareFiles = () => {
    if (cfFiles) {
      setCfFiles(null);
      return;
    }
    setCfFiles([
      {
        name: 'wrangler.toml',
        content: `name = "university-ai-mathmatics"
main = "src/worker.ts"
compatibility_date = "2026-01-01"
compatibility_flags = ["nodejs_compat"]
keep_vars = true

[[kv_namespaces]]
binding = "KV_STORE"

[assets]
directory = "./dist"
binding = "ASSETS"
not_found_handling = "single-page-application"
run_worker_first = ["/api/*"]`,
      },
      {
        name: 'src/worker.ts',
        content: `// Single source of truth for all /api/* routes (workerd + KV_STORE + Resend + LLM stream)
// Bindings & Secrets in Cloudflare Dashboard > Settings > Variables & Secrets:
// - KV_STORE (KV Namespace)
// - RESEND_API_KEY (Secret)
// - EMAIL_FROM (Variable, defaults to onboarding@resend.dev)
// - JWT_SECRET (Secret)
// - LLM_BASE_URL, LLM_API_KEY, LLM_DEFAULT_MODEL`,
      },
    ]);
  };

  const handleCopy = async (file: CfFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedFile(file.name);
      window.setTimeout(() => setCopiedFile(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const selectedFile = cfFiles?.find((f) => f.name === activeTab) || cfFiles?.[0];

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-10 space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{dict.about.title}</h2>
          <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
            {dict.about.subtitle}
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
          {dict.about.versionLabel} {UNIVERSITY_BRANDING.version} · {UNIVERSITY_BRANDING.departmentCode}
        </div>
      </div>

      {/* Mission Section */}
      <section
        className="p-6 rounded-2xl border space-y-3"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <h3 className="text-base font-semibold">{dict.about.missionHeading}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {dict.about.missionBody}
        </p>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {lang === 'fa' ? UNIVERSITY_BRANDING.universityFa : UNIVERSITY_BRANDING.universityEn}
        </p>
      </section>

      {/* Creators / Team Grid */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold">{dict.about.teamHeading}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dict.about.teamMembers.map((member) => (
            <div
              key={member.name}
              className="p-5 rounded-2xl border space-y-1.5"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <h4 className="font-semibold text-sm">{member.name}</h4>
              <p className="text-xs" style={{ color: 'var(--accent)' }}>
                {member.role}
              </p>
              <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--text-secondary)' }}>
                {member.focus}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cloudflare Deliverables Inspector */}
      <section
        className="p-6 rounded-2xl border space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold">{dict.about.architectureHeading}</h3>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {dict.about.architectureNote}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleCloudflareFiles}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            <FileCode2 className="w-4 h-4" />
            <span>{cfFiles ? dict.about.hideCloudflareFiles : dict.about.viewCloudflareFiles}</span>
          </button>
        </div>

        {cfFiles && selectedFile && (
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                {cfFiles.map((file) => (
                  <button
                    key={file.name}
                    type="button"
                    onClick={() => setActiveTab(file.name)}
                    className="px-3 py-1.5 rounded-md text-xs font-mono transition-colors"
                    style={{
                      backgroundColor: activeTab === file.name ? 'var(--bg-surface)' : 'transparent',
                      color: activeTab === file.name ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {file.name}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleCopy(selectedFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                {copiedFile === selectedFile.name ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{selectedFile.name}</span>
              </button>
            </div>

            <pre
              dir="ltr"
              className="p-4 rounded-xl border text-xs overflow-x-auto max-h-96 font-mono leading-relaxed"
              style={{
                backgroundColor: 'var(--code-bg)',
                borderColor: 'var(--border-subtle)',
                color: '#e2e8f0',
              }}
            >
              {selectedFile.content}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
