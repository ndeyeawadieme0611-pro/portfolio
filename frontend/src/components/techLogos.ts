import type { IconType } from 'react-icons'
import { FaAws } from 'react-icons/fa6'
import {
  SiAnsible,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiGithubactions,
  SiGitlab,
  SiGo,
  SiGrafana,
  SiJsonwebtokens,
  SiKubernetes,
  SiMongodb,
  SiMqtt,
  SiNginx,
  SiNodedotjs,
  SiOpentofu,
  SiPostgresql,
  SiPrometheus,
  SiProxmox,
  SiPytest,
  SiPython,
  SiRailway,
  SiReact,
  SiRedis,
  SiRender,
  SiVercel,
  SiVuedotjs,
} from 'react-icons/si'

interface TechLogo {
  Icon: IconType
  /** Couleur de la marque, au survol. Logos noirs : couleur du texte, lisible dans les deux thèmes. */
  color: string
}

const TEXT = 'var(--color-text)'

/** Noms de technologies de cv.yaml → logo. Une technologie sans logo n'est pas dans la table. */
export const TECH_LOGOS: Partial<Record<string, TechLogo>> = {
  Ansible: { Icon: SiAnsible, color: '#EE0000' },
  'AWS EC2': { Icon: FaAws, color: '#FF9900' },
  Docker: { Icon: SiDocker, color: '#2496ED' },
  'Docker Compose': { Icon: SiDocker, color: '#2496ED' },
  Express: { Icon: SiExpress, color: TEXT },
  FastAPI: { Icon: SiFastapi, color: '#009688' },
  'GitHub Actions': { Icon: SiGithubactions, color: '#2088FF' },
  'GitLab CI': { Icon: SiGitlab, color: '#FC6D26' },
  'GitLab CI/CD': { Icon: SiGitlab, color: '#FC6D26' },
  Go: { Icon: SiGo, color: '#00ADD8' },
  Grafana: { Icon: SiGrafana, color: '#F46800' },
  JWT: { Icon: SiJsonwebtokens, color: TEXT },
  Kubernetes: { Icon: SiKubernetes, color: '#326CE5' },
  'Kubernetes (K3s)': { Icon: SiKubernetes, color: '#326CE5' },
  MongoDB: { Icon: SiMongodb, color: '#47A248' },
  MQTT: { Icon: SiMqtt, color: '#660066' },
  Nginx: { Icon: SiNginx, color: '#009639' },
  'Node.js': { Icon: SiNodedotjs, color: '#5FA04E' },
  OpenTofu: { Icon: SiOpentofu, color: '#FFDA18' },
  PostgreSQL: { Icon: SiPostgresql, color: '#4169E1' },
  Prometheus: { Icon: SiPrometheus, color: '#E6522C' },
  'Proxmox VE': { Icon: SiProxmox, color: '#E57000' },
  pytest: { Icon: SiPytest, color: '#0A9EDC' },
  Python: { Icon: SiPython, color: '#3776AB' },
  Railway: { Icon: SiRailway, color: TEXT },
  React: { Icon: SiReact, color: '#61DAFB' },
  Redis: { Icon: SiRedis, color: '#FF4438' },
  Render: { Icon: SiRender, color: TEXT },
  Vercel: { Icon: SiVercel, color: TEXT },
  'Vue.js': { Icon: SiVuedotjs, color: '#4FC08D' },
}
