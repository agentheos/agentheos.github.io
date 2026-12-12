# Contributing

## Releases

Work lands on `develop`. A release is a pull request from `develop` to `main`, and the owner merges it as a squash.

Before you open the release PR, run `node tools/check-facts.mjs <source checkout>` on your machine (see `tools/README.md`). It needs a checkout of the private source repo, so the workflows do not run it.

Title the release PR `Release vYYYY.MM.DD` or `Release <what it holds>`, with a space after "Release". A title that is exactly "Release vYYYY.MM.DD" or "Release vYYYY.MM.DD-N" (optionally followed by the PR number the squash adds) sets the tag. Any other "Release ..." title gets today's date. A title like "Release: ..." is not tagged.

When the squash lands on `main`, `.github/workflows/release.yml` does the rest. Nobody needs to do anything by hand:

1. It tags the release commit. A `vYYYY.MM.DD` or `vYYYY.MM.DD-N` in the title becomes the tag; otherwise the tag is `v` plus today's UTC date. A tag that is taken gets the next free `-2`, `-3`, and so on.
2. It makes a GitHub release for the tag, with notes GitHub writes from the merged pull requests.
3. It merges `main` back into `develop`, so the next release PR shows only new work.

GitHub keeps only one release run waiting. If a third push to `main` arrives while one run is active and one is waiting, the waiting run is dropped. The next run therefore tags every untagged release commit on `main` since the last tag, oldest first. The release step also makes a release for any earlier tag that has none, so a release that failed is made on the next run.

### The one secret

The workflow needs `RELEASE_DEPLOY_KEY`, a deploy key with write access, stored as a secret in the `release` environment. The `develop` ruleset must let deploy keys bypass it, because the merge back into `develop` is a direct push. The tag and the release use the run's own token.

### When the run fails

The merge back into `develop` fails when `main` and `develop` conflict, or when the key is missing or not allowed to push to `develop`. The run then opens an issue titled "Release workflow failed" with a link to the run. Nothing is forced: fix the conflict or the key by hand, then re-run the workflow. A re-run makes no second tag or release.
