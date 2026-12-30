# ---------- Réseau : un VPC, un sous-réseau public, pas de NAT Gateway (payante) ----------

resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags                 = { Name = "portfolio" }
}

resource "aws_subnet" "public" {
  vpc_id     = aws_vpc.main.id
  cidr_block = "10.0.1.0/24"
  tags       = { Name = "portfolio-public" }
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id
  tags   = { Name = "portfolio" }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  tags   = { Name = "portfolio-public" }

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }
}

resource "aws_route_table_association" "public" {
  subnet_id      = aws_subnet.public.id
  route_table_id = aws_route_table.public.id
}

# ---------- Pare-feu : seul le port 80 est ouvert, pas de SSH ----------

resource "aws_security_group" "web" {
  name        = "portfolio-web"
  description = "HTTP entrant, tout le trafic sortant"
  vpc_id      = aws_vpc.main.id
}

resource "aws_vpc_security_group_ingress_rule" "http" {
  security_group_id = aws_security_group.web.id
  description       = "Site web"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 80
  to_port           = 80
}

resource "aws_vpc_security_group_egress_rule" "all" {
  security_group_id = aws_security_group.web.id
  description       = "Paquets, GitHub, GHCR et Docker Hub"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}

# ---------- Serveur ----------

# Dernière image Ubuntu 24.04 publiée par Canonical
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }
}

resource "aws_instance" "app" {
  ami                         = data.aws_ami.ubuntu.id
  instance_type               = var.instance_type
  subnet_id                   = aws_subnet.public.id
  vpc_security_group_ids      = [aws_security_group.web.id]
  associate_public_ip_address = true
  tags                        = { Name = "portfolio" }

  # Script lancé au premier démarrage. S'il change, le serveur est recréé.
  user_data_replace_on_change = true

  user_data = templatefile("${path.module}/user_data.sh.tftpl", {
    git_ref = var.git_ref
    api_tag = var.api_tag
  })

  root_block_device {
    volume_type = "gp3"
    volume_size = 16
    encrypted   = true
  }

  # IMDSv2 obligatoire : protège les métadonnées du serveur
  metadata_options {
    http_tokens = "required"
  }

  # Pas de supplément de CPU facturé
  credit_specification {
    cpu_credits = "standard"
  }

  # Internet doit être prêt avant le script de démarrage
  depends_on = [aws_route_table_association.public]
}
