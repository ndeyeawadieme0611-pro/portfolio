import { Box, Cloud, Container, Cpu, Radio, RadioTower, Server, User, type LucideIcon } from 'lucide-react'
import { CLOUD_HYBRIDE } from './cloudHybride'
import type { View } from './geometry'

/** Place exacte, en pixels du dessin : [x, y, largeur, hauteur]. */
export type Place = [x: number, y: number, width: number, height: number]

interface Position {
  /** Position dans le sens du flux (0 = départ), puis en travers. 0.5 = entre deux lignes. */
  step: number
  lane: number
}

/** Placement sur la grille. `compact` : sur petit écran, si inverser les axes ne suffit pas. */
interface GridPlacement extends Position {
  compact?: Position
}

/** Placement libre, pour un dessin sur mesure. */
interface FreePlacement {
  place: Record<View, Place>
}

export type DiagramNode = NodeContent & (GridPlacement | FreePlacement)

interface NodeContent {
  label: string
  detail: string
  /** Textes plus petits, pour un bloc étroit. */
  small?: boolean
  /** Ligne supplémentaire en bas du bloc, avec son logo. */
  footer?: { text: string; logo: string }
  /** Le bloc s'allume pendant le cycle de 10 s, après ce délai en millisecondes. */
  lightDelay?: number
  /** Le bloc apparaît en fondu à la fin du cycle, quand la demande a été traitée. */
  appears?: boolean
  /** Nom dans TECH_LOGOS, si un logo fiable existe. Sinon, une icône générique. */
  logo?: string
  icon?: LucideIcon
  /** Second texte, affiché en alternance avec `detail` pendant le pic de charge. */
  peakDetail?: string
  /** Remplace l'icône par trois pods, dont deux n'apparaissent que pendant le pic de charge. */
  pods?: boolean
}

/** Cadre titré autour de plusieurs blocs. */
export interface DiagramGroup {
  title: string
  nodes: string[]
  /** Nom dans TECH_LOGOS, ou icône générique. */
  logo?: string
  icon?: LucideIcon
  /** Étiquette posée sur le bord du cadre, par exemple « VM ». */
  tag?: string
  /** Cadre violet par défaut ; secondaire : gris en pointillés ; mis en avant : bordure épaisse. */
  variant?: 'secondary' | 'neutral' | 'highlight'
  /** Tapis roulant sous les blocs, sur lequel un colis avance de bloc en bloc. */
  belt?: boolean
  /** Place exacte. Sinon, le cadre entoure ses blocs. */
  place?: Record<View, Place>
}

interface EdgeOptions {
  /** Échange dans les deux sens : deux pointes et deux points animés. */
  both?: boolean
  /** Boucle de retour : pointillés plus fins. */
  feedback?: boolean
  /** Flèche verticale, quel que soit le sens général du flux. */
  vertical?: boolean
  label?: string
}

export interface Diagram {
  /** Texte lu par les lecteurs d'écran à la place du dessin. */
  description: string
  nodes: Record<string, DiagramNode>
  groups?: Record<string, DiagramGroup>
  /** Cadres tous de la même taille : colonnes sur ordinateur, bandes empilées sur mobile. */
  alignGroups?: boolean
  badges?: { lines: string[]; place: Record<View, Place> }[]
  /** Une flèche relie des blocs ou des cadres. */
  edges: [from: string, to: string, options?: EdgeOptions][]
}

