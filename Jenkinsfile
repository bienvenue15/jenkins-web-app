pipeline {
    agent any

    environment {
        IMAGE_NAME            = 'jenkins-web-app'
        DOCKER_CREDENTIALS_ID = 'docker-hub-credentials' // Jenkins credentials ID
        CONTAINER_NAME        = 'jenkins-web-app'
        HOST_PORT             = '8081' // Jenkins itself already uses 8080
    }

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
                bat 'npm ci'
            }
        }

        stage('Test') {
            steps {
                echo 'Running the unit tests...'
                bat 'npm test'
            }
        }

        stage('Build Docker Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS_ID,
                                                  usernameVariable: 'DOCKER_USER',
                                                  passwordVariable: 'DOCKER_PASS')]) {
                    bat 'docker build -t %DOCKER_USER%/%IMAGE_NAME%:%BUILD_NUMBER% -t %DOCKER_USER%/%IMAGE_NAME%:latest .'
                }
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS_ID,
                                                  usernameVariable: 'DOCKER_USER',
                                                  passwordVariable: 'DOCKER_PASS')]) {
                    bat 'echo %DOCKER_PASS%| docker login -u %DOCKER_USER% --password-stdin'
                    bat 'docker push %DOCKER_USER%/%IMAGE_NAME%:%BUILD_NUMBER%'
                    bat 'docker push %DOCKER_USER%/%IMAGE_NAME%:latest'
                }
            }
        }

        stage('Deploy to Local Docker Host') {
            steps {
                withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS_ID,
                                                  usernameVariable: 'DOCKER_USER',
                                                  passwordVariable: 'DOCKER_PASS')]) {
                    // remove the old container if there is one, then start the new image
                    bat 'docker rm -f %CONTAINER_NAME% || exit 0'
                    bat 'docker run -d --name %CONTAINER_NAME% -p %HOST_PORT%:3000 %DOCKER_USER%/%IMAGE_NAME%:latest'
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                // give the container a few seconds to start, then call it
                bat 'ping -n 6 127.0.0.1 > nul'
                bat 'curl -f http://localhost:%HOST_PORT%/'
                bat 'curl -f http://localhost:%HOST_PORT%/health'
            }
        }
    }

    post {
        always {
            bat 'docker logout'
        }
        success {
            echo 'Pipeline finished: image pushed and container deployed.'
        }
        failure {
            echo 'Pipeline failed, check the console output.'
        }
    }
}
