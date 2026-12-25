import { AppWindow, LogIn, Monitor, PackageCheck, Server, User, UserCog } from 'lucide-react'
import type { Diagram, DiagramNode } from './diagrams'

const STEP_MS = 1600 // durée d'un poste : cycle de 10 s, voir .parcel dans index.css

/** Poste de la machine : même taille et même écart pour tous, le colis avance d'un écart à la fois. */
const station = (index: number, label: string, tool: string): DiagramNode => ({
  label,
  detail: tool,
  logo: tool,
  small: true,
  lightDelay: index * STEP_MS,
  place: { wide: [194 + index * 88, 162, 76, 104], compact: [index * 72, 148, 64, 104] },
})

/** « Usine logicielle » : la demande du client avance sur un tapis roulant jusqu'à la livraison. */
export const CLOUD_HYBRIDE: Diagram = {
  description:
    'Une usine logicielle, de gauche à droite. Entrée : le client fait sa demande sur un portail web. Machine : un runner GitLab, sur une VM Proxmox, fait passer la demande par quatre postes, validate, plan et apply avec OpenTofu, puis configure avec Ansible. Atelier : sur Proxmox VE apparaissent la VM du client et son espace isolé sur le cluster K3s, avec Traefik. Sortie : livraison au client en 7 à 12 minutes au lieu de 2 à 3 semaines. Dans la salle de contrôle, l’admin supervise la VM et le cluster avec Prometheus et Grafana.',
  nodes: {
    client: {
      label: 'Client',
      detail: 'demande',
      icon: User,
      place: { wide: [0, 162, 132, 72], compact: [0, 0, 116, 72] },
    },
    portail: {
      label: 'Portail web',
      detail: 'formulaire',
      icon: AppWindow,
      place: { wide: [0, 268, 132, 72], compact: [164, 0, 116, 72] },
    },
    validate: station(0, 'validate', 'OpenTofu'),
    plan: station(1, 'plan', 'OpenTofu'),
    apply: station(2, 'apply', 'OpenTofu'),
    configure: station(3, 'configure', 'Ansible'),
    vm: {
      label: 'VM du client',
      detail: 'Linux, Windows',
      icon: Server,
      appears: true,
      place: { wide: [596, 174, 120, 104], compact: [0, 402, 132, 104] },
    },
    k3s: {
      label: 'Espace K3s',
      detail: 'namespace isolé',
      logo: 'Kubernetes (K3s)',
      footer: { text: 'Traefik', logo: 'Traefik' },
      appears: true,
      place: { wide: [732, 174, 120, 104], compact: [148, 402, 132, 104] },
    },
    livraison: {
      label: 'Livraison',
      detail: 'au client',
      icon: PackageCheck,
      lightDelay: 7400,
      place: { wide: [914, 268, 132, 72], compact: [74, 582, 132, 72] },
    },
    admin: {
      label: 'Admin',
      detail: 'supervision',
      icon: UserCog,
      place: { wide: [460, 0, 120, 72], compact: [0, 782, 88, 72] },
    },
    prometheus: {
      label: 'Prometheus',
      detail: 'métriques',
      logo: 'Prometheus',
      place: { wide: [596, 0, 120, 72], compact: [96, 782, 88, 72] },
    },
    grafana: {
      label: 'Grafana',
      detail: 'tableaux',
      logo: 'Grafana',
      place: { wide: [732, 0, 120, 72], compact: [192, 782, 88, 72] },
    },
  },
  groups: {
    entree: {
      title: 'Entrée',
      icon: LogIn,
      variant: 'neutral',
      nodes: ['client', 'portail'],
    },
    machine: {
      title: 'La machine : runner GitLab',
      logo: 'GitLab CI',
      tag: 'VM Proxmox',
      variant: 'highlight',
      belt: true,
      nodes: ['validate', 'plan', 'apply', 'configure'],
      place: { wide: [178, 132, 372, 224], compact: [-16, 118, 312, 214] },
    },
    atelier: {
      title: 'L’atelier : Proxmox VE',
      logo: 'Proxmox VE',
      variant: 'neutral',
      nodes: ['vm', 'k3s'],
      place: { wide: [580, 132, 288, 224], compact: [-16, 372, 312, 150] },
    },
    sortie: {
      title: 'Sortie',
      icon: PackageCheck,
      variant: 'neutral',
      nodes: ['livraison'],
      place: { wide: [898, 132, 164, 224], compact: [-16, 552, 312, 166] },
    },
    controle: {
      title: 'Salle de contrôle',
      icon: Monitor,
      variant: 'neutral',
      nodes: ['admin', 'prometheus', 'grafana'],
    },
  },
  badges: [
    {
      lines: ['en 7 à 12 minutes', 'au lieu de 2-3 semaines'],
      place: { wide: [910, 186, 140, 48], compact: [74, 662, 132, 44] },
    },
  ],
  edges: [
    ['client', 'portail'],
    ['portail', 'machine'],
    ['machine', 'livraison'], // le tapis traverse l'atelier
    ['controle', 'vm', { feedback: true, vertical: true }],
    ['controle', 'k3s', { feedback: true, vertical: true }],
  ],
}
