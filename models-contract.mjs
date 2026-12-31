// The Models desktop boundary. Only explicitly projected settings cross it;
// the private dispatch document and the native launch argv stay on this machine.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const VERSION = 1, LIMIT = 256 * 1024;
const HARNESS = ['a1', 'pi', 'claude'];
// Coordinator-only CLIs. Workers stay on HARNESS; these are listed and judged from
// what each CLI itself reports, never from a curated model set.
export const COORDINATOR_ONLY = ['codex', 'opencode', 'copilot'];
const COORDINATOR = [...HARNESS, ...COORDINATOR_ONLY];
const LEVEL = ['hard', 'simple', 'on-demand'];
const ROLES = ['scout', 'ship', 'review', 'fix'];
const EFFORT = ['auto', 'off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
export const DISPATCH_WORD = /^[A-Za-z0-9][A-Za-z0-9._@+:/-]{0,119}$/;
const WORD = DISPATCH_WORD;
const PROVIDER = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;
const LOGIN = /^[A-Za-z0-9._@+-]{1,100}$/;
const EMAIL = /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const REF = /^acct_[a-f0-9]{64}$/;
const REV = /^[a-f0-9]{64}$/;
const BACKUP = /^[a-f0-9-]{36}-[a-f0-9]{64}$/;
const WINDOWS = process.platform === 'win32';
const iso = () => new Date().toISOString();
const slash = p => p.replace(/\\/g, '/');
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const own = (value, key) => value && Object.hasOwn(value, key) ? value[key] : undefined;
const entries = value => Object.entries(value ?? {});
const list = value => value == null ? [] : Array.isArray(value) ? value : [value];
const wrapped = value => object(value) && Object.hasOwn(value, 'profiles');
const rowsOf = value => list(wrapped(value) ? value.profiles : value);
const projectList = value => !object(value) || wrapped(value) || Object.hasOwn(value, 'harness') || Object.hasOwn(value, 'agent');
const valid = (pattern, value) => typeof value === 'string' && pattern.test(value);
const sameAccount = (a, b) => a?.toLowerCase() === b?.toLowerCase();

class ModelError extends Error {
  constructor(reason, message, exitCode = 2, action) { super(message); Object.assign(this, { reason, exitCode, action }); }
}
const fail = (...args) => { throw new ModelError(...args); };
const invalid = (message = 'Use the documented typed model-policy fields.') => fail('invalid-change', message);
function shape(value, keys) {
  if (!object(value) || Object.keys(value).some(key => !keys.includes(key))) invalid();
}
function options(args, valued, switches = []) {
  const out = Object.create(null);
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (own(out, flag) !== undefined || ![...valued, ...switches].includes(flag)) fail('invalid-arguments', 'Unknown or repeated option; see crew help.');
    if (switches.includes(flag)) out[flag] = true;
    else if (!args[i + 1] || args[i + 1].startsWith('--')) fail('invalid-arguments', 'An option value is missing; see crew help.');
    else out[flag] = args[++i];
  }
  return out;
}
function json(value) {
  const text = JSON.stringify(value);
  if (Buffer.byteLength(text) > LIMIT) fail('limit-exceeded', 'The model-policy response exceeds its byte limit.');
  console.log(text);
}
function reportError(error, machine) {
  const code = error.reason ?? 'io-error', message = error.reason ? error.message : 'Could not read or update local model settings.';
  const problem = { code, message, ...(error.action ? { action: error.action } : {}), ...(error.backup ? { backup: error.backup } : {}) };
  process.exitCode = error.exitCode ?? 4;
  if (machine) json({ version: VERSION, ok: false, error: problem });
  else console.error(`${code}: ${message}`);
}

// The references are stable for this home, not login credentials or cross-machine IDs.
// A ref resolves only through local policy/inventory, never by decoding caller text.
function accountTable(h, raw, inventory = []) {
  const accounts = new Map(), ref = value => `acct_${createHash('sha256').update(JSON.stringify([h.dir, h.config.tag, value.toLowerCase()])).digest('hex')}`;
  const add = (value, source, status, observedAt = null) => {
    if (!valid(LOGIN, value) || value.startsWith('-')) return;
    const key = ref(value);
    if (!accounts.has(key)) accounts.set(key, { value, source, status, observedAt });
    else if (['switcher', 'local-inventory'].includes(source)) accounts.get(key).status = 'unknown';
  };
  for (const row of inventory) add(row.account, row.source, row.status, row.observedAt);
  for (const name of Object.keys(raw.coordinators ?? {})) add(name, 'policy', 'unknown');
  for (const item of workerRows(raw)) if (item.account != null) add(String(item.account), 'policy', 'unknown');
  for (const c of [raw.coordinatorLaunch?.preferred, ...(raw.coordinatorLaunch?.backups ?? [])]) if (c?.accountRef !== 'auto') add(c?.accountRef, 'policy', 'unknown');
  const redact = text => typeof text === 'string' ? text
    .replace(/[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, '[private]')
    .replace(/[A-Za-z0-9._+@-]+/g, word => accounts.has(ref(word)) || accounts.has(ref(word.replace(/\.+$/, ''))) ? '[private]' : word) : text;
  const ids = [...accounts.values()].map(({ value }) => value.toLowerCase());
  const modelText = (text, model) => {
    if (typeof text !== 'string' || compatible.has(modelKey(typeof model === 'string' ? plainModel(model, text) : model))) return text;
    const lower = text.toLowerCase();
    return ids.some(id => lower.includes(id)) || redact(text) !== text ? '[private]' : text;
  };
  return { ref, accounts, redact, modelText, resolve(value, coordinator = false) {
    const found = valid(REF, value) && accounts.get(value);
    if (!found || (coordinator && !valid(EMAIL, found.value))) fail('unknown-account-ref', 'Choose a saved login from the catalog for this home.');
    return found.value;
  } };
}
function* workerRows(raw) {
  function* lists(scope) {
    yield* rowsOf(scope.default);
    for (const [, value] of entries(scope.roles)) yield* rowsOf(value);
    for (const [, value] of entries(scope.projects)) {
      if (projectList(value)) yield* rowsOf(value);
      else {
        yield* rowsOf(value.default);
        for (const [, byRole] of entries(value.roles)) yield* rowsOf(byRole);
      }
    }
  }
  for (const s of [raw, ...Object.values(raw.coordinators ?? {})]) {
    yield* lists(s);
    for (const r of s.rules ?? []) yield* rowsOf(r.use);
    for (const level of Object.values(s.levels ?? {})) yield* lists(level);
  }
}

function launchView(choice, table) {
  if (!choice || choice === 'auto') return choice ?? null;
  return { harness: choice.harness, provider: table.modelText(choice.provider, choice) ?? null, model: table.modelText(choice.model, choice),
    accountRef: choice.accountRef === 'auto' ? 'auto' : choice.accountRef ? table.ref(choice.accountRef) : null };
}
function policyView(raw, table, cleanProfile) {
  const text = table.redact;
  const asList = value => value == null ? null : { effort: text(wrapped(value) ? value.effort ?? 'auto' : 'auto'), profiles: rowsOf(value).map(value => {
    const p = cleanProfile(value);
    return { harness: p.harness, model: table.modelText(p.model, p.harness) ?? null, effort: text(p.effort) ?? 'auto', floor: p.floor ?? null,
      quotaFamily: text(p.family) ?? null, accountRef: p.account ? table.ref(p.account) : null };
  }) };
  const roles = value => Object.fromEntries(entries(value).map(([key, val]) => [key, asList(val)]));
  const lists = scope => ({ default: asList(scope.default), roles: roles(scope.roles), projects: Object.fromEntries(entries(scope.projects).map(([key, value]) =>
    [key, projectList(value) ? { default: asList(value), roles: {} } : { default: asList(value.default), roles: roles(value.roles) }])) });
  const scope = value => ({ ...lists(value), sharedQuota: value.shared_quota ?? null,
    levels: Object.fromEntries(entries(value.levels).map(([key, level]) => [key, lists(level)])),
    rules: (value.rules ?? []).map((r, i) => ({ number: i + 1, when: text(r.when ?? ''), why: text(r.why ?? ''), use: asList(r.use) })) });
  const launch = raw.coordinatorLaunch;
  return { global: scope(raw), coordinators: entries(raw.coordinators).map(([key, value]) => ({ accountRef: table.ref(key), ...scope(value) })),
    coordinatorLaunch: launch ? { preferred: launchView(launch.preferred, table), effort: launch.effort ?? 'auto', backups: (launch.backups ?? []).map(c => launchView(c, table)) } : null };
}

// Keep exact number lexemes when patching known fields. The companion parse is
// only an index of numeric tokens on the already-validated tree; JSON.parse
// remains the grammar authority and the shared validator checks both versions.
function losslessWriter(document, raw) {
  const prefix = `crew-number-${randomUUID()}-`, numbers = [], original = new WeakMap();
  const mark = value => `${prefix}${numbers.push(value) - 1}`;
  if (document) {
    const tokens = JSON.parse(document.text.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g, token => token[0] === '"' ? token : JSON.stringify(mark(token))));
    const stack = [[raw, tokens]];
    while (stack.length) {
      const [value, index] = stack.pop(), ownTokens = new Map();
      for (const [k, child] of entries(value)) {
        if (typeof index[k] === 'string' && index[k].startsWith(prefix)) ownTokens.set(k, { value: child, token: index[k] });
        else if (child && typeof child === 'object') stack.push([child, index[k]]);
      }
      if (ownTokens.size) original.set(value, ownTokens);
    }
  }
  return () => Buffer.from(`${JSON.stringify(raw, function (k, value) {
    const token = original.get(this)?.get(k);
    return token && Object.is(token.value, value) ? token.token : value;
  }, 2).replace(new RegExp(`"${prefix}(\\d+)"`, 'g'), (_, i) => numbers[i])}\n`);
}

