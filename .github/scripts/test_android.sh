#!/usr/bin/env bash
set -euo pipefail

case "${1:-}" in
  dev) variant=DevDebug; shared=(); check=--dev-tests ;;
  prod) variant=ProdRelease; shared=(:shared:jvmTest :sharedUi:jvmTest); check=--tests ;;
  *) exit 2 ;;
esac

verify=.github/scripts/verify_android_artifacts.py
if [[ ${RUNNER_ENVIRONMENT:-} == github-hosted ]]; then
  log=$(mktemp)
  trap 'rm -f "$log"' EXIT
  if ./gradlew "test${variant}UnitTest" "${shared[@]}" --no-parallel --max-workers=2 --rerun-tasks --continue --console=plain 2>&1 | tee "$log"; then
    python3 "$verify" "$check"
  else
    codes=("${PIPESTATUS[@]}")
    [[ ${codes[0]} == 1 && ${codes[1]} == 0 ]] || exit 1
    python3 "$verify" "$check" "$log"
  fi
  exit 0
fi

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
python3 "$verify" "$check"
