output "url" {
  description = "Adresse du site (compter 5 à 10 minutes après apply)"
  value       = "http://${aws_instance.app.public_ip}"
}

output "instance_id" {
  description = "Identifiant du serveur, utile pour lire ses logs de démarrage"
  value       = aws_instance.app.id
}
