import RichText from '../lib/RichText'

export default function Awards({ items }) {
  return (
    <ul className="space-y-5">
      {items.map((item) => (
        <li key={item.id} className="grid sm:grid-cols-[7rem_1fr]">
          <span className="leading-7 text-muted">{item.period}</span>
          <div className="leading-7">
            <h3 className="font-medium text-ink">{item.title}</h3>
            <p>{item.org}</p>
            {item.detail && (
              <p className="max-w-[75ch] text-muted">
                <RichText>{item.detail}</RichText>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
