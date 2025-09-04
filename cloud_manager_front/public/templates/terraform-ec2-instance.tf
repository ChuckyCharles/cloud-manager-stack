provider "aws" {
  region = var.region
}

resource "aws_instance" "web" {
  ami           = var.ami
  instance_type = var.instance_type
  key_name      = var.key_name

  tags = {
    Name = "WebServer"
  }
}

variable "region" {}
variable "ami" {}
variable "instance_type" {}
variable "key_name" {} 