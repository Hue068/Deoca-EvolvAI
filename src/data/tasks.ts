// Task classification of the site/technical engineer role (61 tasks),
// transcribed from the group's task table. Edit here; everything else reads it.
//
// Category A: AI does most of the work, the engineer checks and signs.
// Category B: AI suggests options, the engineer decides.
// Category C: only the engineer can do it.
// Mixed: steps fall into different categories (A + C or B + C).

export type Category = 'A' | 'B' | 'C' | 'A+C' | 'B+C';
export type HumanReason = 'Presence' | 'Relationships' | 'Accountability';

export interface Task {
  id: string;
  /** Task text in English, as in the source table. */
  task: string;
  category: Category;
  whyHuman: HumanReason[];
}

export interface TaskArea {
  id: string;
  name: string;
  tasks: Task[];
}

export const CATEGORY_LABELS: Record<Category, string> = {
  A: 'Category A: AI làm phần lớn, kỹ sư kiểm tra và ký',
  B: 'Category B: AI gợi ý phương án, kỹ sư quyết định',
  C: 'Category C: chỉ kỹ sư làm được',
  'A+C': 'Mixed (A + C)',
  'B+C': 'Mixed (B + C)',
};

const t = (id: string, task: string, category: Category, whyHuman: HumanReason[] = []): Task => ({
  id,
  task,
  category,
  whyHuman,
});

