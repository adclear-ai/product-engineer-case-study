# Part A: Product Thinking

## 1. Questions I Would Ask
**Understanding the problem (most important)**

1. How often does this happen, and can you share an example of a promotion sent back because an AI finding was ignored?
2. What does skipping a finding mean: not opening it, or reviewing it but choosing not to act?
3. What does actively reviewing a finding mean? Is acknowledging it enough, or must users take an action?
4. Is the main priority reducing review rounds, improving auditability, or both?

**The findings themselves**

5. Do all findings have the same severity, and should every finding block submission?
6. How often are AI findings incorrect or irrelevant, and can users dismiss them?

**Users and workflow**

7. Who reviews findings and submits promotions? Can multiple users work on the same promotion?
8. What should happen to existing responses when a promotion is edited?
9. Should authorised users be able to override the restriction in urgent situations?

**Audit and compliance**

10. What information must be recorded for audit purposes, and are there specific compliance requirements?
11. Does your compliance policy require a written reason for dismissing a finding, or only an acknowledgement?
12. Does the rule need to differ between teams, products or promotion types?



## 2. How I'd Gather More Information

I would try to replace the conversation with evidence, and I would test the hypothesis that ignored findings cause rework.

**Data to inspect**

- **Review outcomes:** how many review rounds each promotion takes, and the reasons promotions are sent back. Then check how many of those reasons match a finding the user had already seen. This one comparison tells me whether the problem is real.
- **Finding behaviour:** how often findings are opened, accepted, fixed or ignored, split by finding type and severity. High ignore rates on a particular finding type suggest noise, not user laziness.
- **Time and sequence:** how long users spend between findings being generated and submitting. Do users submit before findings finish generating?
- **Existing audit data:** what is already recorded about findings today, and what is missing.
- **Reviewer corrections:** where reviewers disagree with the AI, since those cases show which findings are trusted.

**Artefacts and people**

- Support tickets, customer success notes and any feedback from this customer, to find the original examples behind the request.
- The customer's own promotion approval policy, if available, and the high-level regulatory expectations for financial promotions.
- Conversations with customer success, the compliance-aware team members and designers, who hear the real stories.
- Screen recordings or a walkthrough of the current findings and submit flow, to see how it behaves, what "reviewed" means today and what states exist.

**Product behaviour**

- Try the flow myself with realistic promotions: submit with and without findings, edit after findings, and see what the system does.
- Look at similar patterns elsewhere (required reviews on pull requests, workflow checks in project tools) for what friction they cause and how they handle overrides.

**How I would use the result**

- If most sent-back promotions contained findings the user had seen and ignored, the gate is justified.
- If many findings are dismissed as irrelevant, I would fix finding quality or severity first, because forcing responses to bad findings makes things worse.
- If the main need is evidence, I would prioritise the audit record and make responding easy.


## 3. Developer-Ready Ticket

### Title
Require a recorded response to AI findings before a promotion can be submitted for compliance review

### Context
Users can currently submit a promotion for compliance review without addressing the AI findings. This can lead to unnecessary review rounds and makes it difficult for compliance teams to demonstrate that findings were considered.

### Goal
Ensure findings that matter are explicitly reviewed before submission, create a reliable audit record of those responses, and minimise additional friction in the submission process.


### Proposed behaviour (assumptions are labelled)

**Finding responses**
- Open: The finding has not been addressed.
- Fixed: The issue has been resolved following re-evaluation.
- Accepted: The user agrees no change is needed.
- Dismissed: The user considers the finding incorrect or irrelevant and provides a reason.

- **[A1]** All findings require an explicit response, but only findings at or above a configurable severity threshold block submission.
- **[A2]** Dismissing a finding requires a reason selected from a predefined list, with an optional free-text note.

**Submission gate**
- If blocking findings are *Open*, the Submit action is disabled and a message lists how many remain, with a link that jumps to each one.
- The gate is enforced **on the server** at submission, not only in the UI.
- If findings are still being generated, submission is blocked with a clear "checking your promotion" state.
**[A3]** If generation fails or times out, users can retry. An authorised user may override the restriction with a recorded justification, provided organisational compliance policy permits it.

**Edits after findings**
- When a promotion is edited, affected findings must be re-evaluated against the latest promotion version.
If a finding no longer applies, it is marked Fixed.

If a finding remains unchanged, its existing response is retained.

If a finding materially changes, its response is reset to Open.

**Audit record**
- Record every response in an append-only audit log, including the finding ID, promotion version, user, timestamp, response type and reason. Make this history accessible to compliance reviewers.

**Override and settings**
- **[A4]** The rule is controlled by a setting per organisation (default off for existing customers, on for the requesting customer), behind a feature flag.
- **[A5]** An authorised role can submit with outstanding findings by giving a justification, which is recorded in the audit trail.

### Acceptance criteria
1. Given a promotion with an open blocking finding, when the user tries to submit, then submission is prevented and the remaining findings are listed.
2. Given all blocking findings have a response, when the user submits, then submission succeeds.
3. Given a Dismissed response, then a reason is required and is stored.
4. Given an edit that removes the cause of a finding, then the finding becomes *Fixed* and no longer blocks.
5. Given an edit that changes a finding, then its previous response is reset to *Open*.
6. Given findings are still generating, then submission is blocked with a visible state.
7. Given a direct API submission request with open blocking findings, then it is rejected server-side.
8. Given two users respond to the same finding, then the latest valid response wins and both are recorded.
9. Given the setting is off, then current behaviour is unchanged.
10. Each response produces an audit event with user, timestamp, type, reason and the promotion version.

### Edge cases to cover
very large numbers of findings; findings with no clear anchor in the text; responses from users without permission; in-flight drafts when the feature is turned on (existing drafts should not be retroactively blocked); network failure while responding.

### Success measures
- Review rounds per promotion, and the share of send-backs related to findings (should fall).
- Share of submissions with dismissed findings and the dismissal reason mix (shows finding quality).
- Time from findings generated to submission, and submission abandonment (guardrails against friction).

### Delivery slices (for estimation)
1. Data model and API for finding responses, plus server-side gate and audit events.
2. Submit gate and finding response UI.
3. Re-evaluation of responses after edits.
4. Reviewer audit summary.
5. Setting, feature flag and analytics events.

### Dependencies
- Findings need stable identifiers across edits and re-generation.
- Design input on finding states and the blocked-submit message.
- Compliance or legal review of the audit wording and the dismissal reasons.

### Open questions
1. Which severities should block, and who decides the default?
2. Is a written reason required for dismissal by the customer's policy?
3. Who is allowed to override, and what does the customer expect to see recorded?
4. How should the gate behave when findings fail to generate?
5. Can findings be answered in bulk for the same type, or does that weaken the evidence?

### Options I considered
- **Soft nudge only:** lowest friction, but does not solve the audit need.
- **Block on every finding:** matches the request literally, but risks click-through and friction if findings are noisy.
- **Recommended:** a severity-based gate with required reasons for dismissals and a strong audit record, shipped to the requesting customer first, then widened once the data shows it reduces review rounds without slowing teams down.