function editPolicy(document, changes, table, deps) {
  if (!Array.isArray(changes) || changes.length === 0 || changes.length > 128) invalid('Supply between 1 and 128 typed changes.');
  if (changes.length === 1 && changes[0]?.op === 'convert') {
    shape(changes[0], ['op']);
    if (!document || document.modern) fail('not-legacy', 'Only an existing legacy policy can be converted.');
    return deps.convert(document);
  }
  const raw = document?.raw ?? {}, write = losslessWriter(document, raw);
  raw.policyVersion = 1;
  const ensure = (value, key) => {
    if (!object(own(value, key))) Object.defineProperty(value, key, { value: {}, writable: true, enumerable: true, configurable: true });
    return value[key];
  };
  const selectScope = ref => {
    if (ref == null) return raw;
    const login = table.resolve(ref, true), key = Object.keys(raw.coordinators ?? {}).find(k => sameAccount(k, login));
    if (!key) invalid('Create the coordinator override before editing it.');
    return raw.coordinators[key];
  };
  const safeWord = value => valid(WORD, value) && table.redact(value) === value;
  const safeModel = (value, model) => valid(WORD, value) && table.modelText(value, model) === value;
  function editList(value, old) {
    shape(value, ['effort', 'profiles']);
    if (!Array.isArray(value.profiles) || value.profiles.length > 128) invalid('A list needs a profiles array of at most 128 rows.');
    if (value.effort !== undefined && !safeWord(value.effort)) invalid('Invalid list effort.');
    const byKey = new Map(), extras = new Set();
    const keyOf = p => JSON.stringify([p.harness, p.model ?? null, p.account?.toLowerCase() ?? null]);
    for (const row of rowsOf(old)) {
      const key = keyOf(deps.cleanProfile(row));
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(row);
    }
    const profiles = value.profiles.map(p => {
      shape(p, ['harness', 'model', 'effort', 'accountRef', 'floor', 'quotaFamily']);
      if (!HARNESS.includes(p.harness) || p.accountRef != null && p.harness !== 'claude' || p.model != null && !safeModel(p.model, p.harness) || ['effort', 'quotaFamily'].some(k => p[k] != null && !safeWord(p[k])) ||
          p.floor != null && (!Number.isFinite(p.floor) || p.floor < 0 || p.floor > 100)) invalid('Invalid worker profile.');
      const next = { harness: p.harness, ...(p.model != null ? { model: p.model } : {}), ...(p.effort && p.effort !== 'auto' ? { effort: p.effort } : {}),
        ...(p.accountRef != null ? { account: table.resolve(p.accountRef) } : {}), ...(p.quotaFamily != null ? { provider: p.quotaFamily } : {}), ...(p.floor != null ? { floor: p.floor } : {}) };
      const key = keyOf(next), candidates = byKey.get(key);
      if (extras.has(key) && !candidates?.length) invalid('This harness, model and account are already in the list.');
      extras.add(key);
      const previous = candidates?.shift();
      if (!object(previous)) return next;
      for (const field of ['harness', 'agent', 'model', 'effort', 'floor', 'account', 'family', 'provider']) delete previous[field];
      return Object.assign(previous, next);
    });
    const result = wrapped(old) ? old : {};
    result.profiles = profiles;
    if (value.effort && value.effort !== 'auto') result.effort = value.effort;
    else delete result.effort;
    return result;
  }
  function choice(value, previous, preferred) {
    if (preferred && value === 'auto') return value;
    shape(value, ['harness', 'provider', 'model', 'accountRef']);
    if (!COORDINATOR.includes(value.harness) || !safeModel(value.model, value)) invalid('Invalid coordinator harness or model.');
    const out = object(previous) ? previous : {};
    for (const key of ['harness', 'provider', 'model', 'accountRef']) delete out[key];
    Object.assign(out, { harness: value.harness, model: value.model });
    if (value.harness === 'claude') {
      if (value.provider != null) invalid('Claude uses an implicit provider.');
      if (value.accountRef == null || value.accountRef === 'auto') fail(PICK_CLAUDE.code, PICK_CLAUDE.message, 2, PICK_CLAUDE.action);
      out.accountRef = table.resolve(value.accountRef, true);
    } else {
      if (!valid(PROVIDER, value.provider) || !safeModel(value.provider, value) || value.accountRef != null) invalid('A1 and Pi use the provider login, not an account pin.');
      out.provider = value.provider;
    }
    return out;
  }
  for (const op of changes) {
    if (!object(op)) invalid();
    switch (op.op) {
      case 'set-list': {
        shape(op, ['op', 'scope', 'list']);
        const at = op.scope ?? {};
        shape(at, ['coordinatorRef', 'level', 'project', 'role']);
        if (at.level != null && !LEVEL.includes(at.level) || at.role != null && !ROLES.includes(at.role) ||
            at.project != null && (typeof at.project !== 'string' || (at.project !== 'crew:self' && deps.projectNameError(at.project)))) invalid('Invalid worker scope.');
        const trail = [], down = (parent, key) => { trail.push([parent, key]); return ensure(parent, key); };
        let parent = selectScope(at.coordinatorRef);
        if (at.level != null) parent = down(down(parent, 'levels'), at.level);
        if (at.project != null) {
          const projects = down(parent, 'projects'), previous = own(projects, at.project);
          if (previous !== undefined && projectList(previous)) projects[at.project] = { default: previous };
          parent = down(projects, at.project);
        }
        if (at.role != null) parent = down(parent, 'roles');
        const key = at.role ?? 'default';
        if (op.list === null) {
          delete parent[key];
          for (const [container, k] of trail.reverse()) if (Object.keys(container[k]).length === 0) delete container[k];
        }
        else {
          parent[key] = editList(op.list, own(parent, key));
          if (at.level == null && at.project == null && at.role == null && !parent[key].profiles.length) invalid('A configured Normal default needs at least one profile.');
        }
        break;
      }
      case 'set-rule': {
        shape(op, ['op', 'coordinatorRef', 'number', 'rule']);
        const scope = selectScope(op.coordinatorRef), rules = scope.rules ??= [];
        if (!Number.isInteger(op.number) || op.number < 1 || op.number > rules.length + 1) invalid('Use an existing rule number or append the next one.');
        if (op.rule === null) {
          if (op.number !== rules.length) invalid('Only the last rule can be removed without renumbering.');
          rules.pop(); break;
        }
        shape(op.rule, ['when', 'why', 'use']);
        const rule = rules[op.number - 1] ?? {};
        for (const k of ['when', 'why']) if (Object.hasOwn(op.rule, k)) {
          const s = op.rule[k];
          if (typeof s !== 'string' || s.length > 4000 || (k === 'when' && !s.trim())) invalid('Supply a rule description of at most 4000 characters.');
          if (s !== table.redact(rule[k])) rule[k] = s;
        }
        if (op.rule.use !== undefined) rule.use = editList(op.rule.use, rule.use);
        if (!rowsOf(rule.use).length || typeof rule.when !== 'string' || !rule.when.trim()) invalid('A rule needs a description and a nonempty list.');
        rules[op.number - 1] = rule;
        break;
      }
      case 'create-coordinator': case 'remove-coordinator': {
        shape(op, op.op === 'create-coordinator' ? ['op', 'accountRef', 'default'] : ['op', 'accountRef']);
        const login = table.resolve(op.accountRef, true), map = ensure(raw, 'coordinators');
        const existing = Object.keys(map).find(k => sameAccount(login, k));
        if (op.op === 'remove-coordinator') { if (existing) delete map[existing]; }
        else {
          if (existing) invalid('This coordinator override already exists.');
          map[login] = { default: editList(op.default) };
          if (!map[login].default.profiles.length) invalid('A coordinator override needs a nonempty default.');
        }
        break;
      }
      case 'set-shared-quota': {
        shape(op, ['op', 'coordinatorRef', 'value']);
        const scope = selectScope(op.coordinatorRef);
        if (op.value === null) delete scope.shared_quota;
        else if (typeof op.value === 'boolean') scope.shared_quota = op.value;
        else invalid('Shared quota must be a boolean or null.');
        break;
      }
      case 'set-coordinator-launch': {
        shape(op, ['op', 'value']);
        if (op.value === null) { delete raw.coordinatorLaunch; break; }
        shape(op.value, ['preferred', 'effort', 'backups']);
        const { preferred, backups = [], effort = 'auto' } = op.value;
        if (!Array.isArray(backups) || backups.length > 32 || !EFFORT.includes(effort)) invalid('Invalid coordinator effort or backup order.');
        if (preferred === 'auto' && !backups.length) invalid('Auto needs at least one approved choice.');
        const old = raw.coordinatorLaunch ?? {};
        // Match metadata to the same tuple across reorders, never to its position.
        const identity = c => JSON.stringify([c.harness, c.provider ?? null, c.model, c.accountRef ?? null]);
        const previous = new Map((old.backups ?? []).map(c => [identity(launchView(c, table)), c]));
        const kept = new Set(previous.keys()), chosen = object(old.preferred) ? identity(launchView(old.preferred, table)) : null;
        const unchanged = object(preferred) && identity(preferred) === chosen && (old.effort ?? 'auto') === effort;
        if (chosen) kept.add(chosen);
        old.preferred = choice(preferred, old.preferred, true);
        old.backups = backups.map(c => choice(c, object(c) ? previous.get(identity(c)) : null, false));
        for (const c of [...(unchanged ? [] : [preferred]), ...backups.filter(c => !kept.has(identity(c)))]) {
          if (!COORDINATOR_ONLY.includes(c?.harness)) continue;
          const reason = deps.judge(c, effort);
          if (reason) fail('unsupported-coordinator', `${c.harness} cannot run this choice: ${REASONS[reason]}`, 2, 'edit-choices');
        }
        old.effort = effort;
        raw.coordinatorLaunch = old;
        break;
      }
      default: invalid('Unknown model-policy operation.');
    }
  }
  return write();
}

