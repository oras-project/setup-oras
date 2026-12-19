# Contributor Guide

## Pull request titles

PR titles must follow [Conventional Commits](https://www.conventionalcommits.org/).
The title becomes the squash-merge commit title on `main`, and the
[`pr-title`](.github/workflows/pr-title.yml) workflow validates it.

Allowed types:

`feat`, `fix`, `docs`, `chore`, `build`, `ci`, `test`, `refactor`, `perf`, `style`, `revert`, `release`

Scopes are optional. Mark breaking changes with `!`, for example
`feat!: drop support for legacy inputs` or `fix(checksum)!: verify by default`.

## Sign-off

Contributors must sign off their commits using the
[Developer Certificate of Origin](https://developercertificate.org/):

```bash
git commit -s
```

Branch protection on `main` also requires signed commits, so every commit
must carry a verified GPG or SSH signature as well as the sign-off:

```bash
git commit -S -s
```

To use SSH signing, add the key on GitHub at
<https://github.com/settings/ssh/new> with **Key type: Signing Key**.
A key registered only as an authentication key is not used to verify
signatures, even if it is the same key, and the commit shows as unverified.

To sign an existing commit, amend it and force-push:

```bash
git commit --amend --no-edit -S -s
git push --force-with-lease
```

## Development

```bash
npm ci        # install dependencies
npm run build # rebuild dist/
npm test      # run the tests
```
