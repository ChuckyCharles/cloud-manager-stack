const safeJsonParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const genId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const loadArray = (key) => {
  if (!isBrowser) return [];
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];
  const parsed = safeJsonParse(raw, []);
  return Array.isArray(parsed) ? parsed : [];
};

const saveArray = (key, items) => {
  if (!isBrowser) return;
  window.localStorage.setItem(key, JSON.stringify(items));
};

const emit = (eventName) => {
  if (!isBrowser) return;
  window.dispatchEvent(new Event(eventName));
};

export const CM_EVENTS = {
  POLICIES_UPDATED: 'cm:policies_updated',
  REPORTS_UPDATED: 'cm:reports_updated',
};

const POLICY_KEY = 'cm_policies_v1';
const REPORT_KEY = 'cm_compliance_reports_v1';

export const policyStore = {
  list() {
    return loadArray(POLICY_KEY);
  },

  getById(id) {
    return policyStore.list().find((p) => p.id === id) || null;
  },

  create(policyInput) {
    const now = new Date().toISOString();
    const policy = {
      id: genId(),
      name: policyInput.name,
      description: policyInput.description,
      severity: policyInput.severity || 'medium',
      rules: policyInput.rules || [],
      createdAt: now,
      updatedAt: now,
    };

    const items = policyStore.list();
    items.unshift(policy);
    saveArray(POLICY_KEY, items);
    emit(CM_EVENTS.POLICIES_UPDATED);
    return policy;
  },

  remove(id) {
    const items = policyStore.list().filter((p) => p.id !== id);
    saveArray(POLICY_KEY, items);
    emit(CM_EVENTS.POLICIES_UPDATED);
  },
};

const buildSampleFindings = (standardId) => {
  const common = [
    {
      title: 'Public storage access review',
      severity: 'high',
      description: 'Detected storage resources that may allow public access.',
      remediation: 'Disable public access and enforce least privilege bucket/container policies.',
    },
    {
      title: 'MFA enforcement',
      severity: 'medium',
      description: 'Some user accounts may not have multi-factor authentication enabled.',
      remediation: 'Enable MFA for all privileged and console-access users.',
    },
    {
      title: 'Encryption at rest',
      severity: 'medium',
      description: 'Some data services may not have encryption at rest explicitly enabled.',
      remediation: 'Enable KMS-managed encryption at rest for storage and databases.',
    },
  ];

  const byStandard = {
    gdpr: [
      {
        title: 'Data retention policy',
        severity: 'low',
        description: 'Retention rules are not clearly defined for all datasets.',
        remediation: 'Define retention schedules and implement automated deletion workflows.',
      },
    ],
    hipaa: [
      {
        title: 'Audit log retention',
        severity: 'high',
        description: 'Audit logs may not be retained for the required duration.',
        remediation: 'Configure centralized logging and retention policies to meet HIPAA requirements.',
      },
    ],
    iso27001: [
      {
        title: 'Security baseline coverage',
        severity: 'medium',
        description: 'Baseline controls are not applied consistently across environments.',
        remediation: 'Apply standard hardening baselines and continuously validate configuration drift.',
      },
    ],
    soc2: [
      {
        title: 'Change management evidence',
        severity: 'low',
        description: 'Some changes lack linked approvals or tickets.',
        remediation: 'Require ticket references and approvals for changes in CI/CD pipelines.',
      },
    ],
    'pci-dss': [
      {
        title: 'Cardholder data environment segmentation',
        severity: 'high',
        description: 'Network segmentation for sensitive workloads may be incomplete.',
        remediation: 'Implement VLAN/VPC segmentation and strict firewall rules for CDE boundaries.',
      },
    ],
  };

  const findings = [...common, ...(byStandard[standardId] || [])].map((f) => ({
    id: genId(),
    ...f,
  }));

  return findings;
};

export const reportStore = {
  list() {
    return loadArray(REPORT_KEY);
  },

  getById(id) {
    return reportStore.list().find((r) => r.id === id) || null;
  },

  create(reportInput) {
    const now = new Date().toISOString();
    const report = {
      id: genId(),
      standardId: reportInput.standardId,
      standardName: reportInput.standardName,
      input: reportInput.input || null,
      status: reportInput.status || 'running',
      createdAt: now,
      completedAt: null,
      summary: null,
      findings: [],
    };

    const items = reportStore.list();
    items.unshift(report);
    saveArray(REPORT_KEY, items);
    emit(CM_EVENTS.REPORTS_UPDATED);
    return report;
  },

  update(id, patch) {
    const items = reportStore.list();
    const idx = items.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...patch };
    saveArray(REPORT_KEY, items);
    emit(CM_EVENTS.REPORTS_UPDATED);
    return items[idx];
  },

  remove(id) {
    const items = reportStore.list().filter((r) => r.id !== id);
    saveArray(REPORT_KEY, items);
    emit(CM_EVENTS.REPORTS_UPDATED);
  },

  runScan({ standardId, standardName, input }) {
    const report = reportStore.create({ standardId, standardName, input, status: 'running' });

    // Simulate async scan completion; results become visible on the Compliance page.
    setTimeout(() => {
      const findings = buildSampleFindings(standardId);
      const summary = {
        totalFindings: findings.length,
        high: findings.filter((f) => f.severity === 'high').length,
        medium: findings.filter((f) => f.severity === 'medium').length,
        low: findings.filter((f) => f.severity === 'low').length,
      };

      reportStore.update(report.id, {
        status: 'completed',
        completedAt: new Date().toISOString(),
        summary,
        findings,
      });
    }, 1500);

    return report;
  },
};