export function createModelCommands(base) {
  // Probes are read-only CLI calls; one command asks each CLI at most once.
  const probes = new Map();
  const probe = harness => {
    if (!probes.has(harness)) probes.set(harness, probeCoordinator(harness, base));
    return probes.get(harness);
  };
  const deps = { ...base, probe };
  const requireHome = target => deps.home(target);
  function readPolicy(h, backup = null) {
    const source = backup ? deps.backupSource(h, backup) : deps.source(h);
    return { ...source, document: source.revision === null ? null : validate(source.bytes, h) };
  }
  function validate(bytes, h) {
    try { return deps.validate(bytes, h); }
    catch (error) {
      const newer = /policyVersion is unsupported/.test(error.message);
      fail(newer ? 'unsupported-policy' : 'invalid-policy', newer ? 'This model policy needs a newer Crew version.' : 'The model policy is invalid or ambiguous; inspect it locally before retrying.');
    }
  }
  const view = (h, state, table) => ({ revision: state.revision, policyVersion: state.document ? state.document.modern ? 1 : 'legacy' : 'missing',
    policy: policyView(state.document?.raw ?? {}, table, deps.cleanProfile), projects: [...Object.keys(h.config.projects).filter(name => !deps.projectNameError(name)), 'crew:self'] });
  function input(file) {
    try { return deps.input(file); }
    catch (error) { if (error.reason) throw error; fail('invalid-input', 'Supply a bounded UTF-8 JSON request file or use - for stdin.'); }
  }
  const respond = payload => json({ version: VERSION, ok: true, ...payload });
  const tableFor = (h, state) => accountTable(h, state.document?.raw ?? {}, deps.inventory());
  function dispatch(args) {
    try {
      const [verb, ...rest] = args;
      if (verb === '--capabilities' && rest.length === 1 && rest[0] === '--json') return respond({ capability: 'dispatch',
        actions: ['read', 'catalog', 'preview', 'apply', 'restore'], coordinator: ['inspect', 'plan', 'launch'], coordinatorHarnesses: COORDINATOR_ONLY, explicitHome: true, byteLimit: LIMIT });
      const editable = ['preview', 'apply', 'restore'].includes(verb), catalog = verb === 'catalog';
      if (!editable && !catalog && verb !== 'read') fail('invalid-arguments', 'Choose read, catalog, preview, apply or restore.');
      const opts = options(rest, ['--home', ...(editable ? ['--input'] : []), ...(catalog ? ['--evidence-file'] : []), ...(verb === 'read' ? ['--backup'] : [])], ['--json', ...(catalog ? ['--refresh'] : [])]);
      if (!opts['--json'] || editable && !opts['--input'] || opts['--evidence-file'] && !opts['--refresh']) fail('invalid-arguments', 'Use --json and the required inputs for this command.');
      const backup = opts['--backup'];
      if (backup !== undefined && !valid(BACKUP, backup)) fail('invalid-backup', 'Use a private backup ID returned for this home.');
      const h = requireHome(opts['--home']), state = readPolicy(h, backup);
      if (catalog) return respond(catalogView(h, state, tableFor(h, state), opts, deps, input));
      if (verb === 'read') return respond({ ...view(h, state, tableFor(h, state)), ...(backup ? { historical: true } : {}),
        ...(state.initial ? { recoveryBackup: state.initial.id } : {}) });
      const request = input(opts['--input']);
      shape(request, verb === 'restore' ? ['expect', 'backup'] : verb === 'preview' ? ['changes'] : ['expect', 'changes']);
      if (verb !== 'preview') {
        if (!(request.expect === null || valid(REV, request.expect))) fail('invalid-revision', 'Use the expected revision from read or preview (null for missing).');
        if (request.expect !== state.revision) fail('stale-revision', 'Stale dispatch revision; preview again. No file was replaced.');
      }
      if (verb === 'restore') {
        if (!valid(BACKUP, request.backup)) fail('invalid-backup', 'Use a private backup ID returned for this home.');
        return respond(deps.mutate(h, { expect: request.expect, restore: request.backup }));
      }
      const table = tableFor(h, state);
      deps.judge = (c, effort) => judge(c, effort, deps, h);
      const edit = document => {
        const bytes = editPolicy(document, request.changes, table, deps);
        if (bytes.length > LIMIT) fail('limit-exceeded', 'The resulting model policy is too large.');
        const target = validate(bytes, h);
        // A successful apply must remain readable through the same bounded API.
        if (Buffer.byteLength(JSON.stringify(view(h, { revision: state.revision, document: target }, table))) > LIMIT - 1024) fail('limit-exceeded', 'The resulting model policy view is too large.');
        return bytes;
      };
      // Validate before a new home needs a config directory or lock. Publication
      // still regenerates against the fresh, revision-checked source under lock.
      const target = validate(edit(state.document), h);
      if (verb === 'apply') {
        const result = deps.mutate(h, { expect: request.expect, transform: edit });
        // Keep the lists this choice was accepted against, so the next catalog agrees.
        if (probes.size) try {
          const cache = deps.catalogCache(h) ?? { models: {}, quota: [] };
          storeCoordinator(cache, Object.fromEntries(probes), launchChoices(target.raw), iso(), name => Boolean(deps.executable(name)));
          deps.saveCatalog(h, cache);
        } catch { /* The policy is saved; an unwritable snapshot only leaves the choice unknown. */ }
        return respond(result);
      }
      return respond({ ...view(h, { revision: state.revision, document: target }, table), changed: !state.bytes.equals(Buffer.from(target.text)) });
    } catch (error) { reportError(error, true); }
  }
  return { dispatch, coordinator: args => coordinatorCommand(args, { deps, requireHome, readPolicy, tableFor, respond }) };
}

const BUILTIN_AT = '2026-12-30T00:00:00.000Z';
const BUILTIN = [
  ...['opus', 'sonnet', 'haiku', 'fable', 'claude-opus-5-6', 'claude-opus-5-5', 'claude-sonnet-5-6', 'claude-haiku-5-5', 'claude-fable-5-2']
    .map(model => ({ harness: 'claude', provider: 'anthropic', model })),
  ...['a1', 'pi'].flatMap(harness => [
    ...['gpt-6.1-sol', 'gpt-6.1-terra', 'gpt-6.2-sol', 'gpt-6.3-astra'].map(model => ({ harness, provider: 'openai-codex', model })),
    { harness, provider: 'github-copilot', model: 'gpt-6.3-astra' },
  ]),
];
const modelKey = ({ harness, provider, model }) => JSON.stringify([harness, harness === 'claude' ? 'anthropic' : provider, model]);
const routeKey = c => JSON.stringify([modelKey(c), c.accountRef ?? null]);
const compatible = new Set(BUILTIN.map(modelKey));
const VALID_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const dateOf = text => valid(VALID_DATE, text) && Number.isFinite(Date.parse(text)) ? text : null;
const fresh = value => dateOf(value) && Date.now() - Date.parse(value) <= 120000 && Date.parse(value) <= Date.now() + 5000;
const noQuota = { status: 'unknown', remaining: null, observedAt: null, source: null };
const allowedEffort = harness => harness === 'claude' ? EFFORT.filter(e => !['off', 'minimal'].includes(e)) : EFFORT;
const plainModel = (harness, name) => {
  const split = name.indexOf('/');
  return { harness, provider: harness === 'claude' ? 'anthropic' : split > 0 ? name.slice(0, split) : null,
    model: harness !== 'claude' && split > 0 ? name.slice(split + 1) : name };
};

