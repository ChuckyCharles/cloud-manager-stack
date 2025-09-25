pipeline {
    agent any
    
    environment {
        // Docker Registry Configuration
        DOCKER_REGISTRY = 'your-registry.com'
        DOCKER_REGISTRY_CREDENTIALS = 'docker-registry-credentials'
        
        // Application Images
        BACKEND_IMAGE = "${DOCKER_REGISTRY}/cloud-manager/backend"
        FRONTEND_IMAGE = "${DOCKER_REGISTRY}/cloud-manager/frontend"
        
        // Kubernetes Configuration
        KUBECONFIG_STAGING = credentials('kubeconfig-staging')
        KUBECONFIG_PRODUCTION = credentials('kubeconfig-production')
        
        // Database Configuration for Testing
        POSTGRES_DB = 'test_db'
        POSTGRES_USER = 'test_user'
        POSTGRES_PASSWORD = credentials('postgres-test-password')
        
        // Application Configuration
        BUILD_VERSION = "${env.BUILD_NUMBER}-${env.GIT_COMMIT.take(7)}"
        
        // Notification Settings
        SLACK_CHANNEL = '#deployments'
        EMAIL_RECIPIENTS = 'devops@yourcompany.com'
    }
    
    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 30, unit: 'MINUTES')
        skipStagesAfterUnstable()
        ansiColor('xterm')
    }
    
    triggers {
        // Poll SCM every 5 minutes for changes
        pollSCM('H/5 * * * *')
        // Trigger builds on webhook
        githubPush()
    }
    
    stages {
        stage('Checkout & Setup') {
            steps {
                script {
                    // Clean workspace
                    deleteDir()
                    
                    // Checkout code
                    checkout scm
                    
                    // Set build name
                    currentBuild.displayName = "#${BUILD_NUMBER}-${GIT_COMMIT.take(7)}"
                    currentBuild.description = "Branch: ${env.GIT_BRANCH}"
                }
            }
        }
        
        stage('Pre-build Checks') {
            parallel {
                stage('Backend Dependencies') {
                    steps {
                        dir('cloud_manager_back') {
                            sh '''
                                echo "Checking backend dependencies..."
                                python3 -m venv venv
                                . venv/bin/activate
                                pip install --upgrade pip
                                pip install -r requirements.txt
                                pip list
                            '''
                        }
                    }
                }
                
                stage('Frontend Dependencies') {
                    steps {
                        dir('cloud_manager_front') {
                            sh '''
                                echo "Checking frontend dependencies..."
                                node --version
                                npm --version
                                npm ci
                                npm ls
                            '''
                        }
                    }
                }
            }
        }
        
        stage('Testing') {
            parallel {
                stage('Backend Tests') {
                    steps {
                        dir('cloud_manager_back') {
                            script {
                                // Start test services
                                sh '''
                                    docker-compose -f ../docker-compose.test.yml up -d postgres redis
                                    sleep 10
                                '''
                                
                                try {
                                    sh '''
                                        . venv/bin/activate
                                        pip install pytest pytest-cov pytest-html
                                        
                                        # Run database migrations for testing
                                        export DATABASE_URL="postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@localhost:5433/${POSTGRES_DB}"
                                        alembic upgrade head
                                        
                                        # Run tests with coverage
                                        pytest --cov=app --cov-report=xml --cov-report=html --cov-report=term \
                                               --html=reports/backend-report.html --self-contained-html
                                    '''
                                } finally {
                                    // Cleanup test services
                                    sh 'docker-compose -f ../docker-compose.test.yml down -v'
                                }
                            }
                        }
                    }
                    post {
                        always {
                            publishHTML([
                                allowMissing: false,
                                alwaysLinkToLastBuild: true,
                                keepAll: true,
                                reportDir: 'cloud_manager_back/reports',
                                reportFiles: 'backend-report.html',
                                reportName: 'Backend Test Report'
                            ])
                            
                            publishCoverage adapters: [
                                coberturaAdapter('cloud_manager_back/coverage.xml')
                            ], sourceFileResolver: sourceFiles('STORE_LAST_BUILD')
                        }
                    }
                }
                
                stage('Frontend Tests') {
                    steps {
                        dir('cloud_manager_front') {
                            sh '''
                                # Run linting
                                npm run lint
                                
                                # Run tests
                                npm run test:ci
                                
                                # Build application
                                npm run build
                            '''
                        }
                    }
                    post {
                        always {
                            publishTestResults testResultsPattern: 'cloud_manager_front/test-results.xml'
                        }
                    }
                }
            }
        }
        
        stage('Security Scanning') {
            parallel {
                stage('Backend Security') {
                    steps {
                        dir('cloud_manager_back') {
                            sh '''
                                . venv/bin/activate
                                
                                # Install security scanning tools
                                pip install safety bandit
                                
                                # Check for known security vulnerabilities
                                safety check --json --output safety-report.json || true
                                
                                # Run static security analysis
                                bandit -r app -f json -o bandit-report.json || true
                            '''
                        }
                    }
                    post {
                        always {
                            archiveArtifacts artifacts: 'cloud_manager_back/*-report.json', fingerprint: true
                        }
                    }
                }
                
                stage('Frontend Security') {
                    steps {
                        dir('cloud_manager_front') {
                            sh '''
                                # Audit npm packages
                                npm audit --audit-level=high --json > npm-audit-report.json || true
                                
                                # Check for outdated packages
                                npm outdated --json > npm-outdated-report.json || true
                            '''
                        }
                    }
                    post {
                        always {
                            archiveArtifacts artifacts: 'cloud_manager_front/*-report.json', fingerprint: true
                        }
                    }
                }
            }
        }
        
        stage('Build Docker Images') {
            parallel {
                stage('Build Backend Image') {
                    steps {
                        dir('cloud_manager_back') {
                            script {
                                def backendImage = docker.build("${BACKEND_IMAGE}:${BUILD_VERSION}")
                                
                                docker.withRegistry("https://${DOCKER_REGISTRY}", "${DOCKER_REGISTRY_CREDENTIALS}") {
                                    backendImage.push("${BUILD_VERSION}")
                                    backendImage.push("latest")
                                }
                            }
                        }
                    }
                }
                
                stage('Build Frontend Image') {
                    steps {
                        dir('cloud_manager_front') {
                            script {
                                def frontendImage = docker.build("${FRONTEND_IMAGE}:${BUILD_VERSION}")
                                
                                docker.withRegistry("https://${DOCKER_REGISTRY}", "${DOCKER_REGISTRY_CREDENTIALS}") {
                                    frontendImage.push("${BUILD_VERSION}")
                                    frontendImage.push("latest")
                                }
                            }
                        }
                    }
                }
            }
        }
        
        stage('Container Security Scanning') {
            parallel {
                stage('Scan Backend Image') {
                    steps {
                        sh '''
                            # Install Trivy scanner
                            wget -qO- https://aquasecurity.github.io/trivy-repo/deb/public.key | sudo apt-key add -
                            echo "deb https://aquasecurity.github.io/trivy-repo/deb generic main" | sudo tee -a /etc/apt/sources.list
                            sudo apt-get update && sudo apt-get install -y trivy
                            
                            # Scan backend image
                            trivy image --format json --output backend-trivy-report.json ${BACKEND_IMAGE}:${BUILD_VERSION}
                        '''
                    }
                }
                
                stage('Scan Frontend Image') {
                    steps {
                        sh '''
                            # Scan frontend image
                            trivy image --format json --output frontend-trivy-report.json ${FRONTEND_IMAGE}:${BUILD_VERSION}
                        '''
                    }
                }
            }
            post {
                always {
                    archiveArtifacts artifacts: '*-trivy-report.json', fingerprint: true
                }
            }
        }
        
        stage('Deploy to Staging') {
            when {
                anyOf {
                    branch 'develop'
                    branch 'staging'
                }
            }
            steps {
                script {
                    withKubeConfig([credentialsId: 'kubeconfig-staging']) {
                        sh '''
                            # Update deployment images
                            kubectl set image deployment/backend-deployment backend=${BACKEND_IMAGE}:${BUILD_VERSION} -n staging
                            kubectl set image deployment/frontend-deployment frontend=${FRONTEND_IMAGE}:${BUILD_VERSION} -n staging
                            
                            # Wait for rollout to complete
                            kubectl rollout status deployment/backend-deployment -n staging --timeout=300s
                            kubectl rollout status deployment/frontend-deployment -n staging --timeout=300s
                            
                            # Run health checks
                            kubectl get pods -n staging
                            
                            echo "Deployment to staging completed successfully!"
                        '''
                    }
                }
            }
            post {
                success {
                    slackSend(
                        channel: "${SLACK_CHANNEL}",
                        color: 'good',
                        message: ":white_check_mark: *Staging Deployment Successful* - Cloud Manager Stack v${BUILD_VERSION} deployed to staging"
                    )
                }
                failure {
                    slackSend(
                        channel: "${SLACK_CHANNEL}",
                        color: 'danger',
                        message: ":x: *Staging Deployment Failed* - Cloud Manager Stack v${BUILD_VERSION} failed to deploy to staging"
                    )
                }
            }
        }
        
        stage('Integration Tests - Staging') {
            when {
                anyOf {
                    branch 'develop'
                    branch 'staging'
                }
            }
            steps {
                script {
                    sh '''
                        # Wait for services to be ready
                        sleep 30
                        
                        # Run integration tests against staging
                        python3 -m pytest integration_tests/ --env=staging --html=reports/integration-report.html
                    '''
                }
            }
            post {
                always {
                    publishHTML([
                        allowMissing: false,
                        alwaysLinkToLastBuild: true,
                        keepAll: true,
                        reportDir: 'reports',
                        reportFiles: 'integration-report.html',
                        reportName: 'Integration Test Report'
                    ])
                }
            }
        }
        
        stage('Deploy to Production') {
            when {
                branch 'main'
            }
            steps {
                script {
                    // Manual approval for production deployment
                    input message: 'Deploy to Production?', ok: 'Deploy',
                          submitterParameter: 'DEPLOYER'
                    
                    withKubeConfig([credentialsId: 'kubeconfig-production']) {
                        sh '''
                            # Update deployment images
                            kubectl set image deployment/backend-deployment backend=${BACKEND_IMAGE}:${BUILD_VERSION} -n production
                            kubectl set image deployment/frontend-deployment frontend=${FRONTEND_IMAGE}:${BUILD_VERSION} -n production
                            
                            # Wait for rollout to complete
                            kubectl rollout status deployment/backend-deployment -n production --timeout=600s
                            kubectl rollout status deployment/frontend-deployment -n production --timeout=600s
                            
                            # Run health checks
                            kubectl get pods -n production
                            
                            echo "Deployment to production completed successfully!"
                        '''
                    }
                }
            }
            post {
                success {
                    slackSend(
                        channel: "${SLACK_CHANNEL}",
                        color: 'good',
                        message: ":rocket: *Production Deployment Successful* - Cloud Manager Stack v${BUILD_VERSION} deployed to production by ${env.DEPLOYER}"
                    )
                    
                    emailext(
                        subject: "Production Deployment Success - Cloud Manager Stack v${BUILD_VERSION}",
                        body: """
                        <h2>Production Deployment Successful</h2>
                        <p><strong>Version:</strong> ${BUILD_VERSION}</p>
                        <p><strong>Deployed by:</strong> ${env.DEPLOYER}</p>
                        <p><strong>Git Commit:</strong> ${env.GIT_COMMIT}</p>
                        <p><strong>Build URL:</strong> ${env.BUILD_URL}</p>
                        """,
                        to: "${EMAIL_RECIPIENTS}",
                        mimeType: 'text/html'
                    )
                }
                failure {
                    slackSend(
                        channel: "${SLACK_CHANNEL}",
                        color: 'danger',
                        message: ":rotating_light: *Production Deployment Failed* - Cloud Manager Stack v${BUILD_VERSION} failed to deploy to production"
                    )
                    
                    emailext(
                        subject: "URGENT: Production Deployment Failed - Cloud Manager Stack v${BUILD_VERSION}",
                        body: """
                        <h2>Production Deployment Failed</h2>
                        <p><strong>Version:</strong> ${BUILD_VERSION}</p>
                        <p><strong>Git Commit:</strong> ${env.GIT_COMMIT}</p>
                        <p><strong>Build URL:</strong> ${env.BUILD_URL}</p>
                        <p>Please check the build logs and take immediate action.</p>
                        """,
                        to: "${EMAIL_RECIPIENTS}",
                        mimeType: 'text/html'
                    )
                }
            }
        }
    }
    
    post {
        always {
            // Clean up Docker images
            sh '''
                docker image prune -f
                docker system prune -f --volumes || true
            '''
            
            // Archive artifacts
            archiveArtifacts artifacts: 'reports/**/*', fingerprint: true, allowEmptyArchive: true
        }
        
        failure {
            slackSend(
                channel: "${SLACK_CHANNEL}",
                color: 'danger',
                message: ":x: *Build Failed* - Cloud Manager Stack build #${BUILD_NUMBER} failed on ${env.GIT_BRANCH}"
            )
        }
        
        unstable {
            slackSend(
                channel: "${SLACK_CHANNEL}",
                color: 'warning',
                message: ":warning: *Build Unstable* - Cloud Manager Stack build #${BUILD_NUMBER} is unstable on ${env.GIT_BRANCH}"
            )
        }
        
        changed {
            slackSend(
                channel: "${SLACK_CHANNEL}",
                color: env.BUILD_STATUS == 'SUCCESS' ? 'good' : 'danger',
                message: ":bell: *Build Status Changed* - Cloud Manager Stack build #${BUILD_NUMBER} status changed to ${env.BUILD_STATUS}"
            )
        }
    }
}