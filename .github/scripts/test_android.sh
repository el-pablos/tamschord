#!/usr/bin/env bash
set -euo pipefail

case "${1:-}" in
  dev) variant=DevDebug; shared=() ;;
  prod) variant=ProdRelease; shared=(:shared:jvmTest :sharedUi:jvmTest) ;;
  *) exit 2 ;;
esac

# Release the compiler heap before starting the test JVM on small runners.
gradle() {
  ./gradlew --no-daemon --max-workers=1 --no-parallel --build-cache \
    -Pkotlin.compiler.execution.strategy=in-process \
    '-Dorg.gradle.jvmargs=-Xmx1450m -XX:MaxMetaspaceSize=480m -XX:ReservedCodeCacheSize=128m -XX:+UseSerialGC -XX:ActiveProcessorCount=2 -XX:+ExitOnOutOfMemoryError' "$@"
}

for task in "compile${variant}UnitTestJavaWithJavac" "${shared[@]/%/Classes}"; do
  gradle "$task"
done
for task in "test${variant}UnitTest" "${shared[@]}"; do
  gradle "$task" --rerun
done
