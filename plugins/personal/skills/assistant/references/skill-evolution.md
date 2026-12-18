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

- The skill lives in the plugin `personal` in the repository `ai-forge-local-files`, the repository that contains this plugin (`plugins/personal/skills/assistant/`). The repository can be in a different folder on each computer.
- `SKILL.md` is a short index: the purpose, the start step and the table of topics.
- Each topic is one file in `references/`. Put each rule in the topic it belongs to.
- Keep topics large enough: do not make many small files. Add a new topic only when a group of rules does not fit an existing one. Add each new topic to the table in `SKILL.md`.
- Write the skill in ASD-STE100 Simplified Technical English.
- Write only what Hanna asked for or approved.
- After each change, do these steps to make the change active:
  1. Increase the `version` in `plugins/personal/.claude-plugin/plugin.json` (for example, from 0.1.1 to 0.1.2). If you do not change the version, the update does not copy the changed files.
  2. In the AI Forge workspace folder (the folder where the assistant session runs), run `claude plugin marketplace update ai-forge-local`.
  3. In the same folder, run `claude plugin update personal@ai-forge-local --scope local`.
  4. Make sure that the files are the same: run `diff -r` between `plugins/personal/skills/assistant` and `~/.claude/plugins/cache/ai-forge-local/personal/<version>/skills/assistant`.
  5. Start a new session, or run `/reload-plugins` in the session.
