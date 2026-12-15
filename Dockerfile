FROM eclipse-temurin:17-jdk-alpine AS build
WORKDIR /src
COPY backend/NextLife.java .
RUN javac --release 17 -d /out NextLife.java

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /out/ ./
USER 65534:65534
EXPOSE 8080
ENTRYPOINT ["java", "--add-modules", "jdk.httpserver", "-cp", "/app", "NextLife"]