export const TASK_AREAS: TaskArea[] = [
  {
    id: '1',
    name: 'Construction planning and resource needs',
    tasks: [
      t('1.1', 'Study design documents and take off quantities for each work item', 'A'),
      t('1.2', 'Break work items into activities and set a logical construction sequence', 'B'),
      t('1.3', 'Apply standard norms to calculate labour, machine shifts and materials per week and month', 'A'),
      t('1.4', 'Prepare the detailed schedule (bar chart, MS Project) and identify critical activities', 'B'),
      t('1.5', 'Plan materials: type, quantity, timing and supply sources', 'B'),
      t('1.6', 'Plan labour, machinery and equipment by phase; propose additions or transfers', 'B'),
      t('1.7', 'Anticipate schedule risks (storms, landslides, land-clearance delays) and build in contingencies', 'B'),
    ],
  },
  {
    id: '2',
    name: 'Setting up work fronts on site',
    tasks: [
      t('2.1', 'Survey the site before opening a work front (access roads, storage, water, power, traffic)', 'C', ['Presence']),
      t('2.2', 'Propose locations and number of parallel work fronts to suit actual site conditions', 'B+C', ['Presence']),
      t('2.3', 'Coordinate surveyors to set out the alignment and hand over reference stakes', 'C', ['Presence']),
      t('2.4', 'Arrange camps, material yards, barriers, signs and warning lights', 'C', ['Presence']),
      t('2.5', 'Monitor work fronts daily and adjust for weather, breakdowns or land issues', 'C', ['Presence']),
    ],
  },
  {
    id: '3',
    name: 'Assigning crews and equipment',
    tasks: [
      t('3.1', 'Assign tasks to each crew at the start of each shift', 'C', ['Relationships']),
      t('3.2', 'Dispatch vehicles and machines between work fronts to reduce idle time', 'B'),
      t('3.3', 'Balance labour through overtime or transfers between crews', 'B'),
      t('3.4', 'Confirm quantities completed by crews as the basis for pay and payment', 'C', ['Accountability']),
      t('3.5', 'Remind and correct safety and site-discipline violations', 'C', ['Presence', 'Relationships']),
    ],
  },
  {
    id: '4',
    name: 'Controlling quality, quantities and progress; reporting',
    tasks: [
      t('4.1', 'Check incoming materials: match certificates, invoices and batch numbers (A); inspect them visually in the yard (C)', 'A+C', ['Presence']),
      t('4.2', 'Take material samples with the supervision consultant (C); track test results (A)', 'A+C', ['Presence']),
      t('4.3', 'Inspect formwork, steel reinforcement and excavations before concrete is poured', 'C', ['Presence']),
      t('4.4', 'Supervise concrete pouring: delivery tickets, slump tests, sample casting and curing', 'C', ['Presence']),
      t('4.5', 'Inspect road-base works: moisture, layer thickness, roller passes and compaction tests', 'C', ['Presence']),
      t('4.6', 'Check dimensions, levels and flatness of completed works', 'C', ['Presence']),
      t('4.7', "Detect defects such as cracks, settlement or 'spongy' subgrade (C); propose remedies (B)", 'B+C', ['Presence']),
      t('4.8', 'Take part in acceptance of works before the next construction step', 'C', ['Presence', 'Accountability']),
      t('4.9', 'Measure and confirm quantities completed by crews and subcontractors', 'C', ['Presence', 'Accountability']),
      t('4.10', 'Compare completed quantities with the design and cost estimate', 'A'),
      t('4.11', 'Compare actual progress with the plan and update progress charts', 'A'),
      t('4.12', 'Analyse causes of delays and propose solutions', 'B'),
      t('4.13', 'Prepare daily, weekly and monthly reports', 'A'),
    ],
  },
  {
    id: '5',
    name: 'Reviewing design drawings',
    tasks: [
      t('5.1', 'Cross-check drawings against each other for errors in dimensions, levels and quantities', 'A'),
      t('5.2', 'Check drawings against the actual site (existing pipes, cables, real ground conditions)', 'C', ['Presence']),
      t('5.3', 'Assess constructability (site space, machine access, temporary works)', 'B+C', ['Presence']),
      t('5.4', 'Compile discrepancies and prepare design-change requests', 'B'),
    ],
  },
  {
    id: '6',
    name: 'Method statements, as-built drawings and acceptance records',
    tasks: [
      t('6.1', 'Prepare detailed method statements (sequence, equipment, safety, traffic)', 'B'),
      t('6.2', 'Calculate and design temporary works (formwork, scaffolding, excavation support)', 'B'),
      t('6.3', 'Draw as-built drawings from survey data', 'A'),
      t('6.4', 'Prepare acceptance records (request forms, minutes, test results)', 'A'),
      t('6.5', 'Revise records following comments from the consultant and project board', 'B'),
    ],
  },
  {
    id: '7',
    name: 'Processing site technical data',
    tasks: [
      t('7.1', 'Compile survey data and calculate cut-and-fill quantities', 'A'),
      t('7.2', 'Detect abnormal survey data (A); organise re-measurement on site (C)', 'A+C', ['Presence']),
      t('7.3', "Record the daily construction diary (A); ensure it is 'accurate to reality' (C)", 'A+C', ['Presence', 'Accountability']),
    ],
  },
  {
    id: '8',
    name: 'Quantities for acceptance and payment',
    tasks: [
      t('8.1', 'Compile acceptance quantity tables and reconcile them with the estimate and contract', 'A'),
      t('8.2', 'Separate contract and variation quantities; prepare variation records with technical justification', 'B'),
      t('8.3', 'Explain and defend quantity figures to the consultant, client and auditors', 'C', ['Accountability', 'Relationships']),
      t('8.4', 'Reconcile quantities with crews and subcontractors for payment', 'B'),
    ],
  },
  {
    id: '9',
    name: 'Managing technical records',
    tasks: [
      t('9.1', 'Classify, name and file technical records (paper and digital)', 'A'),
      t('9.2', 'Control drawing versions so the site always works from the latest valid drawing', 'A'),
      t('9.3', 'Track record status (missing signatures or test results)', 'A'),
      t('9.4', 'Provide records promptly for inspections, audits and final settlement', 'A'),
    ],
  },
  {
    id: '10',
    name: 'Coordinating with internal departments',
    tasks: [
      t('10.1', 'Send material and equipment requests and track supply progress', 'A'),
      t('10.2', 'Join safety meetings and site safety inspections; fix issues raised', 'C', ['Presence']),
      t('10.3', 'Coordinate with technical, finance and other departments to resolve problems', 'C', ['Relationships']),
    ],
  },
  {
    id: '11',
    name: 'Working with the supervision consultant and project board',
    tasks: [
      t('11.1', 'Send acceptance requests (A); carry out on-site acceptance with the consultant (C)', 'A+C', ['Presence', 'Accountability']),
      t('11.2', 'Explain technical issues to the consultant and project board; agree remedies', 'C', ['Accountability', 'Relationships']),
      t('11.3', 'Attend site progress meetings and implement project-board instructions', 'C', ['Relationships']),
      t('11.4', 'Complete records as required by the consultant and project board', 'A'),
    ],
  },
  {
    id: '12',
    name: 'Reporting and resolving issues',
    tasks: [
      t('12.1', 'Detect issues early in records, design, site conditions and construction', 'C', ['Presence']),
      t('12.2', 'Assess impact on quality, schedule and cost; report to the site manager', 'B'),
      t('12.3', 'Propose solutions with pros, cons, cost and time', 'B'),
      t('12.4', 'Track issue resolution until complete', 'A'),
    ],
  },
];