const COPILOT_EFFORT = EFFORT;
const CODEX_EFFORT = EFFORT.filter(e => !['off', 'minimal'].includes(e));
const COORDINATOR_EFFORT = { codex: CODEX_EFFORT, copilot: COPILOT_EFFORT, opencode: ['auto'] };
const NO_EFFORT = { opencode: 'OpenCode has no effort option for an interactive start.' };
const REASONS = {
  'missing-harness': 'it is not installed on this machine.',
  'signed-out': 'it is not signed in for this provider.',
  'model-not-listed': 'it does not list this model; refresh models.',
  'model-list-unavailable': 'its model list could not be read; refresh models.',
  'unsupported-effort': 'it cannot use this effort; choose one it lists, or Auto.',
};
const plain = text => text.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '');

// The whole list, never cut: verdicts need it. null means the CLI could not be read,
// an empty array that it listed nothing.
function coordinatorRows(harness, out) {
  const row = (provider, model, efforts = COORDINATOR_EFFORT[harness]) => ({ harness, provider, model, efforts });
  const rows = [];
  if (harness === 'codex') {
    let data;
    try { data = JSON.parse(out); } catch { return null; }
    if (!Array.isArray(data?.models)) return null;
    for (const m of data.models) {
      if (!object(m) || m.visibility === 'hide' || typeof m.slug !== 'string') continue;
      const reported = list(m.supported_reasoning_levels).map(level => level?.effort);
      rows.push(row('openai-codex', m.slug, reported.length ? CODEX_EFFORT.filter(e => e === 'auto' || reported.includes(e)) : CODEX_EFFORT));
    }
  } else if (harness === 'copilot') {
    let inside = false, found = false;
    for (const line of plain(out).split(/\r?\n/)) {
      const item = inside && /^\s*-\s*"([^"]+)"/.exec(line);
      if (item) rows.push(row('github-copilot', item[1]));
      else if (inside && line.trim()) break;
      else if (/^\s*`model`:/.test(line)) inside = found = true;
    }
    if (!found) return null;
  } else {
    for (const line of plain(out).split(/\r?\n/)) {
      const id = line.trim(), split = id.indexOf('/');
      // OpenCode calls the OpenAI login "openai"; Crew names that provider openai-codex.
      if (split > 0 && !/\s/.test(id)) rows.push(row(id.slice(0, split) === 'openai' ? 'openai-codex' : id.slice(0, split), id.slice(split + 1)));
    }
  }
  return rows.filter(c => valid(PROVIDER, c.provider) && valid(WORD, c.model));
}
// signedOut only on the CLI's own evidence.
function probeCoordinator(harness, deps) {
  if (!deps.executable(harness)) return { rows: null, signedOut: false };
  const args = { codex: ['debug', 'models'], copilot: ['help', 'config'], opencode: ['models', '--standalone'] }[harness];
  const listed = deps.toolOutput(harness, args);
  const rows = listed?.code === 0 ? coordinatorRows(harness, listed.stdout) : null;
  let signedOut = false;
  if (harness === 'codex') {
    const login = deps.toolOutput(harness, ['login', 'status']);
    signedOut = Boolean(login) && login.code !== 0 && /not logged in/i.test(`${login.stdout}\n${login.stderr}`);
  } else if (harness === 'copilot') signedOut = deps.copilotSignedOut();
  return { rows, signedOut };
}
// The snapshot keeps one string per model, efforts only where they differ from the CLI's.
const rowId = row => `${row.provider}/${row.model}`;
function cachedRows(harness, entry) {
  if (!Array.isArray(entry?.rows)) return null;
  return entry.rows.filter(id => typeof id === 'string' && id.indexOf('/') > 0).map(id => {
    const split = id.indexOf('/'), efforts = entry.efforts && own(entry.efforts, id);
    return { harness, provider: id.slice(0, split), model: id.slice(split + 1),
      efforts: list(efforts ?? COORDINATOR_EFFORT[harness]).filter(e => COORDINATOR_EFFORT[harness].includes(e)) };
  });
}
// Take from each queue in turn while the bytes last, so one long list cannot push out another.
function fill(queues, budget, cost, take) {
  for (let i = 0; queues.some(queue => i < queue.length); i++) {
    for (const queue of queues) {
      if (i >= queue.length) continue;
      const bytes = cost(queue[i]);
      if (bytes <= budget) { budget -= bytes; take(queue[i]); }
    }
  }
}
// Add the coordinator lists to the snapshot within what the rest of it leaves free.
// Saved choices go first; an entry that lost rows is marked and never proves absence.
function storeCoordinator(cache, found, saved, at, installed) {
  const before = object(cache.coordinator) ? cache.coordinator : {}, entries_ = {}, queues = [];
  for (const harness of COORDINATOR_ONLY) {
    const live = found[harness], old = before[harness], rows = live?.rows ?? cachedRows(harness, old);
    if (!installed(harness) || !live && !old) continue;
    const entry = { signedOut: live ? live.signedOut : old.signedOut === true };
    if (rows) {
      Object.assign(entry, { observedAt: live?.rows ? at : old.observedAt, rows: [], efforts: {} });
      if (!live?.rows && old.truncated) entry.truncated = true;
      const wanted = new Set(saved.filter(c => c.harness === harness).map(rowId));
      queues.push([...rows.filter(row => wanted.has(rowId(row))), ...rows.filter(row => !wanted.has(rowId(row)))].map(row => ({ entry, row })));
    }
    entries_[harness] = entry;
  }
  cache.coordinator = entries_;
  const size = () => Buffer.byteLength(JSON.stringify(cache, null, 2));
  if (size() > LIMIT - 1024) { delete cache.coordinator; return; }
  const total = queues.map(queue => [queue[0]?.entry, queue.length]);
  const special = row => row.efforts.join() !== COORDINATOR_EFFORT[row.harness].join();
  fill(queues, LIMIT - size() - 1024,
    ({ row }) => Buffer.byteLength(JSON.stringify(rowId(row))) + 12 + (special(row) ? Buffer.byteLength(JSON.stringify(rowId(row))) + 40 + row.efforts.length * 24 : 0),
    ({ entry, row }) => { entry.rows.push(rowId(row)); if (special(row)) entry.efforts[rowId(row)] = row.efforts; });
  for (const [entry, count] of total) if (entry && entry.rows.length < count) entry.truncated = true;
}
function judge(c, effort, deps, h) {
  if (!deps.executable(c.harness)) return 'missing-harness';
  const live = deps.probe(c.harness);
  if (live.signedOut) return 'signed-out';
  const entry = live.rows ? null : deps.catalogCache(h)?.coordinator?.[c.harness];
  const rows = live.rows ?? cachedRows(c.harness, entry);
  if (!rows) return 'model-list-unavailable';
  const match = rows.find(row => row.provider === c.provider && row.model === c.model)
    ?? (entry?.truncated ? { efforts: COORDINATOR_EFFORT[c.harness] } : null);
  // OpenCode lists only providers it can reach, so a missing provider is a missing login.
  if (!match) return c.harness === 'opencode' && !rows.some(row => row.provider === c.provider) ? 'signed-out' : 'model-not-listed';
  return list(match.efforts).includes(effort ?? 'auto') ? null : 'unsupported-effort';
}

