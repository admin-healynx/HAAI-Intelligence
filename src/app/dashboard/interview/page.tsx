"use client";
import { useState } from "react";
import { Topbar } from "@/components/layout/Topbar";

const ROLES = ["Business Analyst", "Product Manager", "Data Analyst", "Scrum Master"];
const LEVELS = ["junior", "mid", "expert"] as const;
type Level = typeof LEVELS[number];

// ─── Q&A DATA ─────────────────────────────────────────────────────────────────
const QA: Record<string, Record<string, Array<{ q: string; a: string }>>> = {
  "Business Analyst": {
    junior: [
      {
        q: "What is a BRD and how does it differ from an FRD?",
        a: `A **Business Requirements Document (BRD)** captures what the business needs to achieve, while a **Functional Requirements Document (FRD)** defines how the system must behave to fulfill those needs.

## Business Requirements Document (BRD)
- Written for **business stakeholders**, project sponsors, and decision-makers
- Describes high-level business objectives, goals, success criteria, and constraints
- Answers: **"What problem are we trying to solve?"**
- Uses business language — no technical jargon
- Typically signed off before any solution design begins

## Functional Requirements Document (FRD)
- Written for **developers, architects, and QA engineers**
- Describes specific system behaviours, features, validation rules, and data flows
- Answers: **"How will the system work to meet the business need?"**
- Uses precise functional and technical language
- Derived from and traceable back to the approved BRD

## Key Differences
1. **Audience** — BRD targets business leaders; FRD targets the delivery team
2. **Focus** — BRD says *what* to achieve; FRD says *how* the system delivers it
3. **Timing** — BRD is produced first; FRD follows after BRD sign-off
4. **Detail** — BRD is high-level and strategic; FRD is granular and precise

## Real-World Example
Consider a bank launching an online loan portal:
- **BRD:** "Customers shall apply for a personal loan online, reducing approval time from 5 days to 24 hours."
- **FRD:** "The system shall validate PAN using format [A-Z]{5}[0-9]{4}[A-Z]. Invalid entries display: 'Please enter a valid 10-character PAN.'"`
      },
      {
        q: "What is gap analysis?",
        a: `**Gap analysis** is a structured technique used to identify the difference between where a business is today (the **as-is** state) and where it wants to be (the **to-be** state). It is foundational to scoping any project or change initiative.

## The Three Core Components
1. **Current State (As-Is)** — Document how things work today
   - Capture existing processes, systems, data quality, and pain points
   - Use interviews, workshops, process observation, and system audits
   - Identify manual workarounds, bottlenecks, and failure points
2. **Future State (To-Be)** — Define what success looks like
   - Business objectives, KPIs, and performance benchmarks to achieve
   - Regulatory or compliance requirements to meet
   - Best-practice standards from benchmarking
3. **The Gap** — What needs to change to get from As-Is to To-Be
   - **Process gaps** — missing steps, broken handoffs, duplication
   - **Technology gaps** — features the current system cannot support
   - **Skill gaps** — capabilities the team currently lacks
   - **Data gaps** — missing, incorrect, or inaccessible data

## Common Techniques
- **SWOT Analysis** — assess internal strengths/weaknesses and external opportunities/threats
- **Process Mapping** — swim lane diagrams comparing current and future flows
- **Fishbone (Ishikawa) Diagrams** — root cause analysis of identified gaps
- **Benchmarking** — compare against industry standards or competitor capabilities

## Output
The gap analysis produces a prioritised list of gaps with business impact, and feeds directly into the project scope, business case, and product roadmap.

## Example
A bank finds 60% of customers abandon online loan applications. Gap analysis reveals: no save-and-resume feature (technology gap), 12-step form vs industry-standard 5 steps (process gap), no mobile-optimised layout (design gap). Each gap becomes a scoped requirement.`
      },
      {
        q: "Difference between a use case and a user story?",
        a: `Both **use cases** and **user stories** describe functional requirements from the user's perspective, but they differ significantly in format, depth, and the type of project they suit.

## User Story
A user story is a short, informal description of a feature written from the end user's viewpoint:
- **Format:** "As a **[type of user]**, I want **[goal]** so that **[benefit]**."
- Intentionally brief — fits on a card
- Used in **Agile** projects in the product backlog
- Focuses on **who** and **why**, not technical implementation
- Conversation starter — details are worked out in sprint refinement

**Example:** "As a **customer**, I want to **save my application mid-way** so that **I can resume it later without losing data**."

## Use Case
A use case is a detailed structured document describing all possible interactions between an actor and the system:
- Written with title, actors, preconditions, main flow, alternate flows, and postconditions
- Used in **traditional/waterfall** or compliance-heavy projects
- Covers the happy path plus all exception and error scenarios
- Focuses on **complete system behaviour** at a fine-grained level

**Example Use Case — Save Loan Application:**
1. Customer completes at least one section of the application
2. Customer clicks "Save & Resume Later"
3. System validates the active session
4. System saves progress and emails a resumption link
   - If session expired: display "Session timed out — please log in again"
   - If email delivery fails: show inline error and allow retry

## When to Use Which
- **User Stories** — Agile sprints, MVP builds, evolving products
- **Use Cases** — Enterprise systems, regulatory projects, RFP documentation
- **Both together** — User story sets intent; use case covers edge cases for complex flows`
      },
    ],
    mid: [
      {
        q: "How do you prioritise requirements when stakeholders disagree?",
        a: `Stakeholder disagreement on priorities is one of the most common challenges for a BA. The key is to **depersonalise the decision** by using an objective framework tied to business value.

## Step 1 — Understand the Disagreement
- Is it a conflict of **business priorities** (each stakeholder has a legitimate need)?
- Is it a **resource constraint** disagreement (everyone wants the same team)?
- Is it based on **incomplete information** (one stakeholder is missing context)?

Diagnose first — the resolution approach depends on the root cause.

## Prioritisation Frameworks
- **MoSCoW** — Classify as Must Have, Should Have, Could Have, Won't Have. Forces stakeholders to agree on non-negotiables first.
- **RICE Scoring** — Score each requirement: (Reach × Impact × Confidence) ÷ Effort. Removes subjectivity and ranks by ROI.
- **Kano Model** — Categorise features as Basic Needs, Performance, or Delighters. Aligns on what customers truly value.
- **Weighted Scoring Matrix** — Assign weights to criteria (business value, risk, effort) and score each requirement objectively.

## Step 2 — Facilitate Alignment
1. Schedule a **requirements prioritisation workshop** with all key stakeholders
2. Present the scoring framework before the session so everyone understands the rules
3. Walk through each requirement and score it collaboratively
4. Where scores diverge, use **impact vs effort matrices** to visualise trade-offs
5. Document the agreed priority order and get sign-off

## Step 3 — Escalate Appropriately
If consensus cannot be reached at the working level, escalate to a **project sponsor or steering committee** — not to decide for them, but to provide business context to break the deadlock.

Always present options with their trade-offs, never just the problem.

## Key Principle
Your role as a BA is to **facilitate** the decision, not make it. Bring structure, objectivity, and evidence. The business owns the priority call.`
      },
      {
        q: "What is UAT and how do you run it effectively?",
        a: `**User Acceptance Testing (UAT)** is the final phase of testing before a system goes live. It verifies that the delivered solution meets the business requirements and is fit for use by real users in a production-like environment.

## Why UAT Matters
- Validates the system against the original business requirements — not just technical specs
- Catches usability issues and business logic errors that technical QA misses
- Provides formal sign-off that the system is ready for production deployment
- Reduces post-go-live defects and costly emergency fixes

## How to Run UAT Effectively
1. **Define acceptance criteria upfront** — before development begins, not after
   - Criteria must be specific, measurable, and agreed with business stakeholders
   - Each requirement should have at least one pass/fail acceptance test
2. **Prepare the UAT environment** — production-like data, configurations, and integrations
   - Anonymised production data is ideal
   - All third-party integrations must be in UAT mode
3. **Select the right testers**
   - Actual end users — not developers or BAs who know the system too well
   - Include a mix of experienced and new users to catch training gaps
4. **Write structured test scripts**
   - Each script covers a specific business scenario end-to-end
   - Include steps, test data, expected outcome, and a pass/fail column
5. **Track and manage defects**
   - Use a defect log with severity classification:
   - **Critical** — blocks go-live; **High** — must fix; **Medium** — fix in next release; **Low** — cosmetic
6. **Hold a daily defect triage** during the UAT window to prioritise fixes
7. **Obtain formal sign-off** before go-live
   - Business owner signs a UAT completion certificate
   - Any open defects are formally risk-accepted or deferred to a later release

## Common UAT Pitfalls to Avoid
- Starting UAT too late — leaves no time for fixes
- Using developers as UAT testers — they test what they built, not what users need
- Accepting verbal sign-off — always get written approval
- Skipping regression testing after defect fixes — fixes can introduce new issues`
      },
    ],
    expert: [
      {
        q: "How do you handle scope creep on a large enterprise project?",
        a: `Scope creep is one of the leading causes of project failure. On large enterprise projects, the risk is amplified because stakeholders are numerous, the change pipeline is constant, and the cost of late changes is exponential. Effective scope management requires **process, discipline, and communication**.

## 1. Establish a Formal Change Control Process from Day One
- Define a **Change Request (CR) process** in the project charter before work begins
- Every new requirement — however small — must be submitted as a formal CR
- The CR must document: description, business justification, and impact on scope/timeline/budget/risk
- No work begins on a CR until it has been reviewed, costed, and approved

## 2. Build a Strong Baseline
- Create a clear, signed-off **scope statement** with explicit in-scope and out-of-scope boundaries
- Use a **Work Breakdown Structure (WBS)** to decompose deliverables with no ambiguity
- A weak baseline is the biggest enabler of scope creep — if the original scope is vague, everything becomes "in scope"

## 3. Run a CR Impact Analysis for Every Request
For each change request, analyse and document:
- **Schedule impact** — does it delay any milestone or the go-live date?
- **Cost impact** — additional resources, licensing, or infrastructure needed?
- **Risk impact** — does it introduce technical, regulatory, or dependency risk?
- **Opportunity cost** — what existing scope is deprioritised to accommodate this?

Present these clearly to the sponsor so they can make an informed approval decision.

## 4. Communicate Trade-offs Transparently
- Never say "yes" or "no" to a stakeholder directly — say "yes, and here is what it costs"
- Use a **scope change log** that all stakeholders can see, showing every approved, rejected, and pending CR
- Send weekly scope status updates to the steering committee

## 5. Protect the Delivery Team
- Shield the team from direct stakeholder requests that bypass the CR process
- Any request that comes directly to a developer or analyst must be redirected to the CR process

## Red Flags to Watch For
- Stakeholders using words like "minor change," "just a tweak," or "it's already 80% done"
- Requirements discovered late in testing that should have been identified in elicitation
- Pressure from a sponsor to skip the CR process "just this once"`
      },
    ],
  },
  "Product Manager": {
    junior: [
      {
        q: "What is a product roadmap?",
        a: `A **product roadmap** is a high-level strategic document that communicates the **vision, direction, and planned progress** of a product over time. It is one of the most important tools a Product Manager owns — bridging company strategy and day-to-day delivery.

## What a Roadmap Is
- A **communication tool**, not a project plan — it expresses intent, not a guaranteed schedule
- A **strategic artefact** that connects features to business goals and customer outcomes
- A **living document** — updated regularly as market conditions and priorities evolve
- The answer to: "Where is this product going, and why, over the next quarter/year?"

## What a Roadmap Is NOT
- A detailed sprint plan or feature specification
- A legally binding delivery commitment
- A static document that never changes

## Key Components of a Roadmap
1. **Vision** — the long-term destination (where the product will be in 2–3 years)
2. **Goals / Themes** — strategic bets for the current period (e.g., "improve onboarding," "expand to enterprise")
3. **Initiatives / Features** — the work that delivers against each goal
4. **Timeline** — Now / Next / Later horizons, or quarterly milestones
5. **Success metrics** — how you will know if each initiative succeeded

## Common Roadmap Formats
- **Now / Next / Later** — focus over specificity; avoids false precision on dates
- **Quarterly Roadmap** — popular with leadership; shows progress against OKRs
- **Outcome-based Roadmap** — built around goals, not features (modern best practice)
- **Feature Roadmap** — specific features with dates; useful for sales and enterprise customers

## Who Uses the Roadmap
- **Leadership** — to see strategic alignment and make resource decisions
- **Engineering / Design** — to plan capacity and understand upcoming work
- **Sales / Customer Success** — to manage customer expectations and close deals
- **Customers** — a sanitised version builds confidence in the product direction`
      },
    ],
    mid: [
      {
        q: "How do you prioritise a product backlog?",
        a: `Backlog prioritisation is the PM's most important and recurring decision. The goal is to **maximise value delivered per unit of effort** while keeping the product aligned to business strategy.

## Core Principle
Every item on the backlog competes for the same scarce resource: the team's time. Prioritisation should be **objective, documented, and tied to business outcomes** — not based on whoever shouted loudest last week.

## RICE Scoring
Calculates a numeric priority score: **(Reach × Impact × Confidence) ÷ Effort**
- **Reach** — how many users affected per quarter?
- **Impact** — how much does it move the metric? (0.25 = minimal, 1 = medium, 3 = high)
- **Confidence** — how sure are you? (50% = low, 80% = medium, 100% = high)
- **Effort** — person-months to build
- Higher score = higher priority. Removes gut-feel bias.

## ICE Scoring
Simpler version: **(Impact × Confidence × Ease)**. Fast to run in early-stage products.

## Kano Model
Classifies features by customer perception:
- **Basic Needs** — customers expect it; absence causes dissatisfaction (must-do)
- **Performance** — more = better; directly improves satisfaction (do more of this)
- **Delighters** — unexpected features that create delight (do when basics are covered)

## MoSCoW
- **Must Have** — critical for launch or compliance
- **Should Have** — high value, include if possible
- **Could Have** — nice-to-have, include if capacity allows
- **Won't Have** — explicitly out of scope this cycle

## Practical Process
1. Link every backlog item to an OKR or strategic goal — if it doesn't move a KR, question why it's on the roadmap
2. Apply RICE or ICE scoring in a collaborative session with engineering
3. Review the ranked list with the leadership team quarterly
4. Communicate the priority order and the rationale openly
5. Revisit and re-score when new data arrives (usage metrics, customer feedback, market shifts)`
      },
    ],
    expert: [
      {
        q: "Engineering says 6 months, leadership wants 6 weeks. What do you do?",
        a: `This is one of the most common and high-stakes tensions in product management. Resolving it requires **scope decomposition, honest communication, and stakeholder alignment** — not false commitments or engineering overruns.

## Step 1 — Understand Both Sides Fully
Before proposing anything, deeply understand the constraints:
- **Engineering:** What specifically makes it 6 months? Dependencies, unknowns, technical debt, team size? Is the estimate padded or precise?
- **Leadership:** Why 6 weeks? A customer contract, a competitive launch, a board presentation, a regulatory deadline? Is it a hard constraint or a preference?

The gap between 6 weeks and 6 months is rarely just about scope — it is often about **risk tolerance, information asymmetry, and incentives**.

## Step 2 — Scope Decomposition
Identify the minimum slice that delivers the core value:
- What are the **must-have** capabilities for the business event in 6 weeks?
- What can be deferred to a v2 without meaningfully harming the outcome?
- Run a "What if we cut X?" session with engineering — often 20% of features deliver 80% of the value

## Step 3 — Present a Phased Roadmap
Never present this as "you're wrong." Present it as "here is the optimal path":
1. **v1 — 6 weeks:** Core flow, minimum viable feature set, manual workarounds for non-critical edge cases
2. **v2 — 3 months:** Automation, edge case handling, integrations
3. **v3 — 6 months:** Full feature set as originally scoped

Each phase has defined success metrics. Leadership can see progress; engineering has realistic targets.

## Step 4 — Quantify the Trade-offs
Make the cost of the 6-week version explicit:
- What technical debt is being incurred?
- What manual processes will operations need to run?
- What customer experience is being compromised?
- What is the estimated cost to remediate post-launch?

Leadership can then make an **informed** decision to accept the risk — not an uninformed demand.

## Step 5 — Document the Decision
Whatever is decided, write it down:
- What was agreed, by whom, and when
- What was explicitly deferred and by when it will be delivered
- What risks were accepted

## What Not to Do
- Do not agree to 6 weeks without flagging the scope trade-offs — this destroys trust when it ships incomplete
- Do not simply say "engineering says it can't be done" — that makes you a messenger, not a leader
- Do not let this conversation happen without engineering present — they need to own the commitment too`
      },
    ],
  },
  "Data Analyst": {
    junior: [
      {
        q: "Difference between structured and unstructured data?",
        a: `**Structured** and **unstructured** data represent two fundamentally different ways information is stored and accessed. Understanding the difference is essential for choosing the right storage, processing, and analysis tools.

## Structured Data
Structured data is organised into a predefined schema — rows and columns — making it easily searchable and queryable.
- **Examples:** relational databases (MySQL, PostgreSQL, BigQuery), CSV files, Excel spreadsheets, ERP and CRM systems
- **Storage:** RDBMS, data warehouses (Snowflake, Redshift, BigQuery)
- **Query language:** SQL
- Schema-on-write — structure defined before data is inserted
- Easy to filter, aggregate, and join
- Represents roughly **20% of data generated worldwide**

## Unstructured Data
Unstructured data has no predefined format or schema, making it harder to process with traditional tools.
- **Examples:** emails, PDFs, images, audio/video files, social media posts, logs, IoT sensor streams
- **Storage:** Object storage (S3, GCS), NoSQL databases (MongoDB, Cassandra), data lakes
- **Processing:** NLP, computer vision, ML models, search engines (Elasticsearch)
- Schema-on-read — structure interpreted at query time
- Rich in context but requires transformation before analysis
- Represents roughly **80% of data generated worldwide**

## Semi-Structured Data
A third category worth knowing:
- Has some structure but not a rigid schema
- **Examples:** JSON, XML, YAML, Avro, Parquet
- Can be stored in NoSQL databases or columnar formats in data lakes
- Easier to process than fully unstructured data

## Key Comparison
1. **Schema** — Structured: fixed and predefined; Unstructured: none or flexible
2. **Storage** — Structured: databases and warehouses; Unstructured: files and object stores
3. **Analysis tools** — Structured: SQL and BI tools; Unstructured: ML, NLP, and search
4. **Volume** — Structured: 20% of all data; Unstructured: 80% of all data

## Why It Matters
Most real-world data products ingest both types. Knowing how to bridge them — e.g., enriching a sales dataset with sentiment from customer emails — is a valuable differentiator for a senior analyst.`
      },
    ],
    mid: [
      {
        q: "Explain INNER JOIN vs LEFT JOIN vs FULL OUTER JOIN.",
        a: `SQL joins are the foundation of relational data analysis. Understanding the precise behaviour of each join type — and when to choose which — is essential for writing correct queries on complex datasets.

## Visual Mental Model
Think of two tables, A and B, as two overlapping circles (a Venn diagram):
- **INNER JOIN** = the overlapping centre only
- **LEFT JOIN** = the entire left circle (A) plus the centre
- **FULL OUTER JOIN** = both entire circles combined

## INNER JOIN
Returns **only the rows that have a matching key in both tables**. Non-matching rows are silently dropped.
- Use when you only want records that exist in both tables
- **Risk:** silently drops data — if a join key is missing from one side, that record disappears without warning

**Example:** Get all orders with their customer names. Orders without a matching customer are excluded.

## LEFT JOIN (LEFT OUTER JOIN)
Returns **all rows from the left table**, plus matched rows from the right table. Where there is no match on the right, those columns return NULL.
- Use when you want to preserve all records from the primary/left table, even if no match exists
- Most common join in analytics — preserves your base dataset and enriches it

**Example:** Get all customers and their orders. Customers with no orders still appear (with NULL order columns).

## FULL OUTER JOIN
Returns **all rows from both tables**. Unmatched rows from either side return NULLs for the other table's columns.
- Use when you need a complete view of both datasets and want to identify what is missing on either side
- Common in **data reconciliation** — comparing two systems to find discrepancies

**Example:** Compare customers in the CRM vs the billing system. Customers in only one system appear on both sides.

## Quick Reference
1. **INNER JOIN** — matching rows only; drops unmatched records from both sides
2. **LEFT JOIN** — all rows from left; NULLs for unmatched rows on the right
3. **RIGHT JOIN** — all rows from right; NULLs for unmatched rows on the left (just flip to LEFT JOIN instead)
4. **FULL OUTER JOIN** — all rows from both; NULLs where no match on either side

## Common Pitfalls
- Using INNER JOIN when you should use LEFT JOIN — causes silent data loss that is hard to debug
- Joining on non-unique keys — creates a Cartesian explosion (every A row matches every B row)
- NULL comparisons in join keys — NULL ≠ NULL in SQL, so rows with NULL keys never match`
      },
    ],
    expert: [
      {
        q: "How do you detect and handle data quality issues in production?",
        a: `Data quality in production is an operational discipline, not a one-time check. At scale, bad data can silently corrupt KPIs, break downstream pipelines, and erode trust in the data platform. A robust approach combines **automated monitoring, alerting, and remediation playbooks**.

## 1. Proactive Profiling and Baseline Establishment
Before you can detect anomalies, you need to know what "normal" looks like:
- Profile key datasets at ingestion: row counts, null rates, cardinality, value distributions, and min/max ranges
- Establish baselines and acceptable deviation thresholds (e.g., daily order count ±20%)
- Store profiling snapshots so you can trend data quality over time

## 2. Automated Data Quality Tests
- **dbt tests** (or Great Expectations) for always-on validation:
   - `not_null` — flag critical columns that should never be empty
   - `unique` — enforce primary key uniqueness
   - `accepted_values` — validate categoricals against a whitelist
   - `relationships` — foreign key integrity across tables
- Custom SQL tests for business logic: "revenue_total should equal sum of line_items"
- Run tests on every pipeline execution — fail fast before bad data flows downstream

## 3. Anomaly Detection and Alerting
- **Row count monitoring** — alert if a table grows or shrinks beyond the baseline range
- **Null rate spikes** — alert if null % on a key column exceeds threshold
- **Value distribution shifts** — use statistical tests (Z-score, IQR) to detect outliers
- **Freshness monitoring** — alert if a table has not been updated within its expected SLA
- Tools: Monte Carlo, Datafold, or custom Airflow sensors + Slack alerts

## 4. Quarantine and Isolation
- Do not let bad records flow into reporting tables
- Route failed-validation records to a **quarantine table** with rejection reason and source metadata
- Alert data owners upstream — the source system team needs to know

## 5. Data Lineage
- Maintain full lineage (source → transformation → serving) using tools like dbt lineage graph, OpenLineage, or DataHub
- When a quality issue is detected, lineage lets you identify all downstream tables and reports affected in minutes, not hours

## 6. Remediation Playbooks
- Document standard responses for each class of issue:
   - **Missing source data** — backfill from upstream, trigger re-ingestion
   - **Schema change** — contact source team, update transformation, reprocess
   - **Logic error** — patch the dbt model, run full refresh, invalidate caches
- Define **SLAs** for severity levels: P0 (corrupts live dashboard) vs P2 (affects historical report)

## 7. Data Contracts (Modern Best Practice)
- Define a formal contract with source systems specifying schema, nullability, and freshness expectations
- Source team signs off — quality responsibility is shared upstream, not just owned by the data team`
      },
      {
        q: "Walk me through the step-by-step process to set up a single-node Hadoop cluster from scratch.",
        a: `Setting up a single-node (pseudo-distributed) Hadoop cluster is a foundational skill for any data engineer. It lets you develop and test MapReduce jobs locally before deploying to a full cluster. Here is the complete process on a Linux machine.

## Prerequisites
- A Linux machine (Ubuntu 20.04+ recommended) with sudo access
- At least 4 GB RAM and 20 GB free disk space
- Internet connectivity to download packages

## Step 1 — Install Java (JDK 8 or 11)
Hadoop requires Java. Verify whether it is already installed and install if needed.
1. Run `java -version` to check the current version
2. If not installed, run `sudo apt update && sudo apt install openjdk-11-jdk -y`
3. Verify with `java -version` — you should see OpenJDK 11
4. Note the Java home path: `update-alternatives --config java`

## Step 2 — Download and Extract Hadoop
1. Visit `https://hadoop.apache.org` and copy the link for the latest stable release (e.g., 3.3.6)
2. Download it: `wget https://archive.apache.org/dist/hadoop/common/hadoop-3.3.6/hadoop-3.3.6.tar.gz`
3. Extract the archive: `tar -xzf hadoop-3.3.6.tar.gz`
4. Move it to a standard location: `sudo mv hadoop-3.3.6 /usr/local/hadoop`

## Step 3 — Set Environment Variables
Edit `~/.bashrc` (or `~/.bash_profile`) and add the following lines at the bottom:
- `export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64`
- `export HADOOP_HOME=/usr/local/hadoop`
- `export PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin`
- `export HADOOP_CONF_DIR=$HADOOP_HOME/etc/hadoop`

Then apply the changes: `source ~/.bashrc`

Verify: `hadoop version` — should display the Hadoop version.

## Step 4 — Configure SSH Passwordless Login
Hadoop uses SSH to manage its daemons, even on a single node.
1. Generate an RSA key pair: `ssh-keygen -t rsa -P '' -f ~/.ssh/id_rsa`
2. Add the public key to authorised keys: `cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys`
3. Set correct permissions: `chmod 600 ~/.ssh/authorized_keys`
4. Test: `ssh localhost` — should connect without a password prompt

## Step 5 — Configure Hadoop Core Files
Edit the four XML configuration files inside `$HADOOP_HOME/etc/hadoop/`:

**core-site.xml** — set the default filesystem:
- Set `fs.defaultFS` to `hdfs://localhost:9000`

**hdfs-site.xml** — configure HDFS for single-node:
- Set `dfs.replication` to `1` (single node, no replication needed)
- Set `dfs.namenode.name.dir` to a local path for NameNode data
- Set `dfs.datanode.data.dir` to a local path for DataNode data

**mapred-site.xml** — configure MapReduce to use YARN:
- Set `mapreduce.framework.name` to `yarn`

**yarn-site.xml** — configure YARN resource manager:
- Set `yarn.nodemanager.aux-services` to `mapreduce_shuffle`
- Set `yarn.resourcemanager.hostname` to `localhost`

## Step 6 — Set JAVA_HOME in hadoop-env.sh
Edit `$HADOOP_HOME/etc/hadoop/hadoop-env.sh` and explicitly set:
- `export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64`

This is required — without it the daemons will fail to start.

## Step 7 — Format the HDFS Filesystem
This initialises the NameNode metadata. **Only run this once** — re-formatting an existing cluster destroys all data.
- Run: `hdfs namenode -format`
- You should see "Storage directory ... has been successfully formatted"

## Step 8 — Start the Cluster
1. Start HDFS daemons: `start-dfs.sh`
2. Start YARN daemons: `start-yarn.sh`
3. Verify all processes are running: `jps`
   - You should see: **NameNode**, **DataNode**, **SecondaryNameNode**, **ResourceManager**, **NodeManager**

## Step 9 — Verify via Web UI
- **HDFS NameNode UI:** `http://localhost:9870` — shows cluster storage, live DataNodes
- **YARN ResourceManager UI:** `http://localhost:8088` — shows running and completed jobs

## Step 10 — Run a Test Job
Validate the setup by running the built-in word count example:
1. Create an input directory in HDFS: `hdfs dfs -mkdir -p /user/$(whoami)/input`
2. Upload a test file: `hdfs dfs -put $HADOOP_HOME/README.txt /user/$(whoami)/input/`
3. Run the word count job: `hadoop jar $HADOOP_HOME/share/hadoop/mapreduce/hadoop-mapreduce-examples-*.jar wordcount input output`
4. View the results: `hdfs dfs -cat /user/$(whoami)/output/part-r-00000`

## Common Issues and Fixes
- **"Connection refused" on SSH** — ensure `openssh-server` is installed and running: `sudo systemctl start ssh`
- **DataNode not starting** — check logs in `$HADOOP_HOME/logs/`; often caused by a stale `VERSION` file from a previous format — delete datanode data dir and reformat
- **JAVA_HOME not set error** — ensure it is set in both `~/.bashrc` and `hadoop-env.sh`
- **Port already in use** — another process is using 9000 or 9870; find it with `sudo lsof -i :9000` and kill it`
      },
    ],
  },
  "Scrum Master": {
    junior: [
      {
        q: "What are the three pillars of Scrum?",
        a: `The three pillars of Scrum form the empirical foundation of the framework. They are derived from **empirical process control theory** — the idea that knowledge comes from experience, and decisions should be based on observation of reality, not speculation.

## 1. Transparency
All significant aspects of the process must be **visible to those responsible for the outcome**.
- The work being done, the Definition of Done, the Sprint Goal, impediments, and progress must be openly visible to the entire team and stakeholders
- Transparency is a precondition for inspection — you cannot inspect what you cannot see
- **In practice:**
   - A visible, up-to-date Sprint Board (physical or digital)
   - A clear, agreed Definition of Done that everyone understands
   - An honest Daily Scrum where blockers are surfaced, not hidden
   - Open Sprint Reviews where actual progress is shown — not polished demos

## 2. Inspection
Scrum artefacts and progress toward agreed goals must be **inspected frequently** to detect undesirable variances.
- Inspection is not a blame exercise — it is information gathering to enable adaptation
- It happens at every Scrum event
- **In practice:**
   - **Daily Scrum** — inspect progress toward the Sprint Goal daily
   - **Sprint Review** — inspect the Increment and gather stakeholder feedback
   - **Sprint Retrospective** — inspect how the team worked together
   - **Sprint Planning** — inspect the Product Backlog before committing to work

## 3. Adaptation
If inspection reveals that a process deviates outside acceptable limits and the resulting product will be unacceptable, the process must be **adjusted as soon as possible**.
- Adaptation requires the team to have authority and psychological safety to change direction
- **In practice:**
   - Re-planning mid-Sprint if a major blocker makes the Sprint Goal unachievable
   - Updating the Definition of Done after a retrospective
   - Re-prioritising the backlog after a Sprint Review reveals a shift in customer needs

## Why These Pillars Matter
Without transparency, you are flying blind. Without inspection, problems go undetected. Without adaptation, known problems persist. Scrum's entire event structure exists to create opportunities for all three to happen on a regular cadence.`
      },
    ],
    mid: [
      {
        q: "Difference between Sprint Review and Sprint Retrospective?",
        a: `The **Sprint Review** and **Sprint Retrospective** are both end-of-Sprint events but serve fundamentally different purposes, involve different audiences, and produce different outcomes.

## Sprint Review
The Sprint Review is an **inspection of the product increment** with stakeholders.
- **Purpose:** Demonstrate what was built, gather stakeholder feedback, and adapt the Product Backlog
- **Focus:** The **product** — what was delivered this Sprint
- **Participants:** Scrum Team + stakeholders, customers, users, and leadership
- **Facilitated by:** Product Owner (typically, with Scrum Master support)
- **Output:** Updated Product Backlog based on stakeholder feedback; revised forecasts for the next Sprint

**What happens in a Sprint Review:**
1. The PO explains what was completed vs. the Sprint Goal
2. The Development Team demonstrates the working increment
3. Stakeholders ask questions and provide feedback
4. The group discusses priorities, the market, and what to do next
5. The Product Backlog is refined based on the discussion

## Sprint Retrospective
The Sprint Retrospective is an **inspection of the team's process and ways of working**.
- **Purpose:** Identify improvements to how the team works together — process, tools, relationships, and Definition of Done
- **Focus:** The **team** — how they work, not what they built
- **Participants:** Scrum Team only (SM + Developers + PO) — no external stakeholders
- **Facilitated by:** Scrum Master
- **Output:** An actionable improvement plan — typically 1–3 specific, committed actions for the next Sprint

**What happens in a Retrospective:**
1. Set the stage — psychological safety check (e.g., ESVP, happiness index)
2. Gather data — what went well, what didn't (Start/Stop/Continue, 4Ls, Mad/Sad/Glad)
3. Generate insights — group themes, vote on the most impactful issues
4. Decide on actions — 1–3 specific, owned, time-bound improvements
5. Close the retro — acknowledge the team's effort

## Key Differences at a Glance
1. **Audience** — Review: stakeholders included; Retro: Scrum Team only
2. **Focus** — Review: the product and increment; Retro: team process and collaboration
3. **Output** — Review: updated Product Backlog; Retro: team improvement actions
4. **Facilitator** — Review: Product Owner; Retro: Scrum Master`
      },
    ],
    expert: [
      {
        q: "How do you handle a team that consistently misses sprint goals?",
        a: `Consistently missing Sprint Goals is a **systemic signal**, not just a planning problem. It means something structural is broken — in how work is understood, estimated, planned, or protected. Your role as a Scrum Master is to **coach the team to diagnose the root cause**, not just push them harder.

## Step 1 — Inspect the Sprint Goals Themselves
Before blaming execution, inspect the quality of the goals:
- Are the goals **specific and measurable**, or vague ("make progress on feature X")?
- Were they **co-created** by the team and PO, or imposed by leadership?
- Do they represent a **realistic slice** of value, or an overambitious stretch?

A poor Sprint Goal will always be missed — fix the goal before fixing the team.

## Step 2 — Run a Root Cause Retrospective
Use structured techniques to go beyond surface symptoms:
- **5 Whys** — ask "why was the goal missed?" five times to uncover the real cause
   - "We didn't finish the stories" → "Why?" → "Testing took longer than expected" → "Why?" → "QA wasn't involved in refinement" → Root cause: **insufficient Definition of Ready**
- **Fishbone (Ishikawa) Diagram** — categorise causes: People, Process, Technology, Environment
- Look at data from the last 3–5 Sprints to identify **recurring patterns**, not one-off events

## Step 3 — Diagnose the Most Common Root Causes
- **Estimation is consistently wrong** → team is not using historical velocity; stories are too large; unknowns are not being surfaced
   - Fix: use Planning Poker with historical reference; break stories into sub-tasks; add spike stories for technical unknowns
- **Interruptions and unplanned work** → stakeholders bypass the PO and add mid-Sprint work
   - Fix: educate stakeholders on the Sprint contract; route all requests through the PO; track unplanned work as a metric
- **Stories are not ready at Sprint Planning** → no Definition of Ready; refinement is insufficient
   - Fix: establish a DoR (acceptance criteria written, design approved, dependencies resolved); commit to backlog grooming every Sprint
- **Technical debt is slowing delivery** → the team carries undocumented debt from previous Sprints
   - Fix: dedicate 20% of Sprint capacity to debt; make debt visible on the backlog as first-class items
- **External dependencies are blocking progress** → waiting on another team, vendor, or approval
   - Fix: surface dependencies in Sprint Planning and Daily Scrum; escalate blockers immediately; use a dependency kanban board

## Step 4 — Make Improvement Actions Specific
After diagnosing, commit to 1–3 actionable changes for the next Sprint:
- Not: "Estimate better" (vague, unownable)
- Yes: "In the next Sprint Planning, the team will only accept stories that have acceptance criteria and a sub-task breakdown" (specific, observable, ownable)

## What Not to Do
- Do not extend Sprint length to "give the team more time" — this masks the problem
- Do not reduce the team's capacity expectation without addressing the root cause
- Do not blame the team publicly — psychological safety is required for honest retrospectives`
      },
    ],
  },
};

