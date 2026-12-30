import { IconScroll, IconOpen } from '@/components/shared/icons';

const KIND_LABEL = { primary: 'Primary', secondary: 'Secondary' };

// "Sources and method": the part that lets a reader judge the work.
export default function ResearchInfo({ research, language, correctionUrl }) {
  if (!research) return null;
  const { timeframe, methodology, sources = [] } = research;
  if (!timeframe && !methodology && sources.length === 0) return null;

  return (
    <section
      lang={language}
      aria-labelledby="research-info"
      className="depth-1 cv-auto mt-12 rounded-3xl border border-border bg-surface p-5 sm:p-7"
    >
      <h2 id="research-info" className="flex items-center gap-3 font-display text-2xl text-text">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
          <IconScroll size={22} />
        </span>
        Sources and method
      </h2>

      {timeframe && (
        <p className="mt-5 text-sm">
          <span className="font-medium text-text">Period and context: </span>
          <span className="text-text-muted">{timeframe}</span>
        </p>
      )}

      {methodology && (
        <p className="mt-3 whitespace-pre-wrap text-sm text-text-muted">
          <span className="font-medium text-text">Method: </span>
          {methodology}
        </p>
      )}

      {sources.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-medium text-text-muted">
            Sources ({sources.length})
          </h3>
          <ol className="space-y-2.5">
            {sources.map((source, index) => (
              <li key={index} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 w-5 shrink-0 text-right tabular-nums text-text-muted">
                  {index + 1}.
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-text">{source.title}</span>
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[0.7rem] ${
                      source.kind === 'primary'
                        ? 'bg-accent/15 text-accent'
                        : 'bg-surface-2 text-text-muted'
                    }`}
                  >
                    {KIND_LABEL[source.kind]}
                  </span>
                  {source.url && (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="ml-2 inline-flex items-center gap-1 text-accent underline underline-offset-4"
                    >
                      Open
                      <IconOpen size={14} />
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {correctionUrl && (
        <p className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-sm text-text-muted">
          <span>Spotted a factual error or know a better source?</span>
          <a href={correctionUrl} className="font-medium text-accent underline-offset-4 hover:underline">
            Suggest a correction
          </a>
        </p>
      )}
    </section>
  );
}
