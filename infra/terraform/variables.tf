variable "region" {
  description = "Région AWS"
  type        = string
  default     = "eu-north-1"
}

variable "instance_type" {
  description = "Taille du serveur (t3.small : 2 Go de RAM, accepté par le plan gratuit)"
  type        = string
  default     = "t3.small"
}

variable "git_ref" {
  description = "Branche ou tag du dépôt à déployer"
  type        = string
  default     = "main"
}

variable "api_tag" {
  description = "Tag de l'image de l'API sur GHCR"
  type        = string
  default     = "0.5.0"
}