// ─── ANSWER RENDERER ─────────────────────────────────────────────────────────
function parseInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} style={{ color: "var(--text)", fontWeight: 700 }}>{part.slice(2, -2)}</strong>
      : <span key={i}>{part}</span>
  );
}

type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "numbered"; items: { text: string; subs: string[] }[] }
  | { type: "bullets"; items: { text: string; subs: string[] }[] };

function parseAnswer(answer: string): Block[] {
  const lines = answer.split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) { i++; continue; }

    if (trimmed.startsWith("## ")) {
      blocks.push({ type: "heading", text: trimmed.slice(3) });
      i++;
      continue;
    }

    if (/^\d+\.\s/.test(trimmed)) {
      const items: { text: string; subs: string[] }[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const t = l.trim();
        if (/^\d+\.\s/.test(t)) {
          items.push({ text: t.replace(/^\d+\.\s+/, ""), subs: [] });
          i++;
        } else if (l.startsWith("   ") && t.startsWith("- ") && items.length > 0) {
          items[items.length - 1].subs.push(t.slice(2));
          i++;
        } else if (!t) { i++; break; }
        else break;
      }
      if (items.length > 0) blocks.push({ type: "numbered", items });
      continue;
    }

    if (trimmed.startsWith("- ")) {
      const items: { text: string; subs: string[] }[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const t = l.trim();
        if (t.startsWith("- ") && !l.startsWith("   ")) {
          items.push({ text: t.slice(2), subs: [] });
          i++;
        } else if (l.startsWith("   ") && t.startsWith("- ") && items.length > 0) {
          items[items.length - 1].subs.push(t.slice(2));
          i++;
        } else if (!t) { i++; break; }
        else break;
      }
      if (items.length > 0) blocks.push({ type: "bullets", items });
      continue;
    }

    blocks.push({ type: "paragraph", text: trimmed });
    i++;
  }

  return blocks;
}