// Only accepted model IDs reach the catalog; do not retain diagnostic, account,
// description or other extension metadata from these subprocesses.
function discoveredModels(harness, out) {
  if (harness === 'claude') {
    for (const line of out.split(/\r?\n/)) {
      let message;
      try { message = JSON.parse(line); } catch { continue; }
      const reply = message?.response, choices = reply?.response?.models;
      if (message?.type !== 'control_response' || reply?.subtype !== 'success' || reply.request_id !== 'crew-models' || !Array.isArray(choices)) continue;
      // `default` is a picker sentinel, not a model ID to save in policy.
      return choices.filter(row => valid(WORD, row?.value) && row.value !== 'default').slice(0, 384).map(row => plainModel(harness, row.value));
    }
    return [];
  }
  const lines = out.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').trim().split(/\r?\n/);
  const header = lines.findIndex(line => /^provider\s+model\s+context\s+max-out\s+thinking\s+images\s*$/i.test(line.trim()));
  const models = [];
  for (const line of lines.slice(header < 0 ? 0 : header + 1)) {
    const words = line.trim().split(/\s+/);
    if (header >= 0 && words.length === 6 && /^[\d.]+[kKmM]?$/.test(words[2]) && /^[\d.]+[kKmM]?$/.test(words[3]) && words.slice(4).every(s => /^(yes|no)$/.test(s))) {
      models.push({ harness, provider: words[0], model: words[1] });
    } else if (header < 0 && harness === 'a1' && words.length === 1 && words[0].includes('/')) models.push(plainModel(harness, words[0]));
  }
  return models.filter(c => valid(PROVIDER, c.provider) && valid(WORD, c.model)).slice(0, 384);
}
function quotaEvidence(data, table) {
  shape(data, ['version', 'observations']);
  if (data.version !== 1 || !Array.isArray(data.observations) || data.observations.length > 256) invalid('Invalid local Usage evidence envelope.');
  const seen = new Set();
  return data.observations.map(row => {
    shape(row, ['harness', 'provider', 'model', 'accountRef', 'observedAt', 'status', 'remaining']);
    const { harness, provider, model, observedAt, status, remaining } = row, accountRef = row.accountRef ?? null;
    if (!COORDINATOR.includes(harness) || !valid(WORD, model) || table.modelText(model, row) !== model ||
        (harness === 'claude' ? provider != null && provider !== 'anthropic' || !table.accounts.has(accountRef) : !valid(PROVIDER, provider) || table.modelText(provider, row) !== provider || accountRef !== null) ||
        !dateOf(observedAt) || !['ok', 'exhausted', 'signed-out', 'unavailable'].includes(status) ||
        (status === 'ok' ? !Number.isFinite(remaining) || remaining <= 0 || remaining > 100 : status === 'exhausted' ? remaining !== 0 : remaining != null)) invalid('Invalid exact-choice Usage observation.');
    const value = { harness, provider: provider ?? null, model, accountRef, observedAt, status, remaining: remaining ?? null };
    const key = routeKey(value);
    if (seen.has(key)) invalid('Duplicate exact-choice Usage observation.');
    seen.add(key);
    return value;
  });
}
function quotaMap(cache, table) {
  const facts = new Map(), seen = new Set();
  if (!Array.isArray(cache?.quota) || cache.quota.length > 256) return facts;
  for (const row of cache.quota) {
    try {
      const [r] = quotaEvidence({ version: 1, observations: [row] }, table), key = routeKey(r);
      if (seen.has(key)) facts.delete(key);
      else if (fresh(r.observedAt)) facts.set(key, { status: r.status, remaining: r.remaining, observedAt: r.observedAt, source: 'local-usage' });
      seen.add(key);
    } catch { /* Bad or no-longer-bindable observations are not evidence. */ }
  }
  return facts;
}
const launchChoices = raw => [raw?.coordinatorLaunch?.preferred, ...(raw?.coordinatorLaunch?.backups ?? [])].filter(object);
function catalogView(h, state, table, opts, deps, input) {
  const at = iso(), canRun = Object.fromEntries(HARNESS.map(name => [name, Boolean(deps.executable(name))]));
  const cache = deps.catalogCache(h) ?? { models: {}, quota: [] }, refresh = {}, coordinatorRefresh = {};
  if (opts['--refresh']) {
    const quota = opts['--evidence-file'] ? quotaEvidence(input(opts['--evidence-file']), table) : cache.quota;
    const old = object(cache.models) ? cache.models : {}, models = {};
    for (const harness of HARNESS) {
      const found = canRun[harness] ? deps.modelList(harness) : null;
      const rows = found === null ? [] : discoveredModels(harness, found);
      refresh[harness] = rows.length ? 'refreshed' : canRun[harness] ? 'unavailable' : 'missing-harness';
      if (rows.length) models[harness] = { observedAt: at, rows };
      else if (object(old[harness])) models[harness] = old[harness];
    }
    const found = {};
    for (const harness of COORDINATOR_ONLY) {
      found[harness] = deps.probe(harness);
      coordinatorRefresh[harness] = found[harness].rows ? 'refreshed' : deps.executable(harness) ? 'unavailable' : 'missing-harness';
    }
    Object.assign(cache, { models, quota });
    storeCoordinator(cache, found, launchChoices(state.document?.raw), at, name => Boolean(deps.executable(name)));
    deps.saveCatalog(h, cache);
  }
  const models = new Map(), raw = state.document?.raw ?? {};
  const add = (c, source, observedAt) => {
    if (!valid(WORD, c.model) || c.provider != null && !valid(PROVIDER, c.provider) || table.modelText(c.model, c) !== c.model || table.modelText(c.provider, c) !== c.provider) return;
    const key = modelKey(c), old = models.get(key);
    if (old) { if (source === 'policy') old.saved = true; return; }
    const present = canRun[c.harness], supported = compatible.has(key);
    models.set(key, { harness: c.harness, provider: c.provider, model: c.model, source, observedAt, saved: source === 'policy',
      availability: present ? 'unknown' : 'missing-harness', coordinator: !present ? 'missing-harness' : !supported ? 'coordination-unverified' :
        c.harness === 'claude' && !deps.isolation() ? 'isolation-unavailable' : 'supported' });
  };
  for (const harness of HARNESS) {
    const saved = cache.models?.[harness];
    if (!dateOf(saved?.observedAt) || !Array.isArray(saved.rows)) continue;
    for (const c of saved.rows.slice(0, 384)) if (c?.harness === harness) add(c, 'harness-list', saved.observedAt);
  }
  for (const row of BUILTIN) add(row, 'builtin', BUILTIN_AT);
  for (const item of workerRows(raw)) {
    const p = deps.cleanProfile(item);
    if (p.model) add(plainModel(p.harness, p.model), 'policy', state.observedAt);
  }
  const saved = launchChoices(raw);
  for (const c of saved) if (!COORDINATOR_ONLY.includes(c.harness)) add({ ...c, provider: c.provider ?? 'anthropic' }, 'policy', state.observedAt);
  // Separate from `models`, which clients also offer to workers. Rows carry only what
  // differs from their CLI's entry, so long lists stay small.
  const own = new Map(), installed = Object.fromEntries(COORDINATOR_ONLY.map(name => [name, Boolean(deps.executable(name))]));
  for (const harness of COORDINATOR_ONLY) {
    const entry = cache.coordinator?.[harness], present = installed[harness], rows = present ? cachedRows(harness, entry) : null;
    const signedOut = present && (harness === 'copilot' ? deps.copilotSignedOut() : entry?.signedOut === true);
    const put = (c, isSaved) => {
      if (!valid(WORD, c.model) || !valid(PROVIDER, c.provider) || table.modelText(c.model, c) !== c.model || table.modelText(c.provider, c) !== c.provider) return;
      const key = modelKey(c), old = own.get(key);
      if (old) { if (isSaved) old.saved = true; return; }
      // With no list, or a cut one, a saved choice cannot be judged either way.
      const absent = !isSaved ? null : !rows || entry.truncated ? 'model-list-unavailable'
        : harness === 'opencode' && !rows.some(row => row.provider === c.provider) ? 'signed-out' : 'model-not-listed';
      const efforts = c.efforts ?? COORDINATOR_EFFORT[harness];
      own.set(key, { harness, provider: c.provider, model: c.model, coordinator: !present ? 'missing-harness' : signedOut ? 'signed-out' : absent ?? 'supported',
        ...(isSaved ? { saved: true } : {}), ...(efforts.join() !== COORDINATOR_EFFORT[harness].join() ? { efforts } : {}) });
    };
    for (const c of rows ?? []) put(c, false);
    for (const c of saved) if (c.harness === harness) {
      if (own.has(modelKey(c))) own.get(modelKey(c)).saved = true;
      else put({ harness, provider: c.provider, model: c.model }, true);
    }
  }
  const logins = [...table.accounts.values()], parts = new Map();
  for (const a of logins) {
    const low = a.value.split('@')[0].toLowerCase(); parts.set(low, (parts.get(low) ?? 0) + 1);
  }
  const quota = quotaMap(cache, table);
  const accounts = [...table.accounts].map(([accountRef, a]) => {
    const part = a.value.split('@')[0];
    return { accountRef, provider: 'anthropic', label: parts.get(part.toLowerCase()) > 1 ? a.value : part, source: a.source,
      observedAt: a.observedAt ?? state.observedAt, availability: a.status };
  });
  const providers = new Map();
  for (const c of models.values()) if (c.provider && !providers.has(c.provider)) providers.set(c.provider,
    { provider: c.provider, source: c.source, observedAt: c.observedAt, login: c.provider === 'anthropic' ? 'saved-claude' : 'provider-managed' });
  const reply = { revision: state.revision, harnesses: HARNESS.map(harness => ({ harness, available: canRun[harness], source: 'local-path', observedAt: at, efforts: allowedEffort(harness) })),
    providers: [...providers.values()], models: [...models.values()], accounts,
    coordinatorHarnesses: COORDINATOR_ONLY.map(harness => ({ harness, available: installed[harness], source: 'local-path', observedAt: at,
      efforts: COORDINATOR_EFFORT[harness], ...(NO_EFFORT[harness] ? { effortReason: NO_EFFORT[harness] } : {}) })),
    coordinatorReasons: Object.fromEntries(Object.entries(REASONS).filter(([code]) => [...own.values()].some(row => row.coordinator === code))),
    coordinatorModels: [], coordinatorOmitted: {},
    quota: [...quota].map(([key, value]) => {
      const [modelId, accountRef] = JSON.parse(key), [harness, provider, model] = JSON.parse(modelId);
      return { harness, provider, model, accountRef, ...value };
    }),
    refresh: opts['--refresh'] ? refresh : null, coordinatorRefresh: opts['--refresh'] ? coordinatorRefresh : null };
  return fitCoordinator(reply, [...own.values()]);
}
// The coordinator lists take only what the existing catalog leaves of the reply limit.
function fitCoordinator(reply, rows) {
  const room = LIMIT - 1024 - Buffer.byteLength(JSON.stringify({ version: VERSION, ok: true, ...reply }));
  if (room < 0) {
    for (const key of ['coordinatorHarnesses', 'coordinatorReasons', 'coordinatorModels', 'coordinatorOmitted', 'coordinatorRefresh']) delete reply[key];
    return reply;
  }
  const kept = new Set();
  const queues = [rows.filter(row => row.saved), ...COORDINATOR_ONLY.map(harness => rows.filter(row => !row.saved && row.harness === harness))];
  fill(queues, room, row => Buffer.byteLength(JSON.stringify(row)) + 1, row => kept.add(row));
  reply.coordinatorModels = rows.filter(row => kept.has(row));
  for (const row of rows) if (!kept.has(row)) reply.coordinatorOmitted[row.harness] = (reply.coordinatorOmitted[row.harness] ?? 0) + 1;
  return reply;
}

