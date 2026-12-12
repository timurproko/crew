import assert from 'node:assert/strict';
import { evaluateRequiredCi } from './required-ci.mjs';

// No GitHub, Core, agent installation or credentials are used by these fixtures.
export function requiredCiTests() {
  const head = 'a'.repeat(40);
  function fixture(patch = {}) {
    const check = { id: 20, head_sha: head, name: 'suite', app: { id: 42 }, status: 'completed', conclusion: 'success', html_url: 'https://checks/20' };
    const node = c => ({ __typename: 'CheckRun', databaseId: c.id, name: c.name, status: c.status.toUpperCase(), conclusion: c.conclusion?.toUpperCase() ?? null, isRequired: true, checkSuite: { app: { databaseId: c.app.id } } });
    const s = { classic: { requiresStatusChecks: true, requiredStatusChecks: [{ context: 'suite', app: { databaseId: 42 } }] }, rules: [], checks: [check], statuses: [], nodes: [node(check)], ...patch };
    const context = { repository: 'owner/repo', number: 1, pr: { head: { sha: head }, base: { ref: 'main' } },
      graph: () => ({ data: { repository: { nameWithOwner: 'owner/repo', ref: { branchProtectionRule: s.classic }, pullRequest: { headRefOid: s.graphHead ?? head, baseRefName: 'main', commits: { nodes: [{ commit: { oid: head, statusCheckRollup: s.empty ? null : { contexts: { pageInfo: { hasNextPage: !!s.incomplete }, nodes: s.nodes } } } }] } } } } }),
      get: endpoint => { if (s.denied) throw Error('denied'); return endpoint.startsWith('rules/') ? s.rules : endpoint.includes('check-runs') ? { check_runs: s.checks } : s.statuses; },
      revalidate: () => { if (s.moved) throw Error('head changed'); } };
    return { s, node, run: () => evaluateRequiredCi(context) };
  }
  assert.equal(fixture().run().state, 'green');
  const optional = fixture(); optional.s.checks.push({ ...optional.s.checks[0], id: 21, name: 'optional', conclusion: 'failure' });
  assert.equal(optional.run().state, 'green');
  for (const conclusion of ['skipped', 'neutral']) {
    const f = fixture(); f.s.checks[0].conclusion = conclusion; f.s.nodes = [f.node(f.s.checks[0])]; assert.equal(f.run().state, 'green');
  }
  const rerun = fixture(); rerun.s.checks.push({ ...rerun.s.checks[0], id: 25, status: 'in_progress', conclusion: null }); rerun.s.nodes = [rerun.node(rerun.s.checks[1])];
  assert.equal(rerun.run().state, 'pending');
  rerun.s.checks[1].status = 'completed'; rerun.s.checks[1].conclusion = 'failure'; rerun.s.nodes = [rerun.node(rerun.s.checks[1])];
  assert.equal(rerun.run().state, 'failed'); assert.equal(rerun.run().failed[0].id, 25);
  rerun.s.nodes = [rerun.node(rerun.s.checks[0])]; assert.equal(rerun.run().state, 'unavailable', 'stale convenient attempt cannot pass');
  const producer = fixture(); producer.s.checks[0].app.id = 99; producer.s.nodes = [producer.node(producer.s.checks[0])];
  assert.equal(producer.run().state, 'unavailable');
  const duplicate = fixture(); duplicate.s.checks.push({ ...duplicate.s.checks[0], id: 22, app: { id: 99 }, conclusion: 'failure' });
  duplicate.s.nodes.push({ ...duplicate.node(duplicate.s.checks[1]), isRequired: false }); assert.equal(duplicate.run().state, 'green');
  const rule = fixture({ classic: null, rules: [{ type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'suite', integration_id: 42 }] } }] });
  assert.equal(rule.run().state, 'green');
  for (const patch of [{ denied: true }, { incomplete: true }, { graphHead: 'b'.repeat(40) }, { moved: true }, { empty: true }, { classic: undefined }, { rules: Array(100).fill({ type: 'required_status_checks', parameters: { required_status_checks: [] } }) }, { rules: [{ type: 'workflows' }] }]) assert.equal(fixture(patch).run().state, 'unavailable', JSON.stringify(patch));
  assert.equal(fixture({ classic: null, nodes: [], checks: [], empty: true }).run().state, 'none');
  assert.equal(fixture({ classic: null }).run().state, 'unavailable', 'requiredness conflicts with apparent empty policy');
  assert.equal(fixture({ nodes: [], checks: [] }).run().state, 'pending');
  const status = fixture({ classic: { requiresStatusChecks: true, requiredStatusChecks: [{ context: 'legacy', app: null }] }, checks: [],
    statuses: [{ id: 5, context: 'legacy', state: 'success', sha: head }, { id: 8, context: 'legacy', state: 'pending', sha: head }],
    nodes: [{ __typename: 'StatusContext', context: 'legacy', state: 'PENDING', isRequired: true }] });
  assert.equal(status.run().state, 'pending');
  status.s.statuses[1].state = 'error'; status.s.nodes[0].state = 'ERROR'; assert.equal(status.run().state, 'failed');
  status.s.classic.requiredStatusChecks[0].app = { databaseId: 42 }; assert.equal(status.run().state, 'unavailable', 'status cannot satisfy a bound app');
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('/required-ci.test.mjs')) { requiredCiTests(); console.log('ok - required-ci'); }
