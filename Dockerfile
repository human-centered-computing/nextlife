FROM eclipse-temurin:17-jdk-noble@sha256:1f007816337aa8825999d48a14f2891baee0a52fafe572c17d0b88ddb4163158 AS build
WORKDIR /src
COPY backend/NextLife.java .
RUN javac --release 17 -d /out NextLife.java

FROM eclipse-temurin:17-jre-noble@sha256:115348f555cbf3025f5e4815e942538d642038a74976b6236cd6130f3b039004
WORKDIR /app
COPY --from=build /out/ ./
USER 65534:65534
EXPOSE 8080
ENTRYPOINT ["java", "--add-modules", "jdk.httpserver", "-cp", "/app", "NextLife"]
