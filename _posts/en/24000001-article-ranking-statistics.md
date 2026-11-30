---
title: Composite Article Ranking and GoatCounter Analytics for a Personal Website
date: 2026-11-29 00:00:00 +0800
categories: [Personal Tools, Development Practice]
tags: [Personal Website, Jekyll, Chirpy, GoatCounter, GitHub Actions, Article Ranking]
lang: en
translation_key: "24000001"
description: An explainable homepage score combining recent popularity, engaged reading, cumulative visits, and a new-article boost, with GoatCounter collection, Jekyll ranking, scheduled updates, and their limitations.
toc: true
math: true
---

Composite Article Ranking (文章综合排序) combines signals such as visits, reading behavior, and publication time into a score that determines display order. It suits a personal blog homepage: new articles retain opportunities to appear, while older articles that continue to attract readers can move back up.

My website uses Jekyll and the Chirpy theme. Its homepage originally sorted articles mainly by publication date. I want it to support both content discovery and my own reference use. I reread my articles, so author visits participate in the statistics rather than being excluded separately.

This article records the scoring design, GoatCounter integration, and site implementation. “Recommendation” here means a homepage order shared by all readers, not Personalized Recommendation (个性化推荐) that generates different lists for different identities. The formula is a heuristic designed for this site; its parameters have not been validated against real traffic outcomes.

## 1. Ranking Goals and Counting Rules

Sorting only by date makes it difficult for older articles to return to the homepage when interest revives. Sorting only by cumulative visits can leave early articles permanently near the top. My goal is an explainable composite ranking between these extremes.

For example, an older tutorial attracting renewed visits should have a chance to outrank a recent article that receives little attention. A newly published article with no history also needs a small initial boost. Recent popularity and a new-article boost address these needs separately.

### Visits, Clicks, and Reading Are Different Events

A homepage card click does not guarantee that the article loads. Opening the article does not guarantee that its body is read. The implementation therefore distinguishes the following data.

| Data | Collection method | Current use |
| --- | --- | --- |
| Article page visits | GoatCounter native page statistics | Recent popularity and cumulative visits |
| Custom visit events | Sent when a production article page is visible, focused, and online | Denominator of the engaged-reading rate |
| Engaged-reading events | Sent after body reading time and progress thresholds are both met | Numerator of the engaged-reading rate |
| Entry clicks | Sent when an internal article link is clicked | Observe entry points such as the homepage, search, and categories; no direct score contribution |
| Entry impressions | At least half of an article link enters the viewport, followed by a 750 ms wait; the page must be active at callback time | Prepare data for later analysis of display positions; no direct score contribution |

A sequence of clicking a homepage card and opening the article contributes to popularity through the article page visit alone. The entry click and page visit are not added together as two reads.

### Retaining GoatCounter's Native Deduplication

GoatCounter is an open-source, lightweight, privacy-oriented web analytics tool. Integrating its service supports statistics on website clicks, views, and related activity.

GoatCounter distinguishes individual page loads from deduplicated visits. According to its current official explanation, refreshing the same path within a default session, or leaving and returning to it, does not increment visits every time. Its visitor-identification mapping uses a mechanism of approximately eight hours; site settings also affect the actual counting rules.[^gc-sessions]

This site retains those server-side rules. It does not require enabling individual pageview records or exporting raw Comma-Separated Values (逗号分隔值, CSV) files. The author and other readers are treated alike.

## 2. The Composite Score

The ranking score for article $i$ is:

$$
S_i=100\left[
0.50\frac{R_i}{R_i+20}
+0.25Q_i
+0.15\frac{U_i}{U_i+200}
+0.10F_i
\right]
$$

The terms have the following roles.

| Symbol | Meaning | Maximum contribution |
| --- | --- | --- |
| $R_i$ | Recent visit popularity with time decay | 50 points |
| $Q_i$ | Smoothed approximate engaged-reading rate | 25 points |
| $U_i$ | Cumulative article page visits within the configured period | 15 points |
| $F_i$ | New-article boost based on article age | 10 points |

