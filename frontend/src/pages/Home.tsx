import { useCv } from '../api/useCv'
import { AvailabilityBadge } from '../components/AvailabilityBadge'
import { BackToTop } from '../components/BackToTop'
import { CertificationsSection } from '../components/CertificationsSection'
import { ContactSection } from '../components/ContactSection'
import { HeroActions } from '../components/HeroActions'
import { JourneySection } from '../components/JourneySection'
import { ProfilePhoto } from '../components/ProfilePhoto'
import { ProjectsConsole } from '../components/ProjectsConsole'
import { ProjectsSection } from '../components/ProjectsSection'
import { SkillsSection } from '../components/SkillsSection'
import { TechBackground } from '../components/TechBackground'
import { TypedText } from '../components/TypedText'
import { THIS_SITE } from '../site'

// Choix éditorial de docs/design.md (section 8), pas une copie des compétences de cv.yaml.
const MAIN_TECHS = ['Kubernetes', 'Docker', 'AWS', 'Python', 'CI/CD']

const PHOTO = __HAS_PHOTO__ ? '/photo.webp' : null

// Les autres sections de la page arrivent avec les issues suivantes.
export function Home() {
  const { profile, projects, experiences, education, skills, certifications } = useCv()
  const consoleProjects = projects.filter(({ featured, slug }) => featured && slug !== THIS_SITE)

  return (
    <>
      <title>{`${profile.full_name} | ${profile.headline}`}</title>
      <meta name="description" content={profile.headline} />
      <section
        id="presentation"
        className="relative isolate overflow-hidden lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center"
      >
        <TechBackground />
        {/* Mobile : photo, texte, console. Ordinateur : texte à gauche, photo et console à droite. */}
        <div className="mx-auto grid w-full max-w-page gap-10 px-4 py-12 lg:grid-cols-[1.15fr_1fr] lg:gap-x-14">
          <div className="justify-self-center lg:col-start-2 lg:row-start-1 lg:self-end">
            <ProfilePhoto name={profile.full_name} src={PHOTO} />
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center">
            <p className="font-mono text-muted">
              <span className="text-accent">$</span> whoami
            </p>
            <h1 className="mt-3 text-4xl font-semibold md:text-5xl">{profile.full_name}</h1>
            <AvailabilityBadge availability={profile.availability} />
            <p className="mt-4 text-lg font-medium">
              <TypedText text={profile.headline} />
            </p>
            <p className="mt-4 text-muted">{profile.bio}</p>
            <ul aria-label="Technologies principales" className="mt-6 flex flex-wrap gap-2">
              {MAIN_TECHS.map((tech) => (
                <li key={tech} className="rounded-full bg-accent-soft px-3 py-1 text-sm">
                  {tech}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <HeroActions profile={profile} />
            </div>
          </div>
          <div className="min-w-0 lg:col-start-2 lg:row-start-2 lg:self-start">
            <ProjectsConsole projects={consoleProjects} />
          </div>
        </div>
      </section>
      <ProjectsSection projects={projects} />
      <JourneySection experiences={experiences} education={education} />
      <SkillsSection skills={skills} />
      <CertificationsSection certifications={certifications} />
      <ContactSection linkedinUrl={profile.linkedin_url} />
      <BackToTop after="presentation" />
    </>
  )
}