const PICK_CLAUDE = { code: 'claude-account-required', message: 'Pick a Claude account for the coordinator', action: 'pick-account' };
function coordinatorCommand(args, { deps, requireHome, readPolicy, tableFor, respond }) {
  const [verb, ...rest] = args, machine = verb !== 'launch';
  try {
    if (!['inspect', 'plan', 'launch'].includes(verb)) fail('invalid-arguments', 'Choose coordinator inspect, plan or launch.');
    const opts = options(rest, ['--home', ...(machine ? [] : ['--expect', '--choice', '--resume'])], machine ? ['--json'] : ['--new']);
    if (machine && !opts['--json'] || !machine && Boolean(opts['--new']) === Boolean(opts['--resume'])) fail('invalid-arguments', 'Use --json for inspection, or supply exactly one of --new and --resume SESSION to launch.');
    if (opts['--resume'] && !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(opts['--resume'])) fail('invalid-arguments', 'Supply an exact session ID, not a path or a selector.');
    const h = requireHome(opts['--home']), current = deps.inspect(h, machine);
    const running = machine ? { state: current.state, harness: current.harness, model: null, effort: null,
      accountRef: current.account ? accountTable(h, {}).ref(current.account) : null, source: current.source,
      observedAt: current.observedAt ? new Date(current.observedAt).toISOString() : null, reason: current.reason } : null;
    if (verb === 'inspect') {
      let revision = null, policyReadable = true;
      try { revision = deps.source(h).revision; } catch { policyReadable = false; }
      return respond({ revision, policyReadable, running });
    }
    const state = readPolicy(h), config = state.document?.config ?? {};
    if (!config.coordinatorLaunch) {
      if (machine) return respond({ revision: state.revision, mode: 'legacy', candidates: [], next: null, running, blocked: null });
      fail('legacy-launch', 'No managed coordinator choice is saved; use the existing Start Crew launch.', 6, 'use-legacy');
    }
    const selection = () => {
      const refs = tableFor(h, state), rows = [], quota = quotaMap(deps.catalogCache(h), refs);
      let selected = null;
      for (const [index, c] of deps.resolve(config).candidates.entries()) {
        const choice = launchView(c, refs), fact = quota.get(routeKey(choice)) ?? noQuota;
        let reason = null;
        const login = choice.accountRef && refs.accounts.get(choice.accountRef);
        if (c.harness === 'claude' && !valid(EMAIL, c.accountRef)) reason = PICK_CLAUDE.message;
        else if (!deps.executable(c.harness)) reason = 'missing-harness';
        else if (COORDINATOR_ONLY.includes(c.harness)) reason = judge(c, c.effort, deps, h) ?? (['exhausted', 'signed-out', 'unavailable'].includes(fact.status) ? fact.status : null);
        else if (!compatible.has(modelKey(c)) || choice.model !== c.model || c.provider && choice.provider !== c.provider) reason = 'coordination-unverified';
        else if (!allowedEffort(c.harness).includes(c.effort ?? 'auto')) reason = 'unsupported-effort';
        else if (c.harness === 'claude' && !deps.isolation()) reason = 'isolation-unavailable';
        else if (['exhausted', 'signed-out', 'unavailable'].includes(fact.status)) reason = fact.status;
        else if (c.harness === 'claude' && login?.status !== 'saved') reason = 'account-unavailable';
        const status = reason ? 'skipped' : selected === null ? 'next' : 'standby';
        if (status === 'next') selected = { candidate: c, index };
        rows.push({ ...choice, effort: c.effort ?? 'auto', status, reason, quota: fact });
      }
      const blocked = selected ? null : rows.some(row => row.reason === PICK_CLAUDE.message) ? PICK_CLAUDE :
        { code: 'no-usable-choice', message: 'Review your approved coordinator choices before starting Crew.', action: 'edit-choices' };
      const choice = selected?.candidate;
      const choiceToken = choice ? createHash('sha256').update(JSON.stringify([h.dir, h.config.tag, state.revision,
        routeKey(launchView(choice, refs)), choice.effort ?? null])).digest('hex') : null;
      return { rows, selected, blocked, choiceToken };
    };
    if (verb === 'plan') {
      const { rows, selected, blocked, choiceToken } = selection();
      return respond({ revision: state.revision, mode: 'managed', running, candidates: rows, next: selected?.index ?? null, choiceToken, blocked });
    }
    if (!valid(REV, opts['--expect'])) fail('invalid-revision', 'Use --expect with the revision from coordinator plan.');
    if (opts['--expect'] !== state.revision) fail('stale-revision', 'The coordinator policy changed; plan again.');
    if (current.state === 'live' || current.state === 'unknown') fail(current.state === 'live' ? 'owner-live' : 'owner-unverified', 'The Crew owner must be verifiably stopped before launching.', 3);
    const caller = deps.launchTerminal();
    // No supported adapter currently binds a stopped chat, account, and exact
    // store well enough to certify native resume. Never fall back to a new chat.
    if (opts['--resume']) fail('resume-unverified', 'Crew cannot verify that exact session and login in its original store; use the harness’s native resume after checking both.', 6, 'resume-natively');
    const result = deps.admit(h, state.revision, caller, () => {
      if (deps.launchTerminal() !== caller) fail('terminal-unverified', 'The launch terminal changed; inspect it before retrying.', 3);
      const choices = selection(), expected = opts['--choice'];
      if (!expected && choices.blocked) fail(choices.blocked.code, choices.blocked.message, 6, choices.blocked.action);
      if (!valid(REV, expected)) fail('invalid-plan', 'Use --choice with choiceToken from coordinator plan.');
      if (choices.choiceToken !== expected) fail('plan-changed', 'The next coordinator choice changed; plan again before launching.', 6);
      return { ...fixedLaunch(choices.selected.candidate, deps), harness: choices.selected.candidate.harness };
    });
    const env = { ...process.env, CREW_HOME: h.dir };
    for (const k of ['BASH_ENV', 'ENV', 'CREW_CLAUDE_ACCOUNT', 'CLAUDE_ACCOUNT_SWITCHER_SHARED', 'CLAUDE_CONFIG_DIR', 'CLAUDE_ACCOUNT_SWITCHER_SESSION_DIR']) delete env[k];
    // A custom endpoint, model or blanket approval must not replace the approved choice.
    if (result.harness === 'copilot') for (const k of Object.keys(env)) if (/^COPILOT_(PROVIDER_.*|MODEL|ALLOW_ALL)$/i.test(k)) delete env[k];
    try {
      const run = spawnSync(result.command, result.args, { cwd: result.cwd, env, stdio: 'inherit', shell: false });
      if (run.error) fail('launch-failed', 'The selected coordinator could not start; inspect the terminal before retrying.', 4);
      process.exitCode = run.status ?? (run.signal === 'SIGINT' ? 130 : 1);
    } finally { result.release(); }
  } catch (error) { reportError(error, machine); }
}