Normalization (归一化) avoids adding hundreds of visits directly to a ratio between 0 and 1. With nonnegative default weights summing to 1, the total lies between 0 and 100. It is a ranking indicator, not a content quality grade out of 100. The weights of 50%, 25%, 15%, and 10%, and scales such as 20, 200, and 14 days, are initial parameters, not validated optima.

### 1. Recent Popularity: More Recent Visits Matter More

Exponential Decay (指数衰减) measures popularity over the most recent 90 days:

$$
R_i=\sum_{d=0}^{89}v_{i,d}\,2^{-d/14}
$$

Here, $v_{i,d}$ is the article's native visit count $d$ days before the statistics date. Dates follow the site time zone, with today indexed as 0. The Half-life (半衰期) is 14 days: the same visit retains half its weight after 14 days.

For example, 10 visits today contribute 10; 10 visits 14 days ago contribute 5; and 10 visits 28 days ago contribute 2.5. Visits decay, not the article's age as a whole, so an older article can rise after receiving new visits. Evan Miller discusses using exponential decay for popularity rankings; this site implements daily aggregation rather than reproducing his complete model.[^hotness]

A Saturation Function (饱和函数) then bounds the popularity term:

$$
H_i=\frac{R_i}{R_i+20}
$$

When $R_i=20$, $H_i=0.5$, earning half the popularity contribution, or 25 points. When $R_i=80$, $H_i=0.8$, earning 40 points. Additional visits still help, but with diminishing returns.

### 2. Engaged-Reading Rate: Smoothing Small Samples While Retaining an Approximation

I define “engaged reading” as meeting both conditions:

- At least 30 seconds of accumulated active reading time in the article body.
- Maximum reading progress of at least 50% of the body.

This is not total elapsed time since opening the tab. The script requires the page to be visible, the window focused, the network online, the article body at least partially visible, and pointer, keyboard, or scroll activity within the previous 60 seconds. Progress is estimated from the body's position relative to the viewport, excluding the sidebar and footer.

Leaving an article in a background tab for five minutes, for example, does not automatically qualify as engaged reading. Conversely, someone reading quietly for a long time without interacting may be underestimated. This is a measurable behavioral proxy, not proof of understanding or article quality.

Let $V_{i,30}$ be custom visit events over the last 30 days and $E_{i,30}$ engaged-reading events over that period:

$$
Q_i=\frac{\min(E_{i,30},V_{i,30})+m q_0}{V_{i,30}+m},
\qquad m=20,\quad q_0=0.4
$$

This ratio estimate borrows the idea of Bayesian Smoothing (贝叶斯平滑). The default reading rate is $q_0$, while $m$ controls how strongly small samples are drawn toward it. Bayesian rating methods illustrate the use of prior information with limited feedback; this formula is not a reproduction of Evan Miller's rating algorithm.[^bayesian]

For example, one visit that meets the reading conditions gives a raw rate of 100%, but the smoothed estimate is:

$$
Q_i=\frac{1+20\times0.4}{1+20}=\frac{9}{21}\approx0.429
$$

With no custom events, $Q_i=0.4$. This default is fixed in configuration; it does not automatically become the site-wide average.

Two implementation details matter:

1. **The denominator uses custom visit events, not all historical page visits.** A hundred page visits before the reading script was introduced can still contribute to popularity and cumulative visits, but are not interpreted as 100 unfinished reads.
2. **Numerator and denominator come from aggregates, not paired sessions.** A reading event can occur after midnight or fail to arrive. The entire 30-day window is aggregated first, then the numerator is capped at the denominator.

For example, opening at 23:59 and reaching the threshold at 00:01 can place the visit and reading event on different dates. Window-level aggregation reduces errors from daily clipping, but cannot eliminate window boundaries, deduplication effects, or lost events. $Q_i$ is therefore consistently described as an approximate engaged-reading rate.

### 3. Cumulative Visits: Preserving History While Limiting Its Advantage

The cumulative-visit term is:

$$
L_i=\frac{U_i}{U_i+200}
$$

$U_i$ is the cumulative article page visit count included since the configured statistics start date. It is not a count of historical unique readers: the same person's visits at different times may be counted more than once.

For example, $U_i=200$ earns half this contribution, or 7.5 points. Even as visits keep accumulating, the term contributes at most 15 points. Historical interest is retained without letting lifetime totals determine the homepage entirely.

### 4. New-Article Boost: An Opportunity Without Historical Data

The new-article boost is:

$$
F_i=2^{-a_i/14}
$$

Here, $a_i$ is the age in days from first publication to build time, including fractional days. A just-published article receives 10 points, falling to 5 after 14 days and 2.5 after 28 days.

The calculation uses the article's `date`, not its last modification time. Correcting a typo does not renew the publication boost.

When composite ranking is enabled, a just-published article with no statistics receives 10 points from the default reading rate and 10 from the new-article boost, totaling 20. This initial value expresses a display policy, not an assessment that the article deserves a quality score of 20.

## 3. A Worked Example with Two Hypothetical Articles

The inputs below explain the formula; they are not actual traffic results from this site. Assume the statistics start date is early enough to cover tutorial A's cumulative visits. $R_i$ already incorporates time decay and is not simply the sum of recent visits.

| Input | Older tutorial A | New article B |
| --- | ---: | ---: |
| Article age, days | 120 | 3 |
| Recent popularity $R_i$ | 20 | 8 |
| Cumulative visits $U_i$ | 300 | 12 |
| Custom visits over 30 days $V_{i,30}$ | 20 | 10 |
| Engaged reads over 30 days $E_{i,30}$ | 12 | 8 |

Tutorial A's smoothed reading rate is $(12+8)/(20+20)=0.5$. Substitution gives:

$$
S_A=100\left[
0.50\frac{20}{40}+0.25\times0.5
+0.15\frac{300}{500}+0.10\times2^{-120/14}
\right]\approx46.53
$$

Article B's smoothed reading rate is $(8+8)/(10+20)\approx0.533$, so:

$$
S_B=100\left[
0.50\frac{8}{28}+0.25\frac{16}{30}
+0.15\frac{12}{212}+0.10\times2^{-3/14}
\right]\approx37.09
$$

A ranks ahead of B. B has stronger reading behavior and a larger new-article boost, while A wins on recent visits and accumulated interest. An old article can therefore outrank a new one; the 10% boost does not guarantee every new article a top homepage position.

## 4. Collection Pipeline and Site Implementation

Browser collection, the analytics service, data retrieval, and page generation are separate stages on this site. Figure 1 shows the data flow.

![The browser sends visits and events to GoatCounter. Actions uses a server-side-only API token to retrieve daily aggregates and write a snapshot, which Jekyll uses to score, sort, paginate, and deploy the homepage.](/assets/img/posts/24000001/24000001-001.svg)

_**Figure 1. Data flow for analytics and ranking.** Solid arrows show data flow; the dashed arrow shows an authenticated retrieval request from Actions. The token is stored in an Actions Secret and is never sent to the browser. The retrieval script reads article page visits, custom visits, and engaged-reading events. Clicks and impressions do not yet contribute to scoring. Homepage order updates with the build._

### 1. Stable Article Events from the Browser

GoatCounter supports custom events through `window.goatcounter.count()`, with `path` also serving as the event name.[^gc-events]

This site names events using “event type + article ID + language,” for example:

```text
post-view:24000001:zh-CN
post-read:24000001:zh-CN
post-click:24000001:zh-CN
post-impression:24000001:zh-CN
```

Article IDs remain stable, so changing a title or topic suffix does not require migrating event names. Uniform Resource Locators (统一资源定位符, URLs) are mapped separately, including articles that retain older slugs. Chinese and English counts are added by article ID, which means the same person reading both languages cannot be identified and deduplicated across versions.

Each language site generates its own article index. Entry points include the homepage, search, related articles, archives, categories, tags, and body links. Source, position, and target language are encoded in the event's `referrer` field for later analysis; no separate arbitrary event-property database was developed.