export const ALL_TASKS: Task[] = TASK_AREAS.flatMap((a) => a.tasks);

export const CATEGORY_A_TASKS = ALL_TASKS.filter((x) => x.category === 'A');

/**
 * Tasks shown in the self-efficacy section of the survey.
 *
 * ASSUMPTION (edit freely): asking about all 61 tasks would be too long for an
 * on-site phone survey, and Category C tasks are by definition not done with AI.
 * The default is 8 Category A tasks (where the engineer checks and signs AI output)
 * plus 2 Category B tasks (where AI suggests and the engineer decides).
 */
export const SURVEY_TASK_IDS: string[] = [
  '4.13', // reports
  '5.1', // cross-check drawings
  '6.4', // acceptance records
  '8.1', // acceptance quantity tables
  '7.1', // cut-and-fill quantities
  '4.11', // progress vs plan
  '9.2', // drawing versions
  '1.1', // quantity take-off
  '6.1', // method statements (B)
  '12.3', // propose solutions (B)
];

export const SURVEY_TASKS: Task[] = SURVEY_TASK_IDS.map((id) => {
  const found = ALL_TASKS.find((x) => x.id === id);
  if (!found) throw new Error(`SURVEY_TASK_IDS: unknown task ${id}`);
  return found;
});

/** Vietnamese short labels for the survey (the source table is in English). */
export const TASK_LABELS_VI: Record<string, string> = {
  '4.13': 'Lập báo cáo ngày, tuần, tháng',
  '5.1': 'Đối chiếu các bản vẽ với nhau để tìm sai lệch kích thước, cao độ, khối lượng',
  '6.4': 'Lập hồ sơ nghiệm thu (phiếu yêu cầu, biên bản, kết quả thí nghiệm)',
  '8.1': 'Lập bảng khối lượng nghiệm thu và đối chiếu với dự toán, hợp đồng',
  '7.1': 'Tổng hợp số liệu đo đạc và tính khối lượng đào đắp',
  '4.11': 'So sánh tiến độ thực tế với kế hoạch và cập nhật biểu đồ tiến độ',
  '9.2': 'Quản lý phiên bản bản vẽ để công trường luôn dùng bản mới nhất có hiệu lực',
  '1.1': 'Nghiên cứu hồ sơ thiết kế và bóc tách khối lượng từng hạng mục',
  '6.1': 'Lập biện pháp thi công chi tiết (trình tự, thiết bị, an toàn, giao thông)',
  '12.3': 'Đề xuất giải pháp kèm ưu nhược điểm, chi phí và thời gian',
};
