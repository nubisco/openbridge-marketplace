# [1.16.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.15.4...v1.16.0) (2026-11-29)


### Features

* **auth:** sign in through Accord's shared library ([#23](https://github.com/nubisco/openbridge-marketplace/issues/23)) ([687b242](https://github.com/nubisco/openbridge-marketplace/commit/687b242256b63328c344165a93383a12c4ecb01a))

## [1.15.4](https://github.com/nubisco/openbridge-marketplace/compare/v1.15.3...v1.15.4) (2026-11-29)


### Bug Fixes

* **auth:** a malformed bearer token is a 401, not a 500 ([#22](https://github.com/nubisco/openbridge-marketplace/issues/22)) ([fc7afcd](https://github.com/nubisco/openbridge-marketplace/commit/fc7afcde609f35feced809392e9cca3259ff1add))

## [1.15.3](https://github.com/nubisco/openbridge-marketplace/compare/v1.15.2...v1.15.3) (2026-11-29)


### Bug Fixes

* **auth:** name Accord, not Platform, in settings, routes and copy ([#21](https://github.com/nubisco/openbridge-marketplace/issues/21)) ([3d19245](https://github.com/nubisco/openbridge-marketplace/commit/3d1924580c137111419c6779737ca3777c172bda))

## [1.15.2](https://github.com/nubisco/openbridge-marketplace/compare/v1.15.1...v1.15.2) (2026-11-28)


### Bug Fixes

* **auth:** a person removed or deactivated in Accord can no longer post ([b25d533](https://github.com/nubisco/openbridge-marketplace/commit/b25d53354cc9cb182c99948146996b8107ca25fd))

## [1.15.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.15.0...v1.15.1) (2026-11-27)


### Bug Fixes

* **reviews:** posts belong to the Accord account, not the email address ([0e51028](https://github.com/nubisco/openbridge-marketplace/commit/0e510281c666a665c8f9364a48b4b79ada006f62))

# [1.15.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.14.1...v1.15.0) (2026-11-25)


### Features

* **brand:** the icon is the new OpenBridge bridge with a plugin crate passing through ([2de67b1](https://github.com/nubisco/openbridge-marketplace/commit/2de67b1a5a39fb0e3e88c5f9354dfd0551d58675))

## [1.14.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.14.0...v1.14.1) (2026-10-23)


### Bug Fixes

* **deps:** hono 4.13.13, dompurify 3.4.17 and marked 18.1.1 ([c380022](https://github.com/nubisco/openbridge-marketplace/commit/c380022cec9eff6c00857c1161f63aab62b2c1ba))

# [1.14.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.13.0...v1.14.0) (2026-09-29)


### Bug Fixes

* **release:** use GH_TOKEN so the release can push past branch protection ([63c8423](https://github.com/nubisco/openbridge-marketplace/commit/63c8423607edae23753fe3826d5a4e542ce4c65f))


### Features

* **ui:** show each plugin's icon on cards and on the detail page ([a17e117](https://github.com/nubisco/openbridge-marketplace/commit/a17e1172d9a92b860c356c1ddcc390193d9fdf85))

# [1.13.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.12.6...v1.13.0) (2026-09-25)


### Features

* **theme:** take the accent from the home category ([2171399](https://github.com/nubisco/openbridge-marketplace/commit/2171399b624cb4f558d7890c54c231953cd8fa78)), closes [#086f9e](https://github.com/nubisco/openbridge-marketplace/issues/086f9e) [#5ec1e8](https://github.com/nubisco/openbridge-marketplace/issues/5ec1e8) [#7c3aed](https://github.com/nubisco/openbridge-marketplace/issues/7c3aed)

## [1.12.6](https://github.com/nubisco/openbridge-marketplace/compare/v1.12.5...v1.12.6) (2026-09-23)


### Bug Fixes

* **seo:** answer 404 for addresses that are not pages ([9e5ea29](https://github.com/nubisco/openbridge-marketplace/commit/9e5ea294f74957b7578e891818e35e4373f7997a))

## [1.12.5](https://github.com/nubisco/openbridge-marketplace/compare/v1.12.4...v1.12.5) (2026-09-17)


### Bug Fixes

* **ui:** type-check @nubisco/ui components and correct invalid variants ([16f0786](https://github.com/nubisco/openbridge-marketplace/commit/16f0786cdc25ef5491153e0880ad8d862e0249b1))

## [1.12.4](https://github.com/nubisco/openbridge-marketplace/compare/v1.12.3...v1.12.4) (2026-09-17)


### Bug Fixes

* run the git hooks with bun, the repo's package manager ([8e468d7](https://github.com/nubisco/openbridge-marketplace/commit/8e468d7fb1e0fede915b516c495098e9f68d4f2a))

## [1.12.3](https://github.com/nubisco/openbridge-marketplace/compare/v1.12.2...v1.12.3) (2026-09-08)


### Bug Fixes

* remove the unused verified flag ([a431c14](https://github.com/nubisco/openbridge-marketplace/commit/a431c14e4c0aff3a2880c088bad34a404bfe2f2b)), closes [#15](https://github.com/nubisco/openbridge-marketplace/issues/15)

## [1.12.2](https://github.com/nubisco/openbridge-marketplace/compare/v1.12.1...v1.12.2) (2026-09-08)


### Bug Fixes

* **deps:** upgrade @nubisco/ui to 4.1.2 and clear resolved issue backlog ([10acc76](https://github.com/nubisco/openbridge-marketplace/commit/10acc7671dd2b2a70257af675cbfb34cdf357a8c)), closes [#1](https://github.com/nubisco/openbridge-marketplace/issues/1) [#2](https://github.com/nubisco/openbridge-marketplace/issues/2) [#3](https://github.com/nubisco/openbridge-marketplace/issues/3) [#4](https://github.com/nubisco/openbridge-marketplace/issues/4) [#5](https://github.com/nubisco/openbridge-marketplace/issues/5) [#8](https://github.com/nubisco/openbridge-marketplace/issues/8) [#9](https://github.com/nubisco/openbridge-marketplace/issues/9) [#10](https://github.com/nubisco/openbridge-marketplace/issues/10) [#11](https://github.com/nubisco/openbridge-marketplace/issues/11) [#13](https://github.com/nubisco/openbridge-marketplace/issues/13) [#16](https://github.com/nubisco/openbridge-marketplace/issues/16)

## [1.12.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.12.0...v1.12.1) (2026-09-01)


### Bug Fixes

* **deps:** upgrade @nubisco/ui to 2.5.0 ([afa81d2](https://github.com/nubisco/openbridge-marketplace/commit/afa81d2cbb9b67b511f5a49d4dea45a87675e36f))

# [1.12.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.11.2...v1.12.0) (2026-08-15)


### Features

* **auth:** accept the SSO token from the URL fragment ([df52773](https://github.com/nubisco/openbridge-marketplace/commit/df52773f9ef442e886039cffb28133da2d9ec64b)), closes [#installation](https://github.com/nubisco/openbridge-marketplace/issues/installation)

## [1.11.2](https://github.com/nubisco/openbridge-marketplace/compare/v1.11.1...v1.11.2) (2026-08-14)


### Bug Fixes

* **auth:** stop the platform SSO token persisting in the callback URL ([b3a5915](https://github.com/nubisco/openbridge-marketplace/commit/b3a5915446de9f7276b9fbfbf00780e9f9778e9b))
* **auth:** stop the platform SSO token persisting in the callback URL ([01c4451](https://github.com/nubisco/openbridge-marketplace/commit/01c44518fe2b370ae3a476e6ebdc5de424c1fc50))

## [1.11.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.11.0...v1.11.1) (2026-07-24)


### Bug Fixes

* **favicon:** cache-bust favicon and manifest assets by content hash ([e80b418](https://github.com/nubisco/openbridge-marketplace/commit/e80b4181828310bf9bcfca24a51b73566c93a931))

# [1.11.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.10.0...v1.11.0) (2026-07-20)


### Features

* **branding:** new bridge logo and regenerated icon set ([ef04966](https://github.com/nubisco/openbridge-marketplace/commit/ef049663d8efa0b5378f5b7af895f157076b0883))

# [1.10.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.9.0...v1.10.0) (2026-06-17)


### Features

* **analytics:** migrate to @nubisco/analytics shared tracker ([b229dc9](https://github.com/nubisco/openbridge-marketplace/commit/b229dc9968d67521cc667669c1a91e010569f2a2))

# [1.9.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.8.0...v1.9.0) (2026-05-02)


### Features

* **auth:** force prompt=login on marketplace platform sign-in ([f0fff63](https://github.com/nubisco/openbridge-marketplace/commit/f0fff6374e5b8d75be6008858b4301a4df9009a3))

# [1.8.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.7.3...v1.8.0) (2026-04-26)


### Features

* sync sort, search, and page state with URL query params ([c1757c1](https://github.com/nubisco/openbridge-marketplace/commit/c1757c1172c4dea047847566decfcc7e105c113b))

## [1.7.3](https://github.com/nubisco/openbridge-marketplace/compare/v1.7.2...v1.7.3) (2026-04-25)


### Bug Fixes

* cast text params to uuid in SQL queries ([df65f07](https://github.com/nubisco/openbridge-marketplace/commit/df65f071cb2c569d9b29dcb5e1cf165174ffbf5c))

## [1.7.2](https://github.com/nubisco/openbridge-marketplace/compare/v1.7.1...v1.7.2) (2026-04-25)


### Bug Fixes

* crawler misses plugins due to npm search deep-pagination bugs ([c54b9c0](https://github.com/nubisco/openbridge-marketplace/commit/c54b9c0c931dc100631f9b27449ba476b4e609e6))

## [1.7.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.7.0...v1.7.1) (2026-04-22)


### Bug Fixes

* missing plugins from database ([9d497ef](https://github.com/nubisco/openbridge-marketplace/commit/9d497eff435428eac3fd1a30f19f97ebde00f2b1))

# [1.7.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.6.0...v1.7.0) (2026-04-19)


### Features

* prepare marketplace for public source release ([6c6614d](https://github.com/nubisco/openbridge-marketplace/commit/6c6614d09b4814491032e79c398817c7e061152b))

# [1.6.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.5.6...v1.6.0) (2026-04-18)


### Features

* migrate auth from local OTP/JWT to Nubisco Platform SSO ([f796f3a](https://github.com/nubisco/openbridge-marketplace/commit/f796f3a24c8e8773447afa5203654592ecaa8da1))

## [1.5.6](https://github.com/nubisco/openbridge-marketplace/compare/v1.5.5...v1.5.6) (2026-04-17)


### Bug Fixes

* **crawler:** handle missing repository.url in npm package metadata ([0b78ff1](https://github.com/nubisco/openbridge-marketplace/commit/0b78ff1083e7bb52b3d7ac5e20041ecf6ac5f18a))

## [1.5.5](https://github.com/nubisco/openbridge-marketplace/compare/v1.5.4...v1.5.5) (2026-04-17)


### Bug Fixes

* **crawler:** crawl openbridge- packages before homebridge- ([4fec201](https://github.com/nubisco/openbridge-marketplace/commit/4fec20122ad6627024e32113ccf448c9b9421ae1))

## [1.5.4](https://github.com/nubisco/openbridge-marketplace/compare/v1.5.3...v1.5.4) (2026-04-17)


### Bug Fixes

* **crawler:** remove duplicate log output in standalone mode ([aef7e98](https://github.com/nubisco/openbridge-marketplace/commit/aef7e98b5209e1d303ccbbcb9bb6dcdea215b8c5))

## [1.5.3](https://github.com/nubisco/openbridge-marketplace/compare/v1.5.2...v1.5.3) (2026-04-17)


### Bug Fixes

* **crawler:** throttle enrichment to avoid npm rate limits ([d525186](https://github.com/nubisco/openbridge-marketplace/commit/d52518641de45805e8dc771c1c5bea75968a1d83))

## [1.5.2](https://github.com/nubisco/openbridge-marketplace/compare/v1.5.1...v1.5.2) (2026-04-17)


### Bug Fixes

* **crawler:** handle scoped packages in display name generation ([62136ed](https://github.com/nubisco/openbridge-marketplace/commit/62136ed7628ac55eb1fe02e0349f4d191a32c264))

## [1.5.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.5.0...v1.5.1) (2026-04-17)


### Bug Fixes

* **ci:** disable git hooks in release workflow ([7d8899e](https://github.com/nubisco/openbridge-marketplace/commit/7d8899e0936956d06cfa39ab6d21c5db579974a9))
* **ci:** regenerate bun.lock after dependency changes ([db36a55](https://github.com/nubisco/openbridge-marketplace/commit/db36a5544b76723cae22bb2c1efa9e1e4d9ac020))
* prevent concurrent crawls and reduce API rate limiting ([13b99f2](https://github.com/nubisco/openbridge-marketplace/commit/13b99f2fadee54cbbffcf07befe910401d13e8bb))

# [1.5.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.4.3...v1.5.0) (2026-04-10)


### Bug Fixes

* auth issues in Q&A and reviews ([1cbb3c6](https://github.com/nubisco/openbridge-marketplace/commit/1cbb3c6280b545f1ae9b12ffefd474369af0d35b))
* format server/auth.ts ([a854b37](https://github.com/nubisco/openbridge-marketplace/commit/a854b371a64e865579c9b6aa0845d796177473c1))
* format server/index.ts and PluginView.vue ([e54120b](https://github.com/nubisco/openbridge-marketplace/commit/e54120b699fa435f50346da43b0f0c557983aa8c))
* search flicker, sponsor links, OTP errors, modal visibility, invalid dates, favicon ([9adf8b2](https://github.com/nubisco/openbridge-marketplace/commit/9adf8b2cf3baffb5b760977936c5a4487456ba10))


### Features

* add Nubisco Platform JWT support for reviews and Q&A ([8fc2d4d](https://github.com/nubisco/openbridge-marketplace/commit/8fc2d4d6ec1c5fdd228ec7c464bcb4c93666e165))

## [1.4.3](https://github.com/nubisco/openbridge-marketplace/compare/v1.4.2...v1.4.3) (2026-04-09)


### Bug Fixes

* resolve readme links ([0851748](https://github.com/nubisco/openbridge-marketplace/commit/0851748641eef634c2d89a9ab9038cf877061026))

## [1.4.2](https://github.com/nubisco/openbridge-marketplace/compare/v1.4.1...v1.4.2) (2026-04-09)


### Bug Fixes

* idempotent reviews migration crashing on restart ([afe1109](https://github.com/nubisco/openbridge-marketplace/commit/afe1109f17997f4bdb331b9320497480ea5af608))

## [1.4.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.4.0...v1.4.1) (2026-04-09)


### Bug Fixes

* version history invalid dates, broken search, core packages excluded from results ([e1890a0](https://github.com/nubisco/openbridge-marketplace/commit/e1890a043c05466ce3a9572dd393e959416c00f9))

# [1.4.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.3.0...v1.4.0) (2026-04-09)


### Bug Fixes

* replace multi-statement inline event handler with resetOtp method ([11b2351](https://github.com/nubisco/openbridge-marketplace/commit/11b2351e94caaaf4a4c8546de013a309feb47401))


### Features

* authenticated Q&A and thumbs-up/down reviews with rate limiting ([5acfb28](https://github.com/nubisco/openbridge-marketplace/commit/5acfb2828e07346e8afa277675fd5ca0365829a9))

# [1.3.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.2.0...v1.3.0) (2026-04-08)


### Features

* **branding:** openbridge logo, proper header/footer, privacy & terms pages ([89cea79](https://github.com/nubisco/openbridge-marketplace/commit/89cea799967442496bc14e885186bf7069c00342))

# [1.2.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.1.0...v1.2.0) (2026-04-08)


### Features

* **crawler:** fetch GitHub stars + sponsors; expose in plugins API ([806a119](https://github.com/nubisco/openbridge-marketplace/commit/806a1196445c902c6f9a514b4583bed8707521f1))

# [1.1.0](https://github.com/nubisco/openbridge-marketplace/compare/v1.0.5...v1.1.0) (2026-04-08)


### Features

* **plugin-view:** tabbed layout — Overview, Version History, Q&A, Rating & Review ([0bcdc53](https://github.com/nubisco/openbridge-marketplace/commit/0bcdc53bb9971771aa54233f779552ba9ff34acc))

## [1.0.5](https://github.com/nubisco/openbridge-marketplace/compare/v1.0.4...v1.0.5) (2026-04-08)


### Bug Fixes

* **marketplace:** icons on cards, keywords parsing, filter unrelated packages ([ffdc99a](https://github.com/nubisco/openbridge-marketplace/commit/ffdc99adc76f8e267e1e58239b33b1a499ef3733))

## [1.0.4](https://github.com/nubisco/openbridge-marketplace/compare/v1.0.3...v1.0.4) (2026-04-08)


### Bug Fixes

* **crawler:** add exponential backoff retry on npm 429 rate limit ([80f8f21](https://github.com/nubisco/openbridge-marketplace/commit/80f8f211fa9877cd3b867881129947e152223e9b))

## [1.0.3](https://github.com/nubisco/openbridge-marketplace/compare/v1.0.2...v1.0.3) (2026-04-08)


### Bug Fixes

* **server:** correct row destructuring for postgres count query ([bfd511f](https://github.com/nubisco/openbridge-marketplace/commit/bfd511f88e72540331d5fcf6d65f3ef95813543c))

## [1.0.2](https://github.com/nubisco/openbridge-marketplace/compare/v1.0.1...v1.0.2) (2026-04-08)


### Bug Fixes

* add @nubisco/ui theme CSS and run crawler on boot when DB is empty ([0815abe](https://github.com/nubisco/openbridge-marketplace/commit/0815abe05b00c6ee2d05868dfffedd709644e5cd))

## [1.0.1](https://github.com/nubisco/openbridge-marketplace/compare/v1.0.0...v1.0.1) (2026-04-08)


### Bug Fixes

* **ci:** ignore CHANGELOG.md and bun.lock in prettier ([7721912](https://github.com/nubisco/openbridge-marketplace/commit/7721912c761db85a3f72dcafec6d662b375cf338))
* **docker:** remove invalid --production=false flag from bun install ([6ff7e28](https://github.com/nubisco/openbridge-marketplace/commit/6ff7e28c229b2c3ff8ecededdc5a2906a3d63e12))

# 1.0.0 (2026-04-08)


### Bug Fixes

* **ci:** add eslint.config.mjs, .prettierrc, tsconfig.json and fix lint script ([d08e6e2](https://github.com/nubisco/openbridge-marketplace/commit/d08e6e2130cc6226b903b563b35c17ee03b21e06))
* **ci:** add missing server deps, fix typecheck and build errors ([03b65ad](https://github.com/nubisco/openbridge-marketplace/commit/03b65ad5c74bb2bc5e58de398e71bb007220c475))
* **ci:** pin Node 22 for semantic-release in release workflow ([9baa0bb](https://github.com/nubisco/openbridge-marketplace/commit/9baa0bb648be45f95205b774db0fd4ecb32a9a52))
* **ci:** remove SSH deploy step, only push image to GHCR ([e9be571](https://github.com/nubisco/openbridge-marketplace/commit/e9be571081c4fc4f9f5340495532545f12aae90e))
* **docker:** align docker-compose with analytics pattern ([689cb61](https://github.com/nubisco/openbridge-marketplace/commit/689cb61eef4123ee372ea5f71b2d57ea31e6ba34))


### Features

* **analytics:** integrate nubisco/analytics for pageview and event tracking ([3c41137](https://github.com/nubisco/openbridge-marketplace/commit/3c41137dfe9bee494b2f986245bb4ddbbb39a2f1))
* scaffold openbridge-marketplace plugin directory ([0663f17](https://github.com/nubisco/openbridge-marketplace/commit/0663f174f93b78580319672c1e8be673d0eb26f4))
