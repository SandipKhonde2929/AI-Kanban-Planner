
# Stage 1: Build Spring Boot Application
FROM --platform=linux/amd64 maven:3.9.9-eclipse-temurin-21 AS build

WORKDIR /app

# Copy Maven configuration
COPY pom.xml .

# Download dependencies
RUN mvn -q dependency:go-offline

# Copy source code
COPY src ./src

# Build application
RUN mvn -q clean package -DskipTests

# Stage 2: Run Spring Boot Application
FROM --platform=linux/amd64 eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
