---
name: life-windows
description: 用《人生窗口期》本地资料，按年龄和当前处境查值得先验证的机会、补救与三种不同选择。适用于转行、失业、家庭照护、买房、退休等人生时机的复盘和下一步比较。 Look up decisions, stories and small actions in English or Chinese using the offline guide Is Now the Right Time?
---

# 人生窗口期

用本目录里的 Node.js 脚本离线查表。脚本不读用户日记、不联网。对话、命令行参数和终端记录本身可能留痕，只用问题所需的非识别信息。

- 先用 `node scripts/lookup.cjs --list` 查看可用的处境。把已知事实映射到最多三项，不推测性别、健康或婚育计划。
- 做组合查询时，需要一个年龄。例子为 `node scripts/lookup.cjs --age 31 --tag 转行 --tag 育儿 --gender 女`。只有用户明确给出的已核实期限才加 `--due W022=2027-02-16`。有需要时加 `--json`。
- 不愿提供年龄也能读。用 `node scripts/lookup.cjs --find 父母` 找编号，再用 `node scripts/lookup.cjs --id W085` 读一篇及其同题示范，不要虚构年龄。
- 用查询结果解释为何值得现在看、等下去可能付出什么、最小可逆行动和补救选项。标明原题编号，让人能自己核查。根据用户所述资源、约束和真实截止期提出一个区分选项的问题。
- 所有年龄区间、不可逆度和优先顺序是编辑索引。性别只影响相近故事排序。示范故事必须标注为虚构。具体政策、医疗或财务判断需要另核一手来源。不要把年龄或示范故事当成个人结论。
- 每条结果的 `evidence` 区分研究、指引和具体批次的公告。带出依据、适用边界与公开案例各自的来源。没有配对材料时如实说明。不得把研究对象的年龄替换成个人期限。W004、W100 查当期规则，W061、W062 按实际需要评估。儿童问题不要求孩子的身份信息。
- 如果用户想分享，可以起草一份去标识化的“处境、选择、代价或变化、问题”，先让用户核对。请勿代发私人笔记或公开个人资料。

## Is Now the Right Time?

For English results, put `--en` first. Use `node scripts/lookup.cjs --en --list` to see situations. For example, run `node scripts/lookup.cjs --en --age 31 --tag switch --tag parenting`. You can also use `--en --find parents` or `--en --id W085` without giving an age. Add `--json` for structured results.

Use only facts the reader chose to supply. Do not infer gender, medical conditions or plans to have children. Only use a deadline they verified. Explain the trade-off and a small, reversible next step. Include a topic ID and distinguish the guide’s age index from actual requirements. Explicitly mark the stories as fiction. The script is offline. Keep identifying details out of chat and terminal history. Never publish private material.

Keep the source, limits and published account in `evidence` together. Distinguish studies, guidance, dated notices and fictional examples. Say when a pair is missing. Never infer a deadline from study ages. Use current notices for W004 and W100, and actual concerns for W061 and W062.
