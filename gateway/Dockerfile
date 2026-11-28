FROM maven:3.8.8-eclipse-temurin-8 AS build
WORKDIR /workspace
COPY contracts/auth-api/pom.xml contracts/auth-api/pom.xml
COPY contracts/auth-api/src contracts/auth-api/src
RUN mvn -q -f contracts/auth-api/pom.xml install -DskipTests
COPY contracts/model-service.idl contracts/model-service.idl
COPY gateway/pom.xml gateway/pom.xml
COPY gateway/src gateway/src
RUN mvn -q -f gateway/pom.xml package -DskipTests

FROM eclipse-temurin:8-jre
WORKDIR /app
COPY --from=build /workspace/gateway/target/gateway-0.1.0-SNAPSHOT.jar /app/gateway.jar
EXPOSE 8080
ENTRYPOINT ["java", "-Dfile.encoding=UTF-8", "-Dcom.sun.CORBA.codeset.charsets=0x05010001,0x00010109", "-Dcom.sun.CORBA.codeset.wcharsets=0x00010109,0x05010001", "-jar", "/app/gateway.jar"]
