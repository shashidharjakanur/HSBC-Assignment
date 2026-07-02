FROM eclipse-temurin:21-jdk AS build

WORKDIR /app
COPY java-api .
RUN ./mvnw -q -DskipTests package

FROM eclipse-temurin:21-jre

WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
COPY data ./data

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
