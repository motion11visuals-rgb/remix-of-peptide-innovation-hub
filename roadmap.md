# Current work

- [x] Make gift-only FREEGHK checkout completely free, with no payment or screenshot.
- [x] Enforce one FREEGHK claim per signed-in customer and show claim status.
- [x] Show a live gift supply message capped at the initial 10 vials.
- [x] Verify gift pricing, repeat-claim protection, a real temporary-customer claim, mobile offer, 123 tests, and build; removed the test order and restored stock.

- [x] Hide the gift code from the signed-out welcome offer and guest checkout hint; keep it in the signed-in account.
- [x] Verify the code is hidden in the welcome offer and guest checkout, and revealed in a temporary signed-in customer's account.

- [x] Make customer sign-in prominent on desktop and phones.
- [x] Add a dismissible free GHK-Cu offer after research verification using the current coupon terms.
- [x] Check whether customers can view past orders (not currently available).
- [x] Confirm no minimum purchase for the sign-in gift.
- [x] Enable signed-in customers to claim a free vial without buying other items.
- [x] Confirm delivery charges: latest selection retains $9 shipping and $2.99 processing.
- [x] Check signed-in gift checkout and updated offer in the running site with a temporary customer; no real order or payment submitted.

## Existing external follow-ups
- [ ] Activate customer accounts and the one-use gift rule on Vercel — owner must rerun the updated supplied customer-account setup in their separate database and redeploy.
- [ ] Activate live inventory on Vercel — owner must run the supplied inventory setup in their separate database and redeploy.
- [ ] Confirm owner orders and screenshot storage on the live Vercel site — waits on deployment and owner sign-in/logs.
- [ ] Activate order emails on Vercel — managed sending credentials are not provided there.
- [ ] Confirm Google HTTPS validation — waits on deployment and Google's validation process.
- [ ] Keep existing test orders and promo signup until the owner chooses to delete them.