# D4U Source Protection: Logic Review (Code and UI)

## 1. Purpose and scope
This review documents how D4U applies source protection, based on the D4U code and its screens, so the business can compare it with what the South Zone expects.

Sources used: the D4U pre-prod (UAT) release source code (`com.godrej.properties`), the enquiry, sales and invite-code screens in the same release, and the prod source and logs for cross-checks.

Not covered: Salesforce-side configuration (triggers, flows, validation rules, field lock rules). Where this document describes Salesforce behaviour, it says what the D4U code shows or implies, and flags the rest for confirmation.

## 2. What source protection is
It locks the Walk-in Source chosen when an enquiry is created, so the same customer can't be registered again under a different source while the first enquiry is still recent.

- The Walk-in Source is selected at enquiry creation and stored on the enquiry.
- A customer is identified by mobile number within a project.
- An existing enquiry is protected when it has a site visit, appointment or virtual meeting done, and the visit falls inside the protection window.
- The window is the project setting `ENQUIRY_LASTMODIFY_DAY_COUNT`. If the project has no value, the code default is 60 days.
- A protected enquiry gets `issource_apply = N`. Its source can't be changed, and a new invite code or enquiry isn't allowed for that customer.
- An unprotected enquiry gets `issource_apply = Y`, and the source can be edited or applied.

The 60-day default is from the code. The value configured per project is not visible in the source and must be read from the config table.

## 3. Where it is enforced
It is applied in five places, and the logic is written twice: once for the D4U screens and once for the channel-partner and Ambassador APIs.

- **Invite code generation** (`MobileUniqueTokenServiceImpl.insert`): if the customer is locked as ENQUIRY, the code is refused with "Customer has already visited the site, and the enquiry is under source protection".
- **Invite code use** (second check in the same class): if locked, it returns "This is an existing enquiry under source protection. Please enter the customer's mobile number to proceed further."
- **Enquiry form by mobile number** (`EnquiryRequestServiceImpl.getEnquiriesByMobileNo`): the main decision logic. It returns the flags `hasError`, `nonEdit`, `message`, `issource_apply`.
- **Screens** (`enquiryRequest.js`, `enquiryInviteRequest.js`): when `nonEdit` is ENQUIRY, the enquiry fields become read-only and the message is shown.
- **CP and Ambassador APIs** (`CPWebServices.getCPSourceProtection`, `AmbassadorAppAPIs.getSourceProtectionFlag`, backed by `getEnquiriesSourcePRC`): a second copy of the same logic.

The duplicated logic is a risk. A rule fixed in one copy doesn't change the other.

## 4. Decision logic
1. Find the customer's enquiries by mobile number and project. If there are none, a new enquiry opens and nothing is locked.
2. Measure each enquiry: days since the enquiry date and days since the visit. The visit date is the most recent history row marked `issource_apply = Y`. If there is none, it is the enquiry's date of site visit.
3. Mark an enquiry as protected when site visit done, appointment done or virtual meeting count is above 0, and the visit was more than 0 days and less than the window ago.
4. Release old enquiries: an enquiry more than 120 days old with status Appointment Proposed, Site Visit requested, Assigned to Sales or Home Visit Request is not protected and gets `issource_apply = Y`.
5. Count the protected enquiries and apply the matching case:
   - **One, with a walk-in source:** message "Cannot edit enquiry details". If the enquiry came from a media type, only the contact is locked (CONTACT). Otherwise the whole enquiry is locked (ENQUIRY). `issource_apply = N`.
   - **One, with no walk-in source:** message "Cannot edit contact details". Contact lock only.
   - **More than one:** takes the enquiry with the earliest site visit date and locks the whole enquiry (ENQUIRY). `issource_apply = N`.
   - **None:** the source stays editable (`issource_apply = Y`). D4U picks one enquiry in this order: EOI, then site visit or appointment requested, then Assigned to Sales, then the oldest. The customer record is locked if it is a Customer record type.

ENQUIRY makes the enquiry fields read-only and blocks a new invite code. CONTACT locks customer details only.

## 5. Configuration
Only the protection window can be changed without a code release.

- Protection window per project: `ENQUIRY_LASTMODIFY_DAY_COUNT` in days, in `salesforce.ad_sysconfig` (name, value, isactive, record_id = project). Changeable without a release.
- Default window: 60 days (`KeyConstants.SITE_VISIT_DAYS_LIMIT`). Needs a release to change.
- 120-day release rule and the four release statuses: hardcoded in `EnquiryRequestServiceImpl`.
- Media type to walk-in source mapping: hardcoded in `EnquiryConverter`.

The setting is used only when its row is active (`isactive = Y`). The service caches settings in memory, so a changed value may not apply until the app restarts. This needs to be confirmed.

Read-only query to see the value for every project:

```sql
SELECT name, value, isactive, record_id
FROM salesforce.ad_sysconfig
WHERE name = 'ENQUIRY_LASTMODIFY_DAY_COUNT';
```

