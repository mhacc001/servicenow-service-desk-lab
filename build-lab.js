// ServiceNow Service Desk Lab - build steps
// Run in the browser console of a logged-in admin session on a ServiceNow
// Personal Developer Instance (uses the session token g_ck, no stored password).
// Data comes from seed-data.json (paste it as SEED before running).

const H = { 'X-UserToken': g_ck, 'Accept': 'application/json', 'Content-Type': 'application/json' };
const api = async (path, method = 'GET', body) => {
  const r = await fetch('/api/now/' + path, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
  return (await r.json()).result;
};

async function build(SEED) {
  const me = (await api('table/sys_user?sysparm_query=user_name=admin&sysparm_fields=sys_id'))[0].sys_id;

  // 1. Assignment groups, with the analyst as a member of each
  const G = {};
  for (const g of SEED.groups) {
    const rec = await api('table/sys_user_group', 'POST', { name: g.name, description: g.description, manager: me });
    G[g.name] = rec.sys_id;
    await api('table/sys_user_grmember', 'POST', { group: rec.sys_id, user: me });
  }

  // 2. Assignment rules: route by category when no group is set
  const routes = { access: 'Service Desk L1', collaboration_tools: 'Service Desk L1', security: 'Service Desk L1',
    software: 'Service Desk L1', service_requests: 'Service Desk L1',
    hardware: 'Desktop Support L2', network: 'Network & Access L2' };
  for (const [cat, group] of Object.entries(routes)) {
    await api('table/sysrule_assignment', 'POST', {
      name: `Route ${cat} incidents to ${group}`, table: 'incident',
      condition: `category=${cat}^assignment_groupISEMPTY^EQ`, group: G[group], order: '100', active: true });
  }

  // 3. Knowledge articles (drafts; published through the UI so they go through review)
  const itKb = (await api('table/kb_knowledge_base?sysparm_query=title=IT&sysparm_fields=sys_id'))[0].sys_id;
  for (const a of SEED.kb) {
    await api('table/kb_knowledge', 'POST', { short_description: a.title, text: a.body, kb_knowledge_base: itKb, author: me });
  }

  // 4. Incidents: create without a group (routing rule assigns it), then work them
  const callers = (await api('table/sys_user?sysparm_query=active=true^emailISNOTEMPTY&sysparm_limit=11&sysparm_fields=sys_id')).map(u => u.sys_id);
  for (const [i, t] of SEED.incidents.entries()) {
    const inc = await api('table/incident', 'POST', {
      short_description: t.short, caller_id: callers[i % callers.length], category: t.cat, subcategory: t.sub,
      impact: String(t.impact), urgency: String(t.urgency), contact_type: t.channel });
    await api('table/incident/' + inc.sys_id, 'PATCH', { state: '2', assigned_to: me, work_notes: t.triage });
    if (t.open) {
      await api('table/incident/' + inc.sys_id, 'PATCH', t.open);      // in progress / on hold with reason
    } else {
      await api('table/incident/' + inc.sys_id, 'PATCH', { state: '6', close_code: t.code, close_notes: t.res });
    }
  }

  // 5. Service catalog: order a Standard Laptop for a new starter
  const item = (await api('table/sc_cat_item?sysparm_query=name=Standard Laptop&sysparm_fields=sys_id'))[0].sys_id;
  await fetch(`/api/sn_sc/servicecatalog/items/${item}/order_now`, { method: 'POST', headers: H,
    body: JSON.stringify({ sysparm_quantity: '1', variables: { Additional_software_requirements: 'Microsoft 365 apps, Teams, VPN client' } }) });
  // Approvals (manager, then department head) and the Procurement / Field Services tasks
  // were then approved and closed with work notes.

  // 6. Reports on the three queues
  const filter = 'assignment_groupIN' + Object.values(G).join(',');
  for (const [title, type, field] of [['Incidents by category', 'bar', 'category'], ['Incidents by assignment group', 'pie', 'assignment_group'],
    ['Incidents by priority', 'bar', 'priority'], ['Incidents by state', 'donut', 'state'], ['Resolution codes', 'bar', 'close_code']]) {
    await api('table/sys_report', 'POST', { title: 'Service Desk Lab - ' + title, table: 'incident', type, field, filter, aggregate: 'COUNT' });
  }
}
