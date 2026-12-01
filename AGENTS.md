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

## Development

```bash
npm ci        # install dependencies
npm run build # rebuild dist/
npm test      # run the tests
```
