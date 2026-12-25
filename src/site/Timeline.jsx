import RichText from '../lib/RichText'

export default function Timeline({ education, experience, languages }) {
  return (
    <div className="space-y-10">
      <Group title="Experience" items={experience} />
      <Group title="Education" items={education} />
      {languages.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-[9rem_1fr]">
          <h3 className="font-medium text-ink">Languages</h3>
          <p>{languages.join(', ')}</p>
        </div>
      )}
    </div>
  )
}

function Group({ title, items }) {
  if (items.length === 0) return null
  return (
    <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
      <h3 className="font-medium text-ink">{title}</h3>
      <ol className="ml-1 border-l border-rule">
        {items.map((item) => (
          <li key={item.id} className="relative pb-6 pl-6 last:pb-0">
            <span aria-hidden="true" className="absolute top-2 -left-[4.5px] size-2 rounded-full bg-accent" />
            <div className="flex flex-wrap justify-between gap-x-6">
              <h4 className="font-medium text-ink">{item.title}</h4>
              {item.period && <span className="text-muted">{item.period}</span>}
            </div>
            <p>{item.org}</p>
            {item.detail && <p className="mt-0.5 text-sm text-muted"><RichText>{item.detail}</RichText></p>}
          </li>
        ))}
      </ol>
    </div>
  )
}
