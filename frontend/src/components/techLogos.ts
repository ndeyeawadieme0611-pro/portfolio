import type { IconType } from 'react-icons'
import { FaAws } from 'react-icons/fa6'
import {
  SiAnsible,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiGithubactions,
  SiGitlab,
  SiGnubash,
  SiGo,
  SiGrafana,
  SiJavascript,
  SiJsonwebtokens,
  SiKubernetes,
  SiLinux,
  SiMongodb,
  SiMqtt,
  SiNginx,
  SiNodedotjs,
  SiOpenstack,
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
  AWS: { Icon: FaAws, color: '#FF9900' },
  'AWS EC2': { Icon: FaAws, color: '#FF9900' },
  Bash: { Icon: SiGnubash, color: '#4EAA25' },
  Docker: { Icon: SiDocker, color: '#2496ED' },
  'Docker Compose': { Icon: SiDocker, color: '#2496ED' },
  Express: { Icon: SiExpress, color: TEXT },
  FastAPI: { Icon: SiFastapi, color: '#009688' },
  'GitHub Actions': { Icon: SiGithubactions, color: '#2088FF' },
  'GitLab CI': { Icon: SiGitlab, color: '#FC6D26' },
  'GitLab CI/CD': { Icon: SiGitlab, color: '#FC6D26' },
  Go: { Icon: SiGo, color: '#00ADD8' },
  Grafana: { Icon: SiGrafana, color: '#F46800' },
  JavaScript: { Icon: SiJavascript, color: '#F7DF1E' },
  JWT: { Icon: SiJsonwebtokens, color: TEXT },
  Kubernetes: { Icon: SiKubernetes, color: '#326CE5' },
  'Kubernetes (K3s)': { Icon: SiKubernetes, color: '#326CE5' },
  Linux: { Icon: SiLinux, color: '#FCC624' },
  MongoDB: { Icon: SiMongodb, color: '#47A248' },
  MQTT: { Icon: SiMqtt, color: '#660066' },
  Nginx: { Icon: SiNginx, color: '#009639' },
  'Node.js': { Icon: SiNodedotjs, color: '#5FA04E' },
  OpenStack: { Icon: SiOpenstack, color: '#ED1944' },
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
