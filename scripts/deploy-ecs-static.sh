#!/usr/bin/env bash

set -euo pipefail

site_dir="${1:?Static site directory is required}"
release_id="${2:?Release ID is required}"
app_dir="${VISION_APP_DIR:-/opt/vision-design-system}"
web_root="${app_dir}/dist/docs"
publish_files=(index.html demo/index.html release-version.txt)

for file in "${publish_files[@]}"; do
  test -s "${site_dir}/${file}"
done
test "$(cat "${site_dir}/release-version.txt")" = "${release_id}"
test -d "${site_dir}/assets"
test -d "${site_dir}/demo/assets"
test -d "${web_root}"

exec 9>"${app_dir}/dist/.vision-static.lock"
flock -x 9

work_dir=$(mktemp -d "${app_dir}/dist/.vision-static.XXXXXXXX")
backup_dir="${work_dir}/backup"
next_dir="${work_dir}/next"
publishing=false

cleanup() {
  local status=$?
  trap - EXIT

  if [[ ${status} -ne 0 && ${publishing} == true ]]; then
    local file
    local rollback_failed=false
    for file in "${publish_files[@]}"; do
      if [[ -f "${backup_dir}/${file}" ]]; then
        mv -f -- "${backup_dir}/${file}" "${web_root}/${file}" || rollback_failed=true
      else
        rm -f -- "${web_root}/${file}" || rollback_failed=true
      fi
    done
    if [[ ${rollback_failed} == true ]]; then
      echo "Could not restore all entry files; remaining backups are in ${backup_dir}." >&2
      exit "${status}"
    fi
    echo "Restored the previous static entry files." >&2
  fi

  rm -rf -- "${work_dir}"
  exit "${status}"
}

trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

mkdir -p "${backup_dir}/demo" "${next_dir}/demo" "${web_root}/demo"
for file in "${publish_files[@]}"; do
  if [[ -f "${web_root}/${file}" ]]; then
    cp -p -- "${web_root}/${file}" "${backup_dir}/${file}"
  fi
  install -m 0644 -- "${site_dir}/${file}" "${next_dir}/${file}"
done

# Vite assets are content-hashed. Keep older assets available to Chat and open tabs.
rsync -a --ignore-existing "${site_dir}/assets/" "${web_root}/assets/"
rsync -a --ignore-existing "${site_dir}/demo/assets/" "${web_root}/demo/assets/"

publishing=true
for file in "${publish_files[@]}"; do
  mv -f -- "${next_dir}/${file}" "${web_root}/${file}"
done
publishing=false

echo "Static release ${release_id} deployed successfully."
