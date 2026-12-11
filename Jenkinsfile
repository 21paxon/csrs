
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        BACKEND_DIR = 'backend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Environment') {
            steps {
                sh '''
                    echo "Checking Node.js and npm versions..."
                    node --version
                    npm --version
                '''
            }
        }

        stage('Install Dependencies') {
            steps {
                dir("${BACKEND_DIR}") {
                    sh 'npm ci'
                }
            }
        }

        stage('Syntax Validation') {
            steps {
                sh '''
                    echo "Checking JavaScript syntax..."

                    find backend/src backend/scripts backend/tests \
                        -type f -name "*.js" \
                        -exec node --check {} \\;

                    echo "JavaScript syntax validation passed."
                '''
            }
        }

        stage('Automated Tests') {
            steps {
                dir("${BACKEND_DIR}") {
                    sh 'npm test'
                }
            }
        }
    }

    post {
        success {
            echo 'CSRS CI pipeline completed successfully.'
        }

        failure {
            echo 'CSRS CI pipeline failed. Check the console output.'
        }

        always {
            echo 'CSRS CI pipeline execution finished.'
        }
    }
}
