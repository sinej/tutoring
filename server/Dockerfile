# 1단계: Gradle 빌드
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY gradlew build.gradle settings.gradle ./
COPY gradle gradle
# 의존성 레이어 캐시 (실패해도 무방 — 다음 단계에서 재해석)
RUN ./gradlew --no-daemon dependencies > /dev/null 2>&1 || true
COPY src src
RUN ./gradlew --no-daemon bootJar -x test

# 2단계: 실행 이미지
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
EXPOSE 8080
# DB 접속 정보는 배포 환경에서 SPRING_DATASOURCE_URL / USERNAME / PASSWORD,
# JWT 시크릿은 JWT_SECRET 환경변수로 주입한다.
ENTRYPOINT ["java", "-jar", "app.jar"]