The ranking retrieval script reads article page paths and only the `post-view` and `post-read` event types. Clicks and impressions are not yet in the formula, and complete source-specific analytics reports are not implemented.

### 2. Daily Aggregates Retrieved by Actions

Retrieval uses an Application Programming Interface (应用程序编程接口, API) to read paths and statistics without exporting raw visitor records. GoatCounter currently uses the `/api/v0` prefix and warns that the interface may change. The main endpoints used here are listed below; check fields and parameters again when reusing the implementation.[^gc-api][^gc-schema]

| Endpoint | Purpose |
| --- | --- |
| `/api/v0/me` | Check the API user's time zone |
| `/api/v0/paths` | Find path IDs for article pages and custom events |
| `/api/v0/stats/hits` | Retrieve aggregate hits by path and date |

The script handles path pagination and queries statistics in batches to stay within request limits. It leaves a buffer before the retrieval cutoff and uses complete hours to avoid the still-changing current hour. Statistical dates must match the API user's time zone. This implementation uses `Asia/Shanghai` and `+08:00`.

The snapshot uses JavaScript Object Notation (JavaScript对象表示法, JSON) and stores three counts by article ID and date:

```json
{
  "24000001": {
    "2026-11-29": {
      "visits": 10,
      "tracked_visits": 8,
      "engaged": 5
    }
  }
}
```

This illustrates only the contents of the `articles` field, not a complete snapshot. The actual file also contains source, format version, start date, time zone, cutoff time, and other metadata.

### 3. Jekyll Changes Homepage Order Only

The main implementation files are:

| File | Responsibility |
| --- | --- |
| `assets/js/article-ranking.js` | Collect visits, engaged reads, entry clicks, and impressions |
| `_includes/article-ranking.html` | Load the script according to environment and configuration |
| `assets/js/data/article-index.json` | Build the mapping of article IDs, actual URLs, and languages |
| `tools/update_goatcounter_ranking.rb` | Retrieve data and generate an aggregate snapshot |
| `_plugins/article_ranking.rb` | Calculate composite scores and change article order in homepage pagination |
| `_layouts/home.html` | Use sorted pagination results while retaining the original card styling |
| `.github/workflows/pages-deploy.yml` | Schedule retrieval, restore and save snapshots, build, and deploy |
| `tools/test_article_ranking.rb` | Manually runnable tests for formulas, mapping, and pagination |

This is a site-local Jekyll plugin with supporting scripts, not a browser extension. It does not directly modify theme dependencies.

Pinned articles are handled first, ordinary articles are then sorted by score, and pagination comes last. Ties are resolved by publication time and stable identifiers. If a popular article was on page 4, sorting only the 10 articles already on each page would never bring it to page 1. The full candidate list therefore needs sorting before pagination.

The global `site.posts` collection is not directly reordered. Archives, feeds, related-article selection, and site search retain their own logic. The two languages generate pages independently and share only article statistics; their language versions are not mixed in one list.

## 5. Configuration and Use

These steps apply to this site's existing implementation. The environment consists of Jekyll, Chirpy 7.6, and Ruby, with Ruby 3.4 in deployment. Independent reuse requires the ranking plugin, collection script, homepage override, and retrieval workflow together, not just the formula.

### 1. Set the Site Code and Statistics Period

Merge the following into `_config.yml` rather than adding a duplicate `analytics` node.

```yaml
analytics:
  goatcounter:
    id: "example"

article_ranking:
  enabled: true
  tracking_since: "2026-11-28"
  utc_offset: "+08:00"
```

If the dashboard is at `https://example.goatcounter.com`, use `example` as the ID, not the full address. The script currently builds the API address from a hosted site code; self-hosting or a custom analytics domain requires adaptation.

`tracking_since` is the earliest statistics date included in ranking. Moving it earlier can attempt to retrieve page visits still retained by the service, but cannot recreate engaged-reading events that were never collected. It does not delete older data from the GoatCounter dashboard.

`pageviews.provider` controls the theme's displayed view counts, a separate feature from composite homepage ranking. Enabling ranking does not require displaying pageview numbers.

