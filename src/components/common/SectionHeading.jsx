export default function SectionHeading({ number, label, title, accent, supporting }) {
  return (
    <header className="section-heading reveal">
      <p className="chapter-label">{number} / {label}</p>
      <h2>{title} {accent && <em>{accent}</em>}</h2>
      {supporting && <p className="section-support">{supporting}</p>}
    </header>
  )
}
