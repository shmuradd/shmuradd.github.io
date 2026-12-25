import RichText from '../lib/RichText'

export default function Timeline({ items }) {
  return (
    <ol className="ml-1 border-l border-rule">
      {items.map((item) => (
        <li key={item.id} className="relative pb-8 pl-6 last:pb-0 sm:pl-8">
          <span aria-hidden="true" className="absolute top-2.5 -left-[4.5px] size-2 rounded-full bg-accent" />
          <div className="flex flex-wrap justify-between gap-x-6">
            <h3 className="text-lg font-medium text-ink">{item.title}</h3>
            {item.period && <span className="text-muted">{item.period}</span>}
          </div>
          <p>{item.org}</p>
          {item.detail && (
            <p className="mt-1.5 max-w-[75ch] leading-7 text-muted">
              <RichText>{item.detail}</RichText>
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}
