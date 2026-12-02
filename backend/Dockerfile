# Stage 1: build the jar with Maven (no wrapper needed inside Docker)
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
# Tests are run locally / in CI before deploying, so the image build skips them.
RUN mvn -q -B -DskipTests package

# Stage 2: small runtime image with only the JRE and the jar
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/backend-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
