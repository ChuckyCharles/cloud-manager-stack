#!/bin/bash

# Jenkins Credentials Setup Script
# This script helps set up all required credentials in Jenkins for the CI/CD pipeline

set -euo pipefail

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Jenkins configuration
JENKINS_URL="${JENKINS_URL:-http://localhost:8080}"
JENKINS_USERNAME="${JENKINS_USERNAME:-admin}"
JENKINS_API_TOKEN="${JENKINS_API_TOKEN:-}"

# Function to print colored output
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if Jenkins CLI is available
check_jenkins_cli() {
    if ! command -v jenkins-cli &> /dev/null; then
        print_error "Jenkins CLI not found. Please download it from your Jenkins instance at: ${JENKINS_URL}/jnlpJars/jenkins-cli.jar"
        print_info "Download with: wget ${JENKINS_URL}/jnlpJars/jenkins-cli.jar"
        exit 1
    fi
}

# Function to create Jenkins credential
create_credential() {
    local credential_id="$1"
    local credential_type="$2"
    local description="$3"
    local username="$4"
    local password="$5"
    
    print_info "Creating credential: ${credential_id}"
    
    case "${credential_type}" in
        "username-password")
            cat << EOF | jenkins-cli -s "${JENKINS_URL}" -auth "${JENKINS_USERNAME}:${JENKINS_API_TOKEN}" create-credentials-by-xml system::system::jenkins "(global)"
<com.cloudbees.plugins.credentials.impl.UsernamePasswordCredentialsImpl>
  <scope>GLOBAL</scope>
  <id>${credential_id}</id>
  <description>${description}</description>
  <username>${username}</username>
  <password>${password}</password>
</com.cloudbees.plugins.credentials.impl.UsernamePasswordCredentialsImpl>
EOF
            ;;
        "secret-text")
            cat << EOF | jenkins-cli -s "${JENKINS_URL}" -auth "${JENKINS_USERNAME}:${JENKINS_API_TOKEN}" create-credentials-by-xml system::system::jenkins "(global)"
<org.jenkinsci.plugins.plaincredentials.impl.StringCredentialsImpl>
  <scope>GLOBAL</scope>
  <id>${credential_id}</id>
  <description>${description}</description>
  <secret>${password}</secret>
</org.jenkinsci.plugins.plaincredentials.impl.StringCredentialsImpl>
EOF
            ;;
        "ssh-key")
            cat << EOF | jenkins-cli -s "${JENKINS_URL}" -auth "${JENKINS_USERNAME}:${JENKINS_API_TOKEN}" create-credentials-by-xml system::system::jenkins "(global)"
<com.cloudbees.jenkins.plugins.sshcredentials.impl.BasicSSHUserPrivateKey>
  <scope>GLOBAL</scope>
  <id>${credential_id}</id>
  <description>${description}</description>
  <username>${username}</username>
  <privateKeySource class="com.cloudbees.jenkins.plugins.sshcredentials.impl.BasicSSHUserPrivateKey\$DirectEntryPrivateKeySource">
    <privateKey>${password}</privateKey>
  </privateKeySource>
</com.cloudbees.jenkins.plugins.sshcredentials.impl.BasicSSHUserPrivateKey>
EOF
            ;;
    esac
    
    if [ $? -eq 0 ]; then
        print_success "Created credential: ${credential_id}"
    else
        print_error "Failed to create credential: ${credential_id}"
    fi
}

# Function to create file credential (for kubeconfig)
create_file_credential() {
    local credential_id="$1"
    local description="$2"
    local file_path="$3"
    
    print_info "Creating file credential: ${credential_id}"
    
    if [ ! -f "${file_path}" ]; then
        print_error "File not found: ${file_path}"
        return 1
    fi
    
    file_content=$(base64 -w 0 "${file_path}")
    
    cat << EOF | jenkins-cli -s "${JENKINS_URL}" -auth "${JENKINS_USERNAME}:${JENKINS_API_TOKEN}" create-credentials-by-xml system::system::jenkins "(global)"
<org.jenkinsci.plugins.plaincredentials.impl.FileCredentialsImpl>
  <scope>GLOBAL</scope>
  <id>${credential_id}</id>
  <description>${description}</description>
  <fileName>$(basename "${file_path}")</fileName>
  <secretBytes>${file_content}</secretBytes>
</org.jenkinsci.plugins.plaincredentials.impl.FileCredentialsImpl>
EOF
    
    if [ $? -eq 0 ]; then
        print_success "Created file credential: ${credential_id}"
    else
        print_error "Failed to create file credential: ${credential_id}"
    fi
}

