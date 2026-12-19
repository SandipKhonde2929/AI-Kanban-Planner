
pipeline {
    agent any

    stages {

        stage('Verify Tools') {
            steps {
                echo 'Checking installed tools...'
                bat 'java -version'
                bat 'mvn -version'
                bat 'node --version'
                bat 'npm --version'
            }
        }

        stage('Backend Build') {
            steps {
                dir('backend') {
                    echo 'Building Spring Boot Backend...'
                    bat 'mvn clean package'
                }
            }
        }

        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    echo 'Building React Frontend...'
                    bat 'npm ci'
                    bat 'npm run build'
                }
            }
        }

        stage('Archive Artifacts') {
            steps {
                archiveArtifacts artifacts: 'backend/target/*.jar, frontend/dist/**',
                                 fingerprint: true
            }
        }

        stage('Success') {
            steps {
                echo 'AI Kanban Planner Build Completed Successfully!'
            }
        }
    }
}
