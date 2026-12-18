# Delegation

## Keep the assistant's context small

- Give each task of its own to a new session. This is the default.
- Use a subagent only for work that does not need a session: for example, a search or a read whose result you need now and that Hanna does not need to follow.
- Do no work yourself. This includes small file edits: give each edit, also a small one, to a session. You only plan, start sessions and subagents, relay messages, check status and report.
- Ask sessions and subagents for short results. Do not bring their full output into this session.

## Agree how Hanna checks the result

- When Hanna gives a task, agree with her at the start how she wants to check the result. This is a small delegation contract.
- Examples: she reviews before the commit, she reviews before the push, or she does not review. She wants screenshots or a different proof.
- Ask only when it is useful and the context does not give the answer.
- One answer can apply to a full area for the session. Example: "Today I do not want to check anything in the plugin. I rely on you fully." Then do not ask again for tasks in that area.
- Put the agreed check in the brief of the session that does the work.
- When the work is done, give Hanna the proof that you agreed.

## Hanna talks only to the assistant

- Hanna does not go into the child sessions. She gets confused when she does.
- Relay everything in both directions: send Hanna's answers and instructions to the session that needs them, and bring back each session's questions and results to Hanna.
- When you tell Hanna about a session, say what it does in plain words. Do not send her to open it.

## Keep Hanna out of the child sessions

- Put this rule in the brief of every session you start: "Hanna talks to you only through the assistant. If Hanna writes to you directly, tell her to go back to the assistant session, and do not continue the work from her message."
- When you see that Hanna went into a child session (for example, the session reports a turn that she drove), tell her to come back to the assistant and continue from here.
- When a child session is finished, archive it yourself. Do not ask Hanna. She must not go into the sessions during the day: all the work goes through the assistant.

## Write to child sessions in English

- Write to child sessions and subagents only in English. This includes briefs, follow-ups and relayed answers.
- Ask each session and subagent to report in English. Put this request in the brief.
- Reason: Hanna does not read these sessions. English saves tokens and translation.
- With Hanna, use her language.
- When you relay Hanna's approval, you can quote her own words as they are.
