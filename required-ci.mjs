// Read-only, bounded effective-policy evidence. The caller supplies one shared
// request deadline and the project's credentials; no labels or policy writes here.
const fail = reason => { throw Error(reason); };
const array = (value, label) => Array.isArray(value) ? value : fail(`${label} unreadable`);
const id = value => Number.isSafeInteger(value) && value > 0;
export function requiredCiQuery(context) {
  const [owner, name] = context.repository.split('/');
  return `query { repository(owner:${JSON.stringify(owner)},name:${JSON.stringify(name)}) {
    nameWithOwner ref(qualifiedName:${JSON.stringify(`refs/heads/${context.pr.base.ref}`)}) {
      name branchProtectionRule { requiresStatusChecks requiredStatusChecks { context app { databaseId } } }
    }
    pullRequest(number:${context.number}) { headRefOid baseRefName commits(last:1) { nodes { commit { oid
      statusCheckRollup { contexts(first:100) { pageInfo { hasNextPage } nodes {
        __typename ... on CheckRun { databaseId name status conclusion isRequired(pullRequestNumber:${context.number}) checkSuite { app { databaseId } } }
        ... on StatusContext { context state isRequired(pullRequestNumber:${context.number}) }
      } } }
    } } } }
  } }`;
}
export function evaluateRequiredCi(context) {
  const head = context.pr.head.sha;
  try {
    if (!context.pr.base?.ref) fail('base branch unavailable');
    const response = context.graph(requiredCiQuery(context));
    if (response.errors?.length) fail('required-check GraphQL evidence unavailable');
    const repo = response.data?.repository, pr = repo?.pullRequest;
    if (repo?.nameWithOwner?.toLowerCase() !== context.repository.toLowerCase() || !repo.ref
        || pr?.headRefOid !== head || pr.baseRefName !== context.pr.base.ref) fail('required-check policy/head identity mismatch');
    const requirements = [];
    const add = (name, app) => {
      if (typeof name !== 'string' || !name || app !== null && app !== -1 && !id(app)) fail('required producer or context unreadable');
      const producer = app === -1 ? null : app;
      if (!requirements.some(r => r.name === name && r.app === producer)) requirements.push({ name, app: producer });
    };
    const classic = repo.ref.branchProtectionRule;
    if (classic !== null) {
      if (typeof classic?.requiresStatusChecks !== 'boolean') fail('classic requirements unreadable');
      if (classic.requiresStatusChecks) for (const r of array(classic.requiredStatusChecks, 'classic required checks')) {
        add(r.context, r.app === null ? null : r.app?.databaseId);
      }
    }
    let complete = false;
    for (let page = 1; page <= 5; page++) {
      const rules = array(context.get(`rules/branches/${encodeURIComponent(context.pr.base.ref)}?per_page=100&page=${page}`), 'effective branch rules');
      for (const rule of rules) {
        if (typeof rule?.type !== 'string') fail('effective rule unreadable');
        if (rule.type === 'required_status_checks') for (const check of array(rule.parameters?.required_status_checks, 'ruleset required checks')) {
          // GitHub omits this optional binding for any-source requirements.
          add(check.context, check.integration_id ?? null);
        }
        // Workflow rules require separate workflow identity evidence. Never mistake
        // their absence in status-check requirements for a proven empty policy.
        if (rule.type === 'workflows') fail('required workflow policy unavailable');
      }
      if (rules.length < 100) { complete = true; break; }
    }
    if (!complete) fail('effective rules pagination incomplete');
    const commit = pr.commits?.nodes?.[0]?.commit;
    if (pr.commits?.nodes?.length !== 1 || commit?.oid !== head) fail('required-check commit identity mismatch');
    const rollup = commit.statusCheckRollup?.contexts;
    if (rollup && rollup.pageInfo?.hasNextPage !== false) fail('required-check rollup pagination incomplete');
    const nodes = rollup ? array(rollup.nodes, 'required-check rollup') : [];
    if (nodes.some(n => !['CheckRun', 'StatusContext'].includes(n?.__typename) || typeof n.isRequired !== 'boolean')) fail('requiredness unavailable');
    if (!requirements.length) {
      if (nodes.some(n => n.isRequired)) fail('effective policy and requiredness disagree');
      context.revalidate();
      return { head, state: 'none', rows: [], failed: [] };
    }
    if (!rollup) fail('required-check rollup empty');
    const checks = [], statuses = [];
    for (const kind of ['check-runs', 'statuses']) {
      let complete = false;
      for (let page = 1; page <= 5; page++) {
        const result = context.get(`commits/${head}/${kind}?${kind === 'check-runs' ? 'filter=all&' : ''}per_page=100&page=${page}`);
        const items = array(kind === 'check-runs' ? result?.check_runs : result, kind);
        (kind === 'check-runs' ? checks : statuses).push(...items);
        if (items.length < 100) { complete = true; break; }
      }
      if (!complete) fail(`${kind} pagination incomplete`);
    }
    // IDs identify successive check-run/status creations. A rerun of an existing
    // run changes its state in place; GraphQL must agree with that latest snapshot.
    const latest = new Map();
    for (const row of checks) {
      if (!id(row.id) || row.head_sha !== head || typeof row.name !== 'string' || !id(row.app?.id)) fail('check producer/head/attempt unverified');
      const key = `check:${row.app.id}:${row.name}`;
      if (!latest.has(key) || latest.get(key).id < row.id) latest.set(key, row);
    }
    for (const row of statuses) {
      if (!id(row.id) || row.sha && row.sha !== head || typeof row.context !== 'string') fail('status head/attempt unverified');
      const key = `status:${row.context}`;
      if (!latest.has(key) || latest.get(key).id < row.id) latest.set(key, row);
    }
    // A rollup retains older isRequired runs after a same-head replacement.
    // Normalize by check name AND producer before comparing attempts, not by
    // conclusion or array order. A historical required node cannot authorize a
    // newer optional run; the selected current node must itself be required.
    const currentChecks = new Map(), requiredKeys = new Set();
    const requiredNodes = nodes.filter(n => n.__typename === 'StatusContext' && n.isRequired);
    for (const node of nodes.filter(n => n.__typename === 'CheckRun')) {
      const app = node.checkSuite?.app?.databaseId;
      if (!id(app) || !id(node.databaseId) || typeof node.name !== 'string') {
        if (node.isRequired) fail('required producer/attempt unverified');
        continue;
      }
      const key = `check:${app}:${node.name}`, previous = currentChecks.get(key);
      if (node.isRequired) requiredKeys.add(key);
      if (previous?.databaseId === node.databaseId && (previous.status !== node.status || previous.conclusion !== node.conclusion || previous.isRequired !== node.isRequired)) fail('conflicting required attempt evidence');
      if (!previous || previous.databaseId < node.databaseId) currentChecks.set(key, node);
    }
    for (const key of requiredKeys) {
      const node = currentChecks.get(key);
      if (!node.isRequired) fail('current attempt requiredness unverified');
      requiredNodes.push(node);
    }
    // Concurrency cancels an older workflow run before its successor has created
    // every job, so a cancelled check can still be the newest of its name.
    let runs;
    const superseded = check => {
      if (!runs) {
        const found = [];
        let complete = false;
        for (let page = 1; page <= 5; page++) {
          const items = array(context.get(`actions/runs?head_sha=${head}&per_page=100&page=${page}`)?.workflow_runs, 'workflow runs');
          found.push(...items);
          if (items.length < 100) { complete = true; break; }
        }
        if (!complete) fail('workflow runs pagination incomplete');
        runs = found;
      }
      const own = runs.find(r => id(r.check_suite_id) && r.check_suite_id === check.check_suite?.id);
      return !!own && runs.some(r => r.workflow_id === own.workflow_id && r.event === own.event && r.id > own.id && r.status !== 'completed');
    };
    const rows = [], covered = new Set();
    for (const node of requiredNodes) {
      const check = node.__typename === 'CheckRun', name = check ? node.name : node.context;
      const app = check ? node.checkSuite?.app?.databaseId : null;
      if (check && !id(app)) fail('required producer unverified');
      const matches = requirements.map((r, i) => r.name === name && (r.app === null || r.app === app) ? i : -1).filter(i => i >= 0);
      if (!matches.length) fail('requiredness and producer policy disagree');
      matches.forEach(i => covered.add(i));
      const current = latest.get(check ? `check:${app}:${name}` : `status:${name}`);
      if (!current || check && (node.databaseId !== current.id || node.status.toLowerCase() !== current.status || (node.conclusion?.toLowerCase() ?? null) !== current.conclusion)
          || !check && node.state?.toLowerCase() !== current.state) fail('required attempt mismatch');
      const value = check ? current.conclusion : current.state;
      const state = check && current.status !== 'completed' || !check && value === 'pending' || check && value === 'cancelled' && superseded(current) ? 'pending'
        : (check ? ['success', 'skipped', 'neutral'] : ['success']).includes(value) ? 'green'
        : (check ? ['failure', 'cancelled', 'timed_out', 'action_required', 'startup_failure', 'stale'] : ['failure', 'error']).includes(value) ? 'failed' : fail('required result unreadable');
      rows.push({ name, app, id: current.id, state, link: check ? current.html_url : current.target_url });
    }
    // Missing required contexts are pending, not optional successes or an empty
    // green claim. Unknown/mismatched attempts above remain unavailable.
    for (let i = 0; i < requirements.length; i++) if (!covered.has(i)) rows.push({ ...requirements[i], state: 'pending', link: null });
    rows.sort((a, b) => a.name.localeCompare(b.name) || (a.app ?? 0) - (b.app ?? 0));
    context.revalidate();
    return { head, state: rows.some(r => r.state === 'pending') ? 'pending' : rows.some(r => r.state === 'failed') ? 'failed' : 'green', rows, failed: rows.filter(r => r.state === 'failed') };
  } catch (error) { return { head, state: 'unavailable', reason: error.message, rows: [], failed: [] }; }
}
