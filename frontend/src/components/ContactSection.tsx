import { useMutation } from '@tanstack/react-query'
import { CircleAlert, CircleCheck, LoaderCircle, Send } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, sendContactMessage } from '../api/client'
import { Section } from './Section'

/** Sans réponse après ce délai, l'API est sans doute en train de se réveiller (offre gratuite). */
const WAKING_AFTER_MS = 3000

const FIELD =
  'mt-1 block w-full rounded-xl border border-border bg-surface px-4 py-2.5 font-normal text-text focus-visible:border-accent'

function errorMessage(error: Error): string {
  const status = error instanceof ApiError ? error.status : null
  if (status === 422) return 'Un champ n’est pas valide : vérifiez votre email et votre message.'
  if (status === 429) return 'Trop de messages envoyés : réessayez dans une heure.'
  return 'Le message n’a pas pu être envoyé. Votre texte est conservé : réessayez dans un instant.'
}

/** Vrai quand un envoi dure plus de WAKING_AFTER_MS. */
function useIsWaking(isPending: boolean): boolean {
  const [waking, setWaking] = useState(false)

  useEffect(() => {
    if (!isPending) return
    const timer = setTimeout(() => setWaking(true), WAKING_AFTER_MS)
    return () => {
      clearTimeout(timer)
      setWaking(false)
    }
  }, [isPending])

  return waking
}

/** Formulaire de contact. Les limites des champs sont celles de l'API (ContactIn, schemas.py). */
export function ContactSection({ linkedinUrl }: { linkedinUrl: string | null }) {
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: sendContactMessage,
    // Par défaut, un envoi hors connexion resterait en attente : on préfère afficher l'erreur.
    networkMode: 'always',
  })
  const waking = useIsWaking(isPending)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isPending) return // évite un double envoi
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (field: string) => String(data.get(field) ?? '').trim()
    mutate(
      {
        name: value('name'),
        email: value('email'),
        message: value('message'),
        website: value('website'),
      },
      { onSuccess: () => form.reset() },
    )
  }

  return (
    <Section id="contact" title="Contact">
      <p className="mt-4 text-muted">Une question, une opportunité ? Écrivez-moi.</p>
      <form onSubmit={handleSubmit} className="mt-8 max-w-2xl space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block font-medium">
            Nom
            <input name="name" required maxLength={120} autoComplete="name" className={FIELD} />
          </label>
          <label className="block font-medium">
            Email
            <input name="email" type="email" required autoComplete="email" className={FIELD} />
          </label>
        </div>
        <label className="block font-medium">
          Message
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={2000}
            rows={6}
            className={FIELD}
          />
        </label>
        {/* Champ piège : invisible pour un humain, souvent rempli par les robots. */}
        <div aria-hidden="true" className="absolute left-[-9999px]">
          <label>
            Ne pas remplir
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {/* aria-disabled plutôt que disabled : le bouton garde le focus clavier pendant l'envoi. */}
        <button
          type="submit"
          aria-disabled={isPending}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-accent bg-accent px-5 py-2.5 font-medium text-surface transition-opacity hover:opacity-90 aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          {isPending ? (
            <LoaderCircle aria-hidden="true" size={18} className="animate-spin" />
          ) : (
            <Send aria-hidden="true" size={18} />
          )}
          {isPending ? 'Envoi en cours…' : 'Envoyer'}
        </button>
        {/* Toujours présent, pour que les lecteurs d'écran annoncent chaque changement d'état. */}
        <div role="status">
          {waking && (
            <p className="text-muted">L’API se réveille, cela peut prendre une minute.</p>
          )}
          {isSuccess && (
            <p className="flex items-start gap-2 text-success">
              <CircleCheck aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
              Merci, votre message est bien envoyé.
            </p>
          )}
          {error && (
            <p className="flex items-start gap-2">
              <CircleAlert aria-hidden="true" size={20} className="mt-0.5 shrink-0 text-accent" />
              <span>
                {errorMessage(error)}
                {linkedinUrl && (
                  <>
                    {' '}
                    Vous pouvez aussi me contacter sur{' '}
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent underline underline-offset-4"
                    >
                      LinkedIn
                    </a>
                    .
                  </>
                )}
              </span>
            </p>
          )}
        </div>
      </form>
    </Section>
  )
}
