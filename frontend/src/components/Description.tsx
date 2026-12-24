const BULLET = '- '

/** Texte multi-lignes de cv.yaml : les lignes « - … » forment une liste, les autres des paragraphes. */
export function Description({ text }: { text: string }) {
  const lines = text.split('\n').filter((line) => line.trim())
  const bullets = lines.filter((line) => line.startsWith(BULLET))
  const paragraphs = lines.filter((line) => !line.startsWith(BULLET))

  return (
    <div className="space-y-3 text-muted">
      {bullets.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 marker:text-accent">
          {bullets.map((line) => (
            <li key={line}>{line.slice(BULLET.length)}</li>
          ))}
        </ul>
      )}
      {paragraphs.map((line) => (
        <p key={line} className="text-sm">
          {line}
        </p>
      ))}
    </div>
  )
}
