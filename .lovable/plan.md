# Homepage NSE and BSE share-price strip

## Goal
Display Ramky Infrastructure’s NSE and BSE share prices in a compact strip at the top of the homepage, above the navigation. Keep the existing branding, menus and other pages unchanged.

## Provider recommendation and launch dependency
Start with **Global Datafeeds**, with **TrueData** as a comparison candidate. Global Datafeeds documents real-time NSE and BSE coverage through REST and WebSocket APIs, and NSE’s published authorised-vendor list includes both companies.

Before purchasing or integrating a feed, obtain written confirmation of:
- Public, unauthenticated website display of Ramky’s two share quotes on ril.siplproducts.com, rather than a personal trading subscription.
- Coverage of NSE RAMKY and BSE 533262, including last traded price, previous close, quote timestamp and market status.
- Actual latency, permitted refresh interval, attribution, caching restrictions and exchange fees.
- Permission for development/preview testing and the self-hosted production deployment.
- Total subscription cost, API documentation and a test account or sample response.

Vendor authorisation does not by itself grant this website redistribution rights. No price or public-display licence is confirmed yet. The owner must approve the quoted subscription and licence before live activation. Do not scrape exchange pages, use broker credentials as a public feed, or present delayed quotes as live.

Sources:
- https://globaldatafeeds.in/apis/
- https://globaldatafeeds.in/about-us/
- https://www.truedata.in/about-us
- https://nsearchives.nseindia.com/web/sites/default/files/inline-files/Authorized_Realtime_Data_Vendors.pdf

## Implementation order

### 1. Confirm and connect the licensed feed
Check available Lovable connections for the selected provider. Use an existing suitable connection or a custom connector when supported; otherwise request credentials securely after explaining the setup. Keep credentials out of the public website and source files. Hold provider-specific integration until its documentation and licence are available.

### 2. Add the homepage stock strip
The existing SiteHeader is fixed at the top and already handles desktop menus and mobile navigation. Insert the strip above its logo/menu row only on the homepage.

Show each exchange’s label, rupee price, signed daily change and percentage, and the source’s last-update time in IST. Use restrained Ramky colours, directional icons and signed numbers so colour is not the only indicator. Keep both quotes readable on phones without a scrolling marquee.

Adjust the homepage’s content clearance and anchor positioning to account for the extra header height. Preserve dropdown alignment, hover bridges, keyboard controls and touch navigation. Do not add the strip to the dedicated Investors or Sustainability headers or Admin.

### 3. Add simple Admin controls
Follow the existing Admin-first approach with a stock-display control in Website Settings:
- Show/hide the strip.
- Enable either or both exchanges.
- View the feed’s current status and latest successful quote time.

Prices are supplied by the feed, not manually edited. Credentials remain in secure connection/secret settings. Use the existing site_settings mechanism for display controls; verify its public-read permissions and supply the matching self-hosted upgrade if new keys require one. Add only storage needed by these controls and, if required by the approved feed strategy, a bounded shared quote cache.

### 4. Handle updates and failures honestly
Refresh while the homepage is visible, using a provider-permitted cadence. Reuse recent quotes across visitors where the licence permits, rather than multiplying upstream requests for every visitor. Do not fetch on every navigation render or run unattended jobs unnecessarily.

Use the feed timestamp to identify stale quotes. After market closure, show the last trading quote and its actual date/status. If one exchange fails, keep the other usable. Retain a previous quote only when allowed and clearly label it stale; when there is no valid quote, show “Price unavailable”, never zero or invented data. Feed outages must not block the homepage or navigation.

### 5. Verify and deploy
Test quote mapping, signed change calculations, missing values, stale quotes, individual exchange failures and closed-market responses. Check the homepage at desktop, tablet and phone sizes for readable prices, no clipped menus, no content covered by the header and preserved navigation. Check Admin access and persistence of its controls.

Exercise the licensed feed with real credentials before claiming live prices work. If credentials or licensing are pending, keep the feature disabled and report that dependency explicitly.

Provide production steps for the self-hosted server: any required SQL upgrade, secure credential configuration, frontend rebuild and server redeployment. Verify on ril.siplproducts.com after deployment; preview verification alone is not production verification.

## Technical details
- Put keyed provider calls in a TanStack server function, never browser code or a new Edge Function.
- Return only public quote fields and display status; validate exchange identifiers and normalise provider responses.
- Derive daily change from approved response fields or price minus previous close; guard missing/zero previous-close values.
- Keep an adapter boundary so switching the approved provider does not require redesigning the header.
- Choose REST snapshots versus streaming only after verifying the feed’s API, latency requirements and both hosting environments. Do not assume a persistent connection or process-local cache survives deployment.
- Add provider calls, timeout/error handling and cache behaviour according to its documented limits and licence.

## Out of scope
Nifty/Sensex indices, historical charts, trading, extra stocks, unrelated page redesigns and manually entered market prices.
