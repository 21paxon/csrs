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
                    node --version
                    npm --version
                    docker --version
                    docker compose version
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

        stage('Deploy to Staging') {
            steps {
                withCredentials([
                    file(credentialsId: 'csrs-staging-env',
                         variable: 'STAGING_ENV_FILE')
                ]) {
                    sh '''
                        set -eu

                        COMPOSE="docker compose -p csrs --env-file $STAGING_ENV_FILE -f compose.staging.yaml"

                        $COMPOSE up -d csrs-staging-db

                        echo "Waiting for staging database..."

                        for attempt in $(seq 1 30); do
                            if $COMPOSE exec -T csrs-staging-db \
                                sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
                                >/dev/null 2>&1; then
                                break
                            fi

                            if [ "$attempt" -eq 30 ]; then
                                echo "Staging database failed to become ready."
                                exit 1
                            fi

                            sleep 2
                        done

                        echo "Applying database migrations..."

                        $COMPOSE build csrs-backend-staging

                        $COMPOSE run --rm --no-deps \
                            csrs-backend-staging npm run db:migrate

                        echo "Deploying staging backend..."

                        $COMPOSE up -d --no-deps csrs-backend-staging

                        echo "Checking staging health..."

                        for attempt in $(seq 1 30); do
                            if curl --fail --silent \
                                http://127.0.0.1:3001/health; then
                                echo ""
                                echo "Staging deployment successful."
                                exit 0
                            fi

                            sleep 2
                        done

                        echo "Staging health check failed."
                        docker logs --tail=80 csrs-backend-staging
                        exit 1
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CSRS CI/CD pipeline completed successfully.'
        }

        failure {
            echo 'CSRS CI/CD pipeline failed. Check the console output.'
        }

        always {
            echo 'CSRS CI/CD pipeline execution finished.'
        }
    }
}
