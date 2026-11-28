pipeline {
    agent any
    options {
        timestamps()
        ansiColor('xterm')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        skipDefaultCheckout(true)
    }
    environment {
        COMPOSE_PROJECT_NAME = 'findit-ci'
        BASE_URL = 'http://127.0.0.1:8080'
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'git log -1 --oneline'
            }
        }
        stage('Setup') {
            steps {
                sh 'docker --version'
                sh 'docker compose version'
                sh 'mkdir -p reports'
            }
        }
        stage('Build') {
            steps {
                sh 'docker compose build'
            }
        }
        stage('Run (Docker)') {
            steps {
                sh 'docker compose up -d'
                sh 'sleep 8'
                sh 'docker compose ps'
            }
        }
        stage('Smoke Test') {
            steps {
                sh 'RESULTS=reports/smoke-results.txt ./tests/smoke-test.sh'
            }
        }
        stage('Archive Artifacts') {
            steps {
                sh 'docker compose logs > reports/container.log 2>&1 || true'
                sh 'printf "Build number: %s\\nGit commit: %s\\nBranch: %s\\nTag: %s\\n" "$BUILD_NUMBER" "$(git rev-parse HEAD)" "${BRANCH_NAME:-unknown}" "${TAG_NAME:-none}" > reports/build-report.txt'
                archiveArtifacts artifacts: 'reports/*', fingerprint: true
            }
        }
    }
    post {
        always {
            sh 'docker compose down -v >/dev/null 2>&1 || true'
        }
        success { echo 'FindIt : pipeline terminée avec succès.' }
        failure { echo 'FindIt : échec du pipeline. Consulte les logs et les smoke tests.' }
    }
}