function AnswerRenderer({ text }: { text: string }) {
  const blocks = parseAnswer(text);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {blocks.map((block, bi) => {
        if (block.type === "heading") {
          return (
            <div key={bi} style={{ marginTop: bi > 0 ? 4 : 0, paddingBottom: 6, borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "var(--accent)", letterSpacing: "-0.01em" }}>
                {block.text}
              </span>
            </div>
          );
        }
        if (block.type === "paragraph") {
          return (
            <p key={bi} style={{ fontSize: 15, color: "var(--muted)", lineHeight: 1.85, margin: 0 }}>
              {parseInline(block.text)}
            </p>
          );
        }
        if (block.type === "numbered") {
          return (
            <ol key={bi} style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 10 }}>
              {block.items.map((item, ii) => (
                <li key={ii} style={{ fontSize: 15, color: "var(--muted)", lineHeight: 1.85, paddingLeft: 4 }}>
                  {parseInline(item.text)}
                  {item.subs.length > 0 && (
                    <ul style={{ marginTop: 8, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6, listStyleType: "disc" }}>
                      {item.subs.map((sub, si) => (
                        <li key={si} style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.8 }}>
                          {parseInline(sub)}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          );
        }
        if (block.type === "bullets") {
          return (
            <ul key={bi} style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 10, listStyleType: "disc" }}>
              {block.items.map((item, ii) => (
                <li key={ii} style={{ fontSize: 15, color: "var(--muted)", lineHeight: 1.85, paddingLeft: 4 }}>
                  {parseInline(item.text)}
                  {item.subs.length > 0 && (
                    <ul style={{ marginTop: 8, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6, listStyleType: "circle" }}>
                      {item.subs.map((sub, si) => (
                        <li key={si} style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.8 }}>
                          {parseInline(sub)}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          );
        }
        return null;
      })}
    </div>
  );
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────
const levelColors: Record<string, string> = {
  junior: "var(--teal)", mid: "var(--gold)", expert: "var(--rose)"
};

export default function InterviewPage() {
  const [role, setRole] = useState("Business Analyst");
  const [level, setLevel] = useState<Level>("junior");
  const [open, setOpen] = useState<number | null>(null);

  const questions = QA[role]?.[level] ?? [];

  return (
    <>
      <Topbar />
      <div style={{ flex: 1, overflow: "auto", padding: "24px 28px" }}>
        <div style={{ marginBottom: 20 }}>
          <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.03em" }}>Interview Prep</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>AI-curated Q&A, skill gaps, and learning paths per role</p>
        </div>

        {/* Role pills */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
          {ROLES.map(r => (
            <button key={r} onClick={() => { setRole(r); setOpen(null); }} style={{
              padding: "7px 16px", borderRadius: 20, fontSize: 12,
              fontWeight: role === r ? 700 : 500, cursor: "pointer",
              fontFamily: "var(--font-body)", display: "flex", alignItems: "center", gap: 7, transition: "all .15s",
              background: role === r ? "var(--accent-soft)" : "transparent",
              border: `1px solid ${role === r ? "var(--accent)" : "var(--border)"}`,
              color: role === r ? "var(--accent)" : "var(--muted)",
            }}>
              {r}
              {r === role && <span style={{ fontSize: 9, background: "var(--accent)", color: "white", padding: "1px 5px", borderRadius: 4, fontWeight: 800 }}>Active</span>}
            </button>
          ))}
        </div>

        {/* Level pills */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {LEVELS.map(l => (
            <button key={l} onClick={() => { setLevel(l); setOpen(null); }} style={{
              padding: "6px 16px", borderRadius: 8, fontSize: 12, fontWeight: 700,
              cursor: "pointer", fontFamily: "var(--font-body)", transition: "all .15s",
              textTransform: "capitalize",
              background: level === l ? `${levelColors[l]}15` : "transparent",
              border: `1px solid ${level === l ? levelColors[l] : "var(--border)"}`,
              color: level === l ? levelColors[l] : "var(--muted)",
            }}>
              {l === "mid" ? "Mid-level" : l.charAt(0).toUpperCase() + l.slice(1)}
            </button>
          ))}
        </div>

        {/* Q&A accordion */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {questions.length === 0 ? (
            <div className="card" style={{ padding: 40, textAlign: "center" }}>
              <p style={{ color: "var(--muted)", fontSize: 13 }}>No questions for this combination yet.</p>
            </div>
          ) : questions.map((item, i) => (
            <div key={i} className="card" style={{ overflow: "hidden", borderColor: open === i ? "rgba(79,110,247,0.3)" : undefined }}>
              <button onClick={() => setOpen(open === i ? null : i)} style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "18px 20px", cursor: "pointer", background: "none", border: "none",
                gap: 12, textAlign: "left", fontFamily: "var(--font-body)",
              }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text)", lineHeight: 1.5 }}>{item.q}</span>
                <span style={{ fontSize: 22, color: open === i ? "var(--accent)" : "var(--muted)", flexShrink: 0, fontWeight: 300 }}>{open === i ? "−" : "+"}</span>
              </button>
              {open === i && (
                <div style={{ padding: "4px 22px 24px", borderTop: "1px solid var(--border)" }}>
                  <div style={{ marginTop: 18 }}>
                    <AnswerRenderer text={item.a} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}