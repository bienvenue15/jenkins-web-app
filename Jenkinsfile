pipeline {
    agent any

    triggers {
        // check GitHub for new commits every 2 minutes
        pollSCM('H/2 * * * *')
    }

    stages {
        stage('Clone') {
            steps {
                echo 'Pulling the source code from GitHub...'
                checkout scm
            }
        }

        stage('Install') {
            steps {
                echo 'Installing npm dependencies...'
                bat 'node --version'
                bat 'npm ci'
            }
        }

        stage('Test') {
            steps {
                echo 'Running the unit tests...'
                bat 'npm test'
            }
        }

        stage('Build') {
            steps {
                echo 'Building the project...'
                bat 'dir'
                bat 'node --check app.js'
                bat 'node --check server.js'
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying... (the real deployment is added in part 2)'
            }
        }
    }

    post {
        success {
            echo 'Pipeline finished successfully.'
        }
        failure {
            echo 'Pipeline failed, check the console output.'
        }
    }
}
