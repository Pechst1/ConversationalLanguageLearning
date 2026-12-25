# The phone app without a Mac

GitHub builds the app on its own Mac and hands it to TestFlight; the phone gets it from there.
`.github/workflows/testflight.yml` is the build, `web-frontend/scripts/testflight.mjs` its steps.

New episodes need no new app: they come from the server. New screens do.

## A new version

GitHub → Actions → «iPhone app» → Run workflow (branch `main`), once the last merge is live: a run on a version the server does
not have yet sends nothing and says so. When it is done, Apple prepares the build for some
minutes, then TestFlight offers it. A build can be used for 90 days.

If something is missing, the run stops before it builds and its summary says what. If GitHub has no Mac free, it gives up after
a quarter of an hour: start it again with the other kind of Mac.

## Once, by the owner

Everything works in Safari on the phone. Keys are typed into GitHub only, never into a chat, a file or an issue.

1. **The app at Apple.** appstoreconnect.apple.com → Apps → + → New App: iOS, a name, a language, the bundle id
   `com.pixellab.feuilleton`, any SKU, full access. If the bundle id is not offered, register it first at
   developer.apple.com → Identifiers → + → App IDs, with Push Notifications.
2. **The key.** appstoreconnect.apple.com → Users and Access → Integrations → App Store Connect API → Team Keys → +, with the role
   **Admin** (Apple signs in the cloud only for that role). Note the Key ID and the Issuer ID; the `.p8` file can be downloaded once.
3. **The key at GitHub.** Repository → Settings → Environments → New environment `testflight` (if it is
   there already, open it). Before the keys go in, set the deployment branches: selected branches, `main`. Then three environment secrets: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY` (the whole text of the `.p8` file).
4. **The phone.** After the first build: App Store Connect → the app → TestFlight → Internal Testing → +, with automatic
   distribution, and invite yourself. Install TestFlight from the App Store and accept the invitation.

## How it is signed

The archive is built unsigned, gets the rights in `App.entitlements`, and is signed by Apple's cloud when it is sent. No certificate
is kept anywhere, and none piles up in the account. The logs are public: the steps print our own sentences and, when
Xcode fails, its error lines without names.

A branch that changes the shell or this build plays everything except the last step, without keys. The two lanes in
`web-frontend/fastlane/` still work on a Mac; the cloud build does not add rows to [release-status.md](release-status.md), its runs
are the record.
