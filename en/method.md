# How the guide works

[English home](../README.en.md) · [Start a search](https://pkuhanchao-lgtm.github.io/LifeWindows/en/) · [中文方法说明](../docs/method.md) · [Sources](sources.md) · [Participation and privacy](participate.md)

## What the numbers mean

The 108 topic IDs, suggested ages, difficulty labels and weights come from the original Chinese iPhone app [重养日记](https://apps.apple.com/cn/app/id6767187881). The English and Chinese editions use the same ranking rules. The new questions, alternatives, exercises and 45 fictional accounts were written for this guide. The website has no access to old app journals or posts.

Age is a way to browse. These ranges are editorial judgments. They say nothing about an individual’s chances of success or eligibility. People can start again, skip a goal or decide it was never theirs. For a real deadline, check the current notice, date, time zone and who can grant an extension. Ask a qualified professional about personal medical, legal or financial decisions.

Age 28 is an editable example. The 0–17 entries are for caregivers and adults looking back. Everyone can open all topics. Gender only changes the order of comparable stories. It never determines the topics shown, family roles, career options or assumptions about a person’s body.

## Shortlist

1. The guide starts with four age groups. Below the lower bound is **Ahead**, above the upper bound is **Past range**. Inside the range, the final three years up to and including the upper bound are **Near the end**. All other ages within the range are **In range**.
2. It scores topics using the table below. A tie goes to the lower topic ID. These points help order a reading list. They are not percentages.
3. Your own deadline comes first. The reader then tries to cover each chosen situation with at least one topic. If you chose none, it tries to spread the first three picks across different areas. Remaining spaces follow the score. You can search the full index at any time.

| Signal | Effect on the order |
| --- | --- |
| Near the end, In range, Ahead, Past range | 16, 14, 2, 4 points respectively |
| Difficulty of reversing a decision | Original weight divided by 15 and rounded down, up to 6 points |
| No situation selected | Age-based starting list adds 45, 37, 29 or 21 points |
| Situation selected | 60 for a match, plus 12 for each further match |
| Starting picks for that situation | Best single match adds 40, 33, 26 or 19 |
| Goal | Add 25 |
| Done or let go | Subtract 400 and omit from the shortlist unless a deadline is attached |
| Date you entered | Add 1,000 and place first, even if the date has passed |

**Try it.** At age 31, select Changing careers and Raising children, with no saved decisions or deadline. The first three topics are [W022](https://pkuhanchao-lgtm.github.io/LifeWindows/en/#W022), [W084](https://pkuhanchao-lgtm.github.io/LifeWindows/en/#W084) and [W028](https://pkuhanchao-lgtm.github.io/LifeWindows/en/#W028). Change the gender setting. Those IDs stay the same.

## Tools

Open [the ZIP](https://pkuhanchao-lgtm.github.io/LifeWindows/downloads/LifeWindows-offline.zip), extract both HTML files and launch `LifeWindows-en.html`. The website and local files can keep separate records. Use an encrypted backup for transfers. For the [Anki deck](https://github.com/pkuhanchao-lgtm/LifeWindows/raw/refs/heads/main/downloads/LifeWindows-en.tsv), import as UTF-8 with tab separators and map the columns to Front, Back and Tags.

From the repository root, use Node.js 20 or later for offline queries. These commands use fictional inputs. Terminal history may retain arguments.

```sh
node skills/life-windows/scripts/lookup.cjs --en --list
node skills/life-windows/scripts/lookup.cjs --en --age 31 --tag switch --tag parenting
node skills/life-windows/scripts/lookup.cjs --en --find parents
node skills/life-windows/scripts/lookup.cjs --en --id W085 --json
```

With Python 3.10 or later, build the two websites, standalone readers, Markdown, EPUBs, study decks and lookup data from the same sources. Run the tests from the repository root.

```sh
python3 tools/build.py
npm ci
npm test
python3 -m http.server 8317 --bind 127.0.0.1
```

Visit `http://127.0.0.1:8317/en/`. The English text is in [content/en](../content/en). Update both languages together. Preserve existing topic IDs and the shared record format. Tests use local fixtures and never submit a real story. The English PDF builds separately with `python3 tools/print_en.py` and ReportLab 4.4.10. [Chinese PDF, font and QR instructions](../docs/usage.md)

The project is public for reading and participation. It has no blanket open-source or commercial republication license. Contributors and third parties retain their rights.
