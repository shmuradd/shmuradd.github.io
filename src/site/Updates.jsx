import RichText from '../lib/RichText'

export default function Updates({ items }) {
  return (
    <div className="max-h-[28rem] overflow-y-auto sm:max-h-80" tabIndex={items.length > 8 ? 0 : undefined}>
      <ul className="space-y-3 leading-7">
        {items.map((item) => (
          <li key={item.id} className="grid sm:grid-cols-[7rem_1fr]">
            <span className="font-medium text-ink">{item.date}</span>
            <span className="max-w-[75ch]"><RichText>{item.text}</RichText></span>
          </li>
        ))}
      </ul>
    </div>
  )
}
