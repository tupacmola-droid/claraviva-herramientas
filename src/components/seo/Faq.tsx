export type FaqItem = { question: string; answer: string };

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl text-ink">Preguntas frecuentes</h2>
      <div className="space-y-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="rounded-2xl border border-line bg-white px-4 py-3"
          >
            <summary className="cursor-pointer font-semibold text-ink">
              {item.question}
            </summary>
            <p className="mt-2 text-sm leading-6 text-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
