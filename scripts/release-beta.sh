#!/usr/bin/env bash
set -euo pipefail

if [[ -n "$(git status --porcelain package.json)" ]]; then
  echo "package.json has uncommitted changes — aborting" >&2
  exit 1
fi

BASE_VERSION="$(node -p "require('./package.json').version")"
SHA="$(git rev-parse --short HEAD)"
BETA_VERSION="${BASE_VERSION%-*}-beta.${SHA}"

trap 'git checkout -- package.json' EXIT

npm version "$BETA_VERSION" --no-git-tag-version --allow-same-version >/dev/null
echo "Publishing $BETA_VERSION under dist-tag 'beta'…"
pnpm publish --tag beta --no-git-checks