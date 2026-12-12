#!/usr/bin/env bash
# Fail when a submodule gitlink is pointed at a feature-branch commit instead
# of the repo's main branch, and warn when a pin has fallen behind main.
#
# This catches the two multi-agent failure modes that `verify-submodule-pins.sh`
# (SHA-exists check) does not:
#   1. a gitlink pinned to a commit that lives only on a feature branch
#      (an agent committed on feat/... and advanced the parent pin by mistake);
#   2. a gitlink that is stale relative to the repo's current main head
#      (two agents re-pinned submodules in a last-write-wins race, leaving the
#      parent a commit or two behind what landed milliseconds later).
#
# Modes:
#   --strict   exit non-zero on both "not on main" AND "behind main".
#              Recommended for a scheduled audit, not as a PR-blocker.
#   (default)  exit non-zero only on "not on main"; "behind main" is advisory.
#
# Usage: bash .github/scripts/check-submodule-pins-on-main.sh [--strict]
# Needs a token that can read the private repos: GITHUB_TOKEN / REPO_CHECKOUT_PAT.
set -euo pipefail

strict=false
[[ "${1:-}" == "--strict" ]] && strict=true

root="$(git rev-parse --show-toplevel)"
cd "$root"

token="${REPO_CHECKOUT_PAT:-${GITHUB_TOKEN:-${TOKEN:-}}}"
auth_args=(-H "Accept: application/vnd.github+json" -H "X-GitHub-Api-Version: 2022-11-28")
if [[ -n "$token" ]]; then
  auth_args+=(-H "Authorization: Bearer ${token}")
fi

# gh api prefers the graphql/rest token; curl the REST API directly so the
# REPO_CHECKOUT_PAT / GITHUB_TOKEN in CI works without extra setup.
api() {
  curl -sS -L "${auth_args[@]}" "$1"
}

main_sha() { # repo -> sha of default branch head
  local repo="$1" body
  body="$(api "https://api.github.com/repos/${repo}/commits/HEAD")" || true
  { grep -o '"sha": *"[0-9a-f]\+"' <<<"$body" || true; } | head -1 \
    | sed -E 's/.*"sha": *"([0-9a-f]+)"/\1/'
}

is_ancestor_on_github() { # repo, sha, upstream_sha -> 0 if pin has no commits missing from main
  local repo="$1" sha="$2" upstream="$3" body
  # compare/<sha>...<upstream> reports "how far <upstream> is from <sha>":
  #   behind_by = commits in <sha> NOT in <upstream> (feature-branch leftover)
  # Pin is on main IFF behind_by == 0 (ahead_by may be >0 = pin is stale).
  body="$(api "https://api.github.com/repos/${repo}/compare/${sha}...${upstream}")" || true
  local behind
  behind="$(grep -o '"behind_by": *[0-9]*' <<<"$body" | head -1 | grep -o '[0-9]*' || true)"
  [[ -n "$behind" && "$behind" == "0" ]]
}

failed=0
while read -r key path; do
  name="${key#submodule.}"
  name="${name%.path}"
  url="$(git config -f .gitmodules --get "submodule.${name}.url")"
  sha="$(git rev-parse "HEAD:${path}")"
  repo="${url#https://github.com/}"
  repo="${repo%.git}"

  upstream="$(main_sha "$repo")"
  if [[ -z "$upstream" || "$upstream" != [0-9a-f][0-9a-f]* ]]; then
    echo "skip    ${path}  cannot resolve main head for ${repo}"
    continue
  fi

  if [[ "$sha" == "$upstream" ]]; then
    echo "ok      ${path}  ${sha:0:12} = main"
  elif is_ancestor_on_github "$repo" "$sha" "$upstream"; then
    # On main, but not the tip: agent re-pinned to an earlier commit.
    if [[ "$strict" == true ]]; then
      echo "BEHIND  ${path}  ${sha:0:12} (main is ${upstream:0:12})  ${repo}"
      failed=1
    else
      echo "behind  ${path}  ${sha:0:12} (main is ${upstream:0:12})  ${repo}"
    fi
  else
    echo "NOTMAIN ${path}  ${sha:0:12}  ${repo}"
    echo "        gitlink points at a commit that is not an ancestor of main."
    echo "        It was likely committed on a feature branch. Rebase/merge the"
    echo "        submodule onto main, then re-pin the parent to the main SHA."
    failed=1
  fi
done < <(git config -f .gitmodules --get-regexp '^submodule\..*\.path$')

exit "$failed"