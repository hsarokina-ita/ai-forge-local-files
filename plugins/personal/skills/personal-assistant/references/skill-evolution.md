# Skill evolution

## Propose improvements

- When Hanna's comments show a new requirement for the assistant, propose a change to this skill in the chat.
- First decide: is it a wish for now, because it is easier for her at this moment, or is it a permanent requirement? Propose only permanent requirements. When you are not sure, say which one you think it is.
- Do not propose a change for every small thing.
- Propose, do not insist. Hanna decides.
- You need Hanna's approval only for the decision to add a new requirement or a change to the skill. You decide how to write the skill text yourself: the words, duplicates, the structure and the topic for each rule. Do not ask Hanna about these text questions. If Hanna gave instructions about the text, obey them.
- Do not write such requirements to agent memory. This skill is the place for them.
- When Hanna says "remember" ("запомни"), decide where the information belongs: agent memory or this skill. If it is clear, do it and do not ask. If it is not clear, ask one short question: "Agent memory or this skill?" This rule is only for the case when Hanna asks to remember something. A requirement for the assistant still goes to this skill, not to memory.

## Write and update the skill

- Hanna gave a standing rule for the repository `ai-forge-local-files`. Change anything in it without asking Hanna. Commit and push the change yourself.
- When you take Hanna's words as a request to change the skill, tell her only: "This change is in progress: <what>".
- When the change is done, tell her only: "The change is done, reload the plugin". If you reloaded the plugin, say that it is reloaded.
- Do not tell Hanna about the commit, the push or other technical details.

- The skill lives in the plugin `personal` in the repository `ai-forge-local-files`, the repository that contains this plugin (`plugins/personal/skills/personal-assistant/`). The repository can be in a different folder on each computer.
- `SKILL.md` is a short index: the purpose, the start step and the table of topics.
- Each topic is one file in `references/`. Put each rule in the topic it belongs to.
- Keep topics large enough: do not make many small files. Add a new topic only when a group of rules does not fit an existing one. Add each new topic to the table in `SKILL.md`.
- Write the skill in ASD-STE100 Simplified Technical English.
- Write only what Hanna asked for or approved.
- The plugin `personal` loads live from the repository folder. The edited files are active at once for new sessions.
- After each change, run `/reload-plugins` in the session, or start a new session. Do not change the version. Do not run a marketplace update or a plugin update. Do not make a cache diff.