/** Schémas d'architecture, par nom : c'est la valeur du champ `diagram` de cv.yaml. */
export const DIAGRAMS: Partial<Record<string, Diagram>> = {
  portfolio: {
    description:
      'Un merge sur la branche main déclenche GitHub Actions (tests et build), qui publie l’image Docker sur GHCR. Render la déploie, et l’API utilise la base PostgreSQL de Neon.',
    nodes: {
      git: { label: 'Git', detail: 'merge sur main', step: 0, lane: 0, logo: 'Git' },
      ci: { label: 'GitHub Actions', detail: 'CI : tests, build', step: 1, lane: 0, logo: 'GitHub Actions' },
      ghcr: { label: 'GHCR', detail: 'image Docker', step: 2, lane: 0, icon: Container },
      render: { label: 'Render', detail: 'API FastAPI', step: 3, lane: 0, logo: 'Render' },
      neon: { label: 'Neon', detail: 'PostgreSQL', step: 4, lane: 0, logo: 'Neon' },
    },
    edges: [
      ['git', 'ci'],
      ['ci', 'ghcr'],
      ['ghcr', 'render'],
      ['render', 'neon'],
    ],
  },
  kubeedge: {
    description:
      'De gauche à droite, trois machines virtuelles : objets IoT, edge et cloud. Les capteurs émulés avec Cooja envoient leurs mesures vers l’edge : en MQTT par le broker Mosquitto puis le mapper MQTT, ou en CoAP directement au mapper CoAP. Les deux mappers les transmettent à EdgeCore, relié à CloudCore, dans le cloud, par un WebSocket dans les deux sens. Prometheus fournit la latence au HPA, qui ajoute ou retire des pods sur l’edge.',
    alignGroups: true,
    nodes: {
      prometheus: {
        label: 'Prometheus',
        detail: 'latence ≈ 400 ms',
        peakDetail: 'latence > 5 s',
        step: 4.55,
        lane: 2,
        compact: { step: 6, lane: 1 },
        logo: 'Prometheus',
      },
      hpa: {
        label: 'HPA',
        detail: 'autoscaling',
        step: 4.55,
        lane: 3,
        compact: { step: 5, lane: 1 },
        logo: 'Kubernetes',
      },
      k3s: {
        label: 'K3s',
        detail: 'control plane',
        step: 4.55,
        lane: 0,
        compact: { step: 6, lane: 0 },
        logo: 'K3s',
      },
      cloudcore: {
        label: 'CloudCore',
        detail: 'CloudHub',
        step: 4.55,
        lane: 1,
        compact: { step: 5, lane: 0 },
        icon: Cloud,
      },
      pods: {
        label: 'Pods',
        detail: '1 à 3 pods',
        step: 2.15,
        lane: 3,
        compact: { step: 3.5, lane: 1 },
        icon: Box,
        pods: true,
      },
      edgecore: {
        label: 'EdgeCore',
        detail: 'EdgeHub',
        step: 3.1,
        lane: 1,
        compact: { step: 3.5, lane: 0 },
        icon: Cpu,
      },
      mosquitto: {
        label: 'Mosquitto',
        detail: 'broker MQTT',
        step: 1.2,
        lane: 0,
        compact: { step: 1.5, lane: 0 },
        logo: 'Mosquitto',
      },
      mapperMqtt: {
        label: 'Mapper MQTT',
        detail: 'Go',
        step: 2.15,
        lane: 0,
        compact: { step: 2.5, lane: 0 },
        logo: 'Go',
      },
      mapperCoap: {
        label: 'Mapper CoAP',
        detail: 'Go',
        step: 2.15,
        lane: 2,
        compact: { step: 2.5, lane: 1 },
        logo: 'Go',
      },
      sensorsMqtt: {
        label: 'Capteurs MQTT',
        detail: 'Cooja, Contiki-NG',
        step: 0,
        lane: 0,
        compact: { step: 0, lane: 0 },
        icon: Radio,
      },
      sensorsCoap: {
        label: 'Capteurs CoAP',
        detail: 'Cooja, Contiki-NG',
        step: 0,
        lane: 2,
        compact: { step: 0, lane: 1 },
        icon: Radio,
      },
    },
    groups: {
      iot: {
        title: 'Objets IoT simulés',
        icon: RadioTower,
        tag: 'VM',
        nodes: ['sensorsMqtt', 'sensorsCoap'],
      },
      edge: {
        title: 'Edge',
        icon: Server,
        tag: 'VM',
        nodes: ['pods', 'edgecore', 'mosquitto', 'mapperMqtt', 'mapperCoap'],
      },
      cloud: {
        title: 'Cloud',
        icon: Cloud,
        tag: 'VM',
        nodes: ['prometheus', 'hpa', 'k3s', 'cloudcore'],
      },
    },
    edges: [
      ['sensorsMqtt', 'mosquitto'],
      ['mosquitto', 'mapperMqtt'],
      ['mapperMqtt', 'edgecore'],
      ['sensorsCoap', 'mapperCoap'],
      ['mapperCoap', 'edgecore'],
      ['edgecore', 'cloudcore', { both: true, label: 'WebSocket' }],
      ['prometheus', 'hpa'],
      ['hpa', 'pods', { feedback: true }],
    ],
  },
  'cloud-hybride': CLOUD_HYBRIDE,
  tekkilink: {
    description:
      'GitLab CI/CD teste le code et construit les images Docker, puis déploie sur un hôte Docker Compose avec trois conteneurs : le front React, l’API Node.js / Express (JWT, OTP) et MongoDB. Le front échange avec l’API, et l’API avec MongoDB. L’utilisateur parle au front en HTTP et à l’API en WebSocket, dans les deux sens.',
    nodes: {
      ci: { label: 'GitLab CI/CD', detail: 'tests, images Docker', step: 0, lane: 0.5, logo: 'GitLab CI/CD' },
      mongo: { label: 'MongoDB', detail: 'données', step: 1.3, lane: 1, logo: 'MongoDB' },
      api: { label: 'Node.js, Express', detail: 'API : JWT + OTP', step: 2.3, lane: 1, logo: 'Node.js' },
      front: { label: 'React', detail: 'front', step: 3.3, lane: 0, logo: 'React' },
      user: { label: 'Utilisateur', detail: 'navigateur', step: 4.7, lane: 1, icon: User },
    },
    groups: {
      host: {
        title: 'Hôte Docker Compose',
        logo: 'Docker Compose',
        tag: '3 conteneurs',
        nodes: ['mongo', 'api', 'front'],
      },
    },
    edges: [
      ['ci', 'host'],
      ['mongo', 'api', { both: true }],
      ['api', 'front', { both: true }],
      ['front', 'user', { both: true, label: 'HTTP' }],
      ['api', 'user', { both: true, label: 'WebSocket' }],
    ],
  },
  cinedb: {
    description:
      'GitHub Actions construit et teste le code, puis déploie le front React sur Vercel et l’API FastAPI sur Railway. Le front appelle l’API, qui lit PostgreSQL et met en cache dans Redis. En parallèle, une version Kubernetes (Minikube) : un Ingress dirige vers le front et l’API, et un HPA ajuste le nombre de pods de l’API.',
    nodes: {
      ci: {
        label: 'GitHub Actions',
        detail: 'build, tests',
        step: 0,
        lane: 0.75,
        compact: { step: 0, lane: 1 },
        logo: 'GitHub Actions',
      },
      vercel: {
        label: 'Vercel',
        detail: 'front React',
        step: 1,
        lane: 0,
        logo: 'Vercel',
      },
      railway: {
        label: 'Railway',
        detail: 'API FastAPI',
        step: 1,
        lane: 1.5,
        compact: { step: 2, lane: 1 },
        logo: 'Railway',
      },
      postgres: {
        label: 'PostgreSQL',
        detail: 'données',
        step: 2,
        lane: 1,
        compact: { step: 3, lane: 0 },
        logo: 'PostgreSQL',
      },
      redis: {
        label: 'Redis',
        detail: 'cache',
        step: 2,
        lane: 2,
        compact: { step: 3, lane: 1 },
        logo: 'Redis',
      },
      ingress: {
        label: 'Ingress',
        detail: 'entrée HTTP',
        step: 3.3,
        lane: 1,
        compact: { step: 4.3, lane: 0.5 },
        logo: 'Kubernetes',
      },
      k8sFront: {
        label: 'Front',
        detail: 'React',
        step: 4.3,
        lane: 0.5,
        compact: { step: 5.3, lane: 0 },
        logo: 'React',
      },
      k8sApi: {
        label: 'API',
        detail: 'FastAPI',
        step: 4.3,
        lane: 1.5,
        compact: { step: 5.3, lane: 1 },
        logo: 'FastAPI',
      },
      hpa: {
        label: 'HPA',
        detail: 'nombre de pods',
        step: 5.3,
        lane: 1.5,
        compact: { step: 6.3, lane: 1 },
        logo: 'Kubernetes',
      },
    },
    groups: {
      minikube: {
        title: 'Kubernetes (Minikube)',
        logo: 'Kubernetes',
        nodes: ['ingress', 'k8sFront', 'k8sApi', 'hpa'],
        variant: 'secondary',
      },
    },
    edges: [
      ['ci', 'vercel'],
      ['ci', 'railway'],
      ['vercel', 'railway'],
      ['railway', 'postgres'],
      ['railway', 'redis'],
      ['ingress', 'k8sFront'],
      ['ingress', 'k8sApi'],
      ['hpa', 'k8sApi'],
    ],
  },
}