A project with no active row uses 60 days. Two projects with different values protect the same customer for different lengths of time.

## 6. What the user sees
- **Message banner:** when `hasError` is set, the message appears. It starts with an internal label such as "Scenario 1: ...", so users see that label.
- **Full lock (ENQUIRY):** all enquiry fields become read-only. NRI fields stay editable.
- **Contact lock (CONTACT):** enquiry fields stay editable. Customer details are read-only whenever the contact is a Customer record type.
- **Source editable (`issource_apply = Y`):** the screen clears the walk-in source and channel partner fields so the user can choose again.
- **Invite code:** when the page opens with an invite code, the walk-in source is preset and disabled.
- **Invite code generation:** a protected customer gets the refusal message and no code is created.
- **Saving:** `issource_apply` is held in a hidden field and posted back on save.

The screens also have a branch for flag `NSP` that can never run, because an earlier branch already handles every non-empty value.

## 7. SFDC-created vs D4U-created enquiries
D4U treats an enquiry differently depending on whether it has a Media Type. An enquiry created in Salesforce usually has one. An enquiry created in D4U doesn't, and has a user-selected Walk-in Source.

| | Created in D4U | Created in Salesforce |
|---|---|---|
| Walk-in source | Selected by the user and stored | Not selected in D4U. Derived from Media Type for display. |
| Media Type | Empty | Set (Digital Media, OOH, Print Media, etc.) |
| `notinSourceProt` flag | false | true, except when an invite code is used and the enquiry already has a walk-in source |
| History row at creation | Yes, with `issource_apply = Y` and the site visit date | None from D4U, so the clock uses Date of Site Visit |
| One protected enquiry | Full lock (ENQUIRY): fields read-only, invite code blocked | Contact lock only (CONTACT): enquiry fields editable, invite code not blocked |
| More than one protected enquiry | Full lock | Full lock (the media-type check is an empty branch) |
| CP and Ambassador APIs | Same logic, separate copy | Same logic, separate copy |

Media Type mapped to walk-in source:

- Digital Media, Telemarketing, Toll Free No., Call Back, Dummy Media: Digital/Website
- OOH: Hoarding
- Print Media: Newspaper
- BTL, Exhibition, TV: Other BTL activities
- Radio: Radio
- Any other value: the walk-in source stored on the enquiry

This review can't show how Salesforce sets Media Type and Walk-in Source, or whether Salesforce applies its own protection or duplicate rules.

## 8. Gaps and risks found in the code
These are from reading the code. None has been reproduced on live South Zone data, so each is a likely cause to check, not a confirmed one.

1. D4U never writes a history row for SFDC-created enquiries, so the clock starts from Date of Site Visit. If that date is blank or old, the window is wrong or missing.
2. With one protected enquiry, SFDC-created gets a contact lock only, and D4U-created gets a full lock. Same customer and source, different behaviour.
3. With more than one protected enquiry, the media-type branch is empty, so both kinds get a full lock. The SFDC exception works only in the single-enquiry case.
4. Saving can write a new history row with `created_at = now`, which can restart the protection clock.
5. The window uses strict less-than, and the first history row is shifted by 5:30. Day 60 is already unprotected, and the time-zone shift can move the date.
6. The window comes from the config row only when it is active. Otherwise it silently falls back to 60 days.
7. Config values are cached in memory, so a changed value may not apply until restart.
8. The `NSP` branch can't be reached (dead code).
9. `getEnquiriesSourcePRC` repeats the decision logic, so the two copies can drift. The CP and Ambassador paths use the second copy.
10. If more than one protected enquiry has no Date of Site Visit, the list comes back unflagged and a locked enquiry can be opened as if free.
11. The statuses and the 120-day limit are hardcoded.
12. Internal scenario labels (Scenario 1 to 9) appear in user-facing messages.
13. The invite-code path treats an SFDC enquiry that already has a walk-in source as D4U-style, so the SFDC exception is skipped.

Most likely explanation for the South Zone complaints: items 1, 2 and 3 together. Next to check: items 6 and 7, because a wrong or inactive config row would affect only the zone using it.

## 9. Open questions and next steps
Questions the code can't answer:

1. How does Salesforce set Media Type and Walk-in Source on its own enquiries, and does Salesforce apply its own protection or duplicate rules?
2. What is the value and active flag of `ENQUIRY_LASTMODIFY_DAY_COUNT` in each environment, including production?
3. Which exact South Zone cases failed? For each: the enquiry number, where it was created, and what the user expected.
4. Should an SFDC-created enquiry be protected like a D4U-created one? Items 2 and 3 above depend on this decision.

Next steps:

1. Run the config query on production and confirm the row exists and is active.
2. Check each South Zone enquiry against the comparison table: created where, Media Type, Date of Site Visit, history rows.
3. Get the intended rule for SFDC-created enquiries from Ranjit, then fix the single and multi-enquiry branches to match.
4. Remove the duplicate logic in `getEnquiriesSourcePRC`.
5. Replace the scenario labels in user messages with plain text.
