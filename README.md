# PingChat

PingChat is an open-source chat platform: Discord-style Spaces (communities with channels) with Telegram-style speed, private and secure by default. It runs as a hosted platform and as a self-hostable bundle from the same code.

## Status

Pre-alpha. The foundation is in place (monorepo, Convex backend, web app, email sign-up with verification). There is no chat yet.

## Planned features

- Spaces with categories, text channels, roles and permissions
- Direct messages, later friends and group DMs
- Fast, local-first web client with virtualized history and an offline cache
- Verified email and passkey sign-in, 2FA later
- End-to-end encryption for messages and calls (hybrid post-quantum, MLS)
- Voice and video calls

## Self-hosting

PingChat ships a Docker Compose bundle with a self-hosted Convex backend, the web app and SMTP-based email. See [docs/SETUP.md](docs/SETUP.md).

## Development

See [docs/SETUP.md](docs/SETUP.md) for local development and both deployment targets, and [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

The app is licensed under the [GNU Affero General Public License v3.0](LICENSE). SDKs and bot libraries will be published under Apache-2.0. Contributors sign a [Contributor License Agreement](CLA.md).