# Main setup function
main() {
    print_info "Setting up Jenkins credentials for Cloud Manager Stack CI/CD"
    
    # Check prerequisites
    if [ -z "${JENKINS_API_TOKEN}" ]; then
        print_error "JENKINS_API_TOKEN environment variable is not set"
        print_info "Please set it with your Jenkins API token"
        exit 1
    fi
    
    # Load environment variables
    if [ -f ".env" ]; then
        print_info "Loading environment variables from .env file"
        set -o allexport
        source .env
        set +o allexport
    else
        print_warning ".env file not found. Using environment variables."
    fi
    
    print_info "Jenkins URL: ${JENKINS_URL}"
    print_info "Jenkins Username: ${JENKINS_USERNAME}"
    
    # Create credentials
    print_info "Creating Jenkins credentials..."
    
    # Docker Registry Credentials
    if [ -n "${DOCKER_REGISTRY_USERNAME:-}" ] && [ -n "${DOCKER_REGISTRY_PASSWORD:-}" ]; then
        create_credential "docker-registry-credentials" "username-password" \
            "Docker Registry Credentials" \
            "${DOCKER_REGISTRY_USERNAME}" "${DOCKER_REGISTRY_PASSWORD}"
    fi
    
    # Database Password
    if [ -n "${POSTGRES_PASSWORD:-}" ]; then
        create_credential "postgres-test-password" "secret-text" \
            "PostgreSQL Test Database Password" \
            "" "${POSTGRES_PASSWORD}"
    fi
    
    # Application Secret Key
    if [ -n "${SECRET_KEY:-}" ]; then
        create_credential "app-secret-key" "secret-text" \
            "Application Secret Key" \
            "" "${SECRET_KEY}"
    fi
    
    # AWS Credentials
    if [ -n "${AWS_ACCESS_KEY_ID:-}" ] && [ -n "${AWS_SECRET_ACCESS_KEY:-}" ]; then
        create_credential "aws-credentials" "username-password" \
            "AWS Credentials" \
            "${AWS_ACCESS_KEY_ID}" "${AWS_SECRET_ACCESS_KEY}"
    fi
    
    # Slack Webhook
    if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
        create_credential "slack-webhook-url" "secret-text" \
            "Slack Webhook URL for Notifications" \
            "" "${SLACK_WEBHOOK_URL}"
    fi
    
    # Kubeconfig Files
    if [ -n "${KUBECONFIG_STAGING:-}" ] && [ -f "${KUBECONFIG_STAGING}" ]; then
        create_file_credential "kubeconfig-staging" \
            "Kubernetes Config for Staging Environment" \
            "${KUBECONFIG_STAGING}"
    fi
    
    if [ -n "${KUBECONFIG_PRODUCTION:-}" ] && [ -f "${KUBECONFIG_PRODUCTION}" ]; then
        create_file_credential "kubeconfig-production" \
            "Kubernetes Config for Production Environment" \
            "${KUBECONFIG_PRODUCTION}"
    fi
    
    # SSH Keys (if using SSH for Git or deployment)
    if [ -n "${SSH_PRIVATE_KEY_PATH:-}" ] && [ -f "${SSH_PRIVATE_KEY_PATH}" ]; then
        create_credential "deployment-ssh-key" "ssh-key" \
            "SSH Key for Deployment" \
            "deploy" "$(cat "${SSH_PRIVATE_KEY_PATH}")"
    fi
    
    print_success "Jenkins credentials setup completed!"
    
    # Print summary
    print_info "Credentials Summary:"
    print_info "- docker-registry-credentials: Docker registry access"
    print_info "- postgres-test-password: Database password for testing"
    print_info "- app-secret-key: Application secret key"
    print_info "- aws-credentials: AWS access credentials"
    print_info "- slack-webhook-url: Slack notifications"
    print_info "- kubeconfig-staging: Staging Kubernetes access"
    print_info "- kubeconfig-production: Production Kubernetes access"
    
    print_warning "Please verify all credentials are correctly configured in Jenkins UI"
    print_info "Visit: ${JENKINS_URL}/credentials/"
}

# Show usage information
usage() {
    echo "Usage: $0"
    echo ""
    echo "Environment Variables Required:"
    echo "  JENKINS_URL          - Jenkins server URL (default: http://localhost:8080)"
    echo "  JENKINS_USERNAME     - Jenkins username (default: admin)"
    echo "  JENKINS_API_TOKEN    - Jenkins API token (required)"
    echo ""
    echo "Optional Environment Variables (can be loaded from .env file):"
    echo "  DOCKER_REGISTRY_USERNAME    - Docker registry username"
    echo "  DOCKER_REGISTRY_PASSWORD    - Docker registry password"
    echo "  POSTGRES_PASSWORD           - Database password"
    echo "  SECRET_KEY                  - Application secret key"
    echo "  AWS_ACCESS_KEY_ID          - AWS access key"
    echo "  AWS_SECRET_ACCESS_KEY      - AWS secret key"
    echo "  SLACK_WEBHOOK_URL          - Slack webhook for notifications"
    echo "  KUBECONFIG_STAGING         - Path to staging kubeconfig file"
    echo "  KUBECONFIG_PRODUCTION      - Path to production kubeconfig file"
    echo "  SSH_PRIVATE_KEY_PATH       - Path to SSH private key"
    echo ""
    echo "Example:"
    echo "  export JENKINS_API_TOKEN='your-api-token'"
    echo "  $0"
}

# Parse command line arguments
case "${1:-}" in
    -h|--help)
        usage
        exit 0
        ;;
    *)
        main
        ;;
esac