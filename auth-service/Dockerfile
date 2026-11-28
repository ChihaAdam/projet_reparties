FROM maven:3.8.8-eclipse-temurin-8 AS build
WORKDIR /workspace
COPY contracts/auth-api/pom.xml contracts/auth-api/pom.xml
COPY contracts/auth-api/src contracts/auth-api/src
RUN mvn -q -f contracts/auth-api/pom.xml install -DskipTests
COPY auth-service/pom.xml auth-service/pom.xml
COPY auth-service/src auth-service/src
RUN mvn -q -f auth-service/pom.xml package -DskipTests

FROM eclipse-temurin:8-jre
WORKDIR /app
COPY --from=build /workspace/auth-service/target/auth-service-0.1.0-SNAPSHOT.jar /app/auth-service.jar
EXPOSE 1099
ENTRYPOINT ["java", "-jar", "/app/auth-service.jar"]