### 2. Configure API Permissions and the Time Zone

Create an Access Token (访问令牌) in the GoatCounter account's API settings and select only `Read statistics` (Figure 2). The term “token” below follows the configuration interface. The official API authenticates with `Authorization: Bearer ...` and requires a JSON content type.[^gc-api]

In the GitHub repository, go to “Settings → Secrets and variables → Actions” and create a repository Secret named `GOATCOUNTER_API_TOKEN`. Only the Actions retrieval script should read it. It must not appear in `_config.yml`, articles, browser scripts, or statistics snapshots.

Set the token owner's account time zone to `Asia/Shanghai`. To include author visits, also check GoatCounter's ignored Internet Protocol (网际协议, IP) addresses and browser exclusion settings. The site does not actively exclude the author, but cannot bypass exclusions already enabled in the analytics service.[^gc-own]

This approach needs neither CSV export permission nor Individual pageviews enabled.

![The GoatCounter new API token form shows the name field and six permissions, including Read statistics. All permission checkboxes are unchecked in the original screenshot.](/assets/img/posts/24000001/24000001-002.svg)

_**Figure 2. GoatCounter API token permission options.** Cropped from the actual settings page, preserving the original unchecked state. Ranking retrieval needs `Read statistics`, not `Record pageviews` or `Export`. No token value is shown._

### 3. Update Frequency and Failure Fallback

The current schedule is:

```yaml
schedule:
  - cron: "23 19 * * *"
```

It triggers at 19:23 Coordinated Universal Time (协调世界时, UTC), or 03:23 Beijing time the next day. Pushes to the existing deployment branch and manual runs also execute retrieval. The scheduled trigger is not a completion time: GitHub notes that scheduled workflows can be delayed and may be disabled after prolonged inactivity in public repositories.[^gh-schedule]

The expected output is `_data/article_ranking.json`, which Jekyll then uses to build the ranking. Reader clicks do not immediately change an already deployed static homepage.

If retrieval fails, the build tries to use an available older snapshot. Without a compatible snapshot, it falls back to chronological order while preserving pinned articles. An old snapshot supports page generation but cannot replace fresh data.

Snapshots are currently reused across builds through the Actions cache and ignored by Git. GitHub positions caches as regenerable data, not a sole long-term database.[^gh-cache] If the cache is lost and GoatCounter no longer retains early statistics, cumulative history cannot be fully recovered. Because the code preserves older aggregates, removing abnormal traffic from the dashboard may not lower an existing cumulative count through retrieval alone; the snapshot also needs corresponding treatment.

### 4. Manual Checks

A maintainer can manually run the following from the repository root:

```powershell
bundle exec ruby tools/test_article_ranking.rb
bundle exec ruby tools/update_goatcounter_ranking.rb
```

The first command checks scoring, path mapping, and statistics pagination using in-memory examples; it needs no real account. The second contacts the real service and requires `GOATCOUNTER_API_TOKEN` in the current terminal environment. A GitHub repository Secret does not automatically appear in a local terminal. Do not paste real tokens into articles, screenshots, or shared command histories.

The test script is expected to report successful checks. When matching data exists, the retrieval script is expected to report the updated article count and statistics cutoff and write the snapshot. Missing credentials or data produce messages instead, so command completion alone does not establish that collection is working. After generating a snapshot, the maintainer still needs to build the site and inspect the homepage and pagination.

## 6. Current Limits and Further Observation

### Clicks Are Not Quality, and Exposure Has Not Been Corrected

Ranking affects exposure, which in turn affects clicks. Research by Joachims and colleagues in search shows that clicks provide useful information but are biased by factors including display order.[^click-bias]

Click-through Rate (点击率, CTR) is not currently part of this score. Clicks and impressions are collected, but their counting rules, position correction, and effects have not yet been fully aligned and validated. A new-article boost provides some initial points without guaranteeing a solution to the Cold Start (冷启动) problem of low-exposure articles.

