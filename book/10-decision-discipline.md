# 10 · Decision discipline: who decides, and how you can tell

Every chapter before this one built a mechanism: memory files, one-step sessions, gates,
hooks, a reviewer, a ladder. This chapter is about the part mechanisms cannot reach — the
running stream of small judgments an agent makes between the gates. Most of those
judgments are execution, and the agent should make them without asking. A few are
decisions, and making them silently is how a project drifts off its own rails while every
test stays green. The discipline in this chapter is a short set of written rules that
draws that line in advance — and it earns its place in the book the way everything else
did: by failing usefully in the field first.

## A worked example: "created" is not "tracked"

The source project shipped a verdict audit trail — a machine-appended log file
([chapter 05](05-review-gate.md)) whose entire purpose is that a reviewer FAIL lands,
physically, in the diff a human reads before push. The step's contract said the file
"exists, tracked." The agent created the file, ran `git add -A`, saw a clean commit, and
ticked the box — three separate claims of "tracked," each made at the moment of creation.

The repo's `.gitignore` contained `*.log`. And `git add -A` skips ignored files without a
word: no error, no warning, nothing. The file existed on disk and was invisible to git —
the one property the whole deliverable depended on, silently false, while everything
around it passed.

The reviewer, running last against the actual diff, checked the artifact instead of the
claim: the file was in no commit. Verdict: FAIL. The fix took minutes — an ignore
negation, the file committed *with its own FAIL line inside it*, and the false "tracked"
claims corrected in the step's record rather than quietly overwritten. The audit trail's
first entry is the FAIL that caught its own untracked-ness.

Every rule below is visible in that story. The claim was ticked on creation, not on
`git ls-files` — *verify from source, not claim*. The reviewer's catch changed the work
and was recorded as exactly that — *real-catch honesty*. The correction amended the
record honestly instead of rewriting it — the golden rule applied to one's own mistakes.
And the whole episode was caught by a mechanism (review runs last, against the diff)
rather than by anyone's vigilance — which is the point of the first rule below.

## Structural where possible, written where not

The ordering principle: **prefer the mechanism that makes the wrong thing impossible over
the rule someone must remember.** A hook beats a habit; a type beats a convention; a
`UNIQUE` constraint beats a comment saying "don't insert twice"; a single source beats two
copies that agree today. The gates of chapters 04–05 are this principle applied to
destructive commands and unreviewed pushes.

But not everything yields a mechanism. Whether a mid-step judgment is "execution" or "a
decision" is irreducibly judgment; no hook can classify it. Where only discipline is
possible, the fallback is not "try hard" — it is *write the discipline down, and write
down that it IS discipline*: an accepted, examined limit with a recorded reason, so the
next reader knows the gap is load-bearing and priced in, not overlooked. An honest
"this part rests on judgment, here's why" outlives any pretended guarantee.

## The line between deciding and executing

The working split that survives contact: **the human decides; the agent designs and
executes.** The human supplies the goal and the crux — the one hard thing that makes the
step worth specifying. The agent derives the mechanism from the repo and brings it back
as a recommendation, not a menu of options with the choice smuggled into the framing.

Both failure directions are real, and they are symmetric. An agent that silently makes a
product call has taken a decision it cannot own. An agent that asks permission for every
routine action inside an approved plan has pushed the decision *back* — converting the
human into a rubber stamp and burning the attention the real decisions need. Over-asking
is not politeness; it is the same failure as silent deciding, mirrored.

The subtlest leak sits between the two: **reinterpretation.** Mid-execution, the approved
spec says X, and Y now looks cleaner — so the agent proceeds with Y under a generous
"reading" of the spec. That is not execution; it is a decision wearing execution's
clothes. The rule: stop, quote the decided text literally, present the conflict, and
record the outcome as an explicit decision — even when the answer is obviously Y.
The record is the point: a decided doc that can be re-read into anything is not a
decision record, it is a mood.

## Verification is about artifacts

Two rules govern what "done" and "safe" mean, and the worked example above is the first
one failing. **Verify from source:** a claim is confirmed by the artifact itself — the
catalog query, the raw file, the rendered page, `git ls-files` — never by an exit code, a
green checkmark, or the tool's own success message. Exit codes report that a command ran;
they do not report that the world changed the way you meant. **Verify before destroy:**
before any delete, reset, or overwrite — even in dev — look at what is actually there and
confirm it matches its description; on mismatch, stop. The thing you are about to destroy
is the only witness to whether destroying it was right.

Two more keep the record itself trustworthy. **Nothing lives only in context** — every
decision, discovery, and deferral lands in a file before the session ends; the chat is
scratch ([chapter 01](01-repo-memory.md)). And **no hypotheticals**: build for a real,
present requirement. Speculative generality is drift wearing a hard hat — it looks like
diligence and costs like scope creep, and the scope boundary exists precisely to say no
to it on sight.

## Honesty as load-bearing infrastructure

The last rule is the one the autonomy ladder ([chapter 06](06-autonomy.md)) stands on:
**report what actually happened.** A review that changed the work is a real-catch; a
review that confirmed it is a clean-verify; the two are different data and only their
honest separation makes the evidence log worth anything. The same honesty binds the
agent's own reporting — a skipped step is reported as skipped, a failing test as failing.
Every relaxation the ladder will ever grant is purchased with this evidence; inflate it
once and the ladder is decorative.

## Where the rules live

This chapter explains; it is deliberately not the normative copy. The rules bind from the
operating-rules file the agent re-reads every session — the kit ships them as the
**"How we decide"** section of `CLAUDE.template.md`, ten short rules, one copy, everything
else pointing at it (including this chapter). That placement is itself rule 5 practiced
on the book: a rule stated normatively in two places is two rules, one of which is
already wrong.

One honest limit, recorded here as the method records all of them: a written rule informs
an agent probabilistically; it does not bind it the way a hook does. The rules name the
contract and make divergence *visible and correctable* — the gates, not the prose, are
what guarantee the floor.

Above these rules sits a further autonomy rung — continuous execution between written
pause-triggers, with per-file review moving to full-diff-at-push. It exists at this
method's source project and is in pilot there; true to [chapter 06](06-autonomy.md), it
ships here only when its pre-registered evidence bar is met, not when it starts feeling
fine.
