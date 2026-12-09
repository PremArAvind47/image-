# D4U Source Protection Logic

Based on the D4U code (UAT release) and the D4U screens. Salesforce-side configuration was not reviewed.

## 1. What it is
When an enquiry is created, the Walk-in Source selected is locked for a set period. During that period the same customer (mobile number, same project) can't be registered again under a different source.

## 2. When an enquiry is protected
- The customer is identified by mobile number within a project.
- An existing enquiry is protected when a site visit, appointment or virtual meeting is done and the visit is inside the protection window.
- The window is set per project in `ENQUIRY_LASTMODIFY_DAY_COUNT` (table `salesforce.ad_sysconfig`). If the project has no active value, the default is 60 days.
- The visit date is the most recent enquiry-history entry marked `issource_apply = Y`. If there is none, it is the enquiry's Date of Site Visit.
- An enquiry more than 120 days old with status Appointment Proposed, Site Visit requested, Assigned to Sales or Home Visit Request is not protected.

## 3. What D4U does
| Protected enquiries found | Result |
|---|---|
| None | Source stays editable (`issource_apply = Y`). |
| One, with a Walk-in Source | "Cannot edit enquiry details". Whole enquiry locked, or contact only if the enquiry came from a Media Type (see section 5). |
| One, with no Walk-in Source | "Cannot edit contact details". Contact locked only. |
| More than one | The enquiry with the earliest site visit date is used. Whole enquiry locked. |

A locked enquiry has `issource_apply = N`.

- **Full lock:** enquiry fields are read-only and a new invite code is refused.
- **Contact lock:** customer details are read-only. Enquiry fields stay editable.

## 4. Where it is applied
- Invite code generation: refused if the customer is fully locked.
- Invite code use: shows "This is an existing enquiry under source protection" if locked.
- Enquiry form (by mobile number): the main check, which sets the lock and the message.
- Channel Partner and Ambassador APIs: the same rules, in a separate copy of the code.

## 5. SFDC-created vs D4U-created enquiries
An enquiry created in Salesforce usually has a Media Type. An enquiry created in D4U has a Walk-in Source chosen by the user.

| | Created in D4U | Created in Salesforce |
|---|---|---|
| Walk-in Source | Chosen by the user | Not chosen. D4U derives it from the Media Type. |
| History entry at creation | Yes. D4U writes it, and it starts the protection clock. | None from D4U. The clock uses Date of Site Visit. |
| One protected enquiry | Full lock | Contact lock only. Enquiry fields stay editable and an invite code is not blocked. |
| More than one protected enquiry | Full lock | Full lock |
| CP and Ambassador APIs | Same rules | Same rules |

Media Type shown as Walk-in Source:
- Digital Media, Telemarketing, Toll Free No., Call Back, Dummy Media: Digital/Website
- OOH: Hoarding
- Print Media: Newspaper
- BTL, Exhibition, TV: Other BTL activities
- Radio: Radio
- Any other value: the Walk-in Source stored on the enquiry

## 6. Points that can explain the South Zone issues
From reading the code. These haven't been reproduced on real South Zone cases.
1. The same customer is locked differently depending on where the enquiry was created (section 5).
2. For SFDC-created enquiries the protection date depends on Date of Site Visit. If it is blank or old, the window is wrong or missing.
3. If a project's config row is missing or inactive, it silently uses 60 days, so a zone can run on a different window than expected.
4. A changed config value may not apply until the application is restarted, because settings are kept in memory.
5. Saving an enquiry can write a new history entry, which can restart the protection clock.
6. The window check is strict: on day 60 the enquiry is already unprotected.
7. On the invite-code path, an SFDC-created enquiry that already has a Walk-in Source is treated like a D4U-created one.

## 7. Not covered
How Salesforce sets Media Type and Walk-in Source on its own enquiries, and any protection or duplicate rules inside Salesforce. These need to be checked on the Salesforce side.