For example, an article that stays first in a list has more opportunities to be clicked. More clicks than lower-ranked articles do not directly establish better content quality.

### Engaged Reading Is Useful for Observation, Not Forced Comparison Across Formats

A reference tutorial may answer a question in seconds, and a short article may take less than 30 seconds to finish. Charts, code, and mobile interaction in longer articles also change dwell behavior. Fixed time and progress thresholds are easy to implement but do not guarantee fair measurement across content types.

All articles currently use the same weights, with no category bonuses. Comments, likes, attachment downloads, and code copying are not included. Adding such signals should follow stable data collection and a judgment about whether they reflect real needs.

### Collection Failures and Malicious Requests Remain Possible

Local previews and pages whose hostname does not match production do not send these custom events. Offline reading is not reported later. Blocked scripts, network failures, and quick navigation can also lose events.

Native session deduplication and saturation limit some effects of repeated visits; they are not a complete anti-abuse system. Browser events can be forged, and abnormal external traffic can affect scores. Aggregate snapshots contain no visitor IDs or IP addresses, but that does not mean the external analytics service never processes such information. Its own policies and documentation govern server-side processing.

### Implemented Scope and Validation Status

As of November 29, 2026, the repository includes GoatCounter event collection, an aggregate retrieval script, a scoring plugin, and a daily build workflow. The formula, parameters, and file descriptions in this article were compiled from those sources.

Writing this article involved reviewing source code, official material, and worked examples only. No site build, automated tests, browser collection checks, or live API integration checks were performed. Workflow outputs described here are expected behavior, and the numerical examples are hypothetical calculations, not demonstrated recommendation effectiveness. After deployment, event arrival, API permissions, time zones, snapshot generation, homepage pagination, and language separation need checking independently before observing whether the ranking serves its intended use.

## 7. Summary

This ranking separates “recently visited,” “reading behavior after opening,” “accumulated interest,” and “new articles need an opportunity.” The formula stays explainable, GoatCounter supplies the analytics, and scheduled builds update the static homepage.

The important questions are not how complex the score is, but whether counting rules remain stable, whether older articles rise when interest returns, and whether reading thresholds introduce substantial differences across formats. Parameters can change, but each change should have an explainable effect on display priorities.

## References

[^gc-sessions]: GoatCounter, Sessions and visitors. Page loads versus visits, session deduplication, and visitor identification. <https://www.goatcounter.com/help/sessions>. Accessed November 29, 2026.
[^hotness]: Evan Miller, Rank Hotness With Newton’s Law of Cooling, 2009. The idea of time-decayed popularity. <https://www.evanmiller.org/rank-hotness-with-newtons-law-of-cooling.html>.
[^bayesian]: Evan Miller, Bayesian Average Ratings, 2012. Small-sample ratings and prior information. <https://www.evanmiller.org/bayesian-average-ratings.html>.
[^gc-events]: GoatCounter, Events. Custom events, event paths, and session handling. <https://www.goatcounter.com/help/events>. Accessed November 29, 2026.
[^gc-api]: GoatCounter, JSON API. Authentication, permission errors, and request limits. <https://www.goatcounter.com/help/api>. Accessed November 29, 2026.
[^gc-schema]: GoatCounter, API reference. The official interface definition governs endpoints and fields. <https://www.goatcounter.com/api.json>. Accessed November 29, 2026.
[^gc-own]: GoatCounter, Prevent tracking my own pageviews. Ignored IP addresses and browser exclusions. <https://www.goatcounter.com/help/skip-dev>. Accessed November 29, 2026.
[^gh-schedule]: GitHub Docs, Events that trigger workflows, schedule section. <https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule>. Accessed November 29, 2026.
[^gh-cache]: GitHub Docs, Dependency caching. Cache purposes and recovery when unavailable. <https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching>. Accessed November 29, 2026.
[^click-bias]: Thorsten Joachims et al., Accurately Interpreting Clickthrough Data as Implicit Feedback, SIGIR 2005. <https://www.cs.cornell.edu/people/tj/publications/joachims_etal_05a.pdf>.