function fixedLaunch(choice, deps) {
  const exe = deps.executable(choice.harness);
  if (!exe) fail('missing-harness', 'The selected coordinator harness is not installed.', 4);
  const { effort, model, provider } = choice;
  // Codex and OpenCode otherwise run commands in a shared background server, which
  // does not carry this terminal's identity to `crew start`.
  if (choice.harness === 'codex') return deps.nativeLaunch(exe, ['--no-daemon', '-c', 'model_provider=openai', '-m', model, ...(effort ? ['-c', `model_reasoning_effort=${effort}`] : [])]);
  if (choice.harness === 'opencode') return deps.nativeLaunch(exe, ['mini', '--standalone', '--model', `${provider === 'openai-codex' ? 'openai' : provider}/${model}`]);
  if (choice.harness === 'copilot') return deps.nativeLaunch(exe, ['--model', model, ...(effort ? ['--reasoning-effort', effort === 'off' ? 'none' : effort] : [])]);
  const tune = [...(choice.provider ? ['--provider', choice.provider] : []), '--model', choice.model];
  if (choice.effort) tune.push(choice.harness === 'claude' ? '--effort' : '--thinking', choice.effort);
  if (choice.harness === 'claude') return deps.isolatedLaunch(exe, choice.accountRef, tune);
  return deps.nativeLaunch(exe, tune);
}
