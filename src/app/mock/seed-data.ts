import {
  EmployeeStatus,
  LeadSource,
  LeadStage,
  NotificationCategory,
  PriorityLevel,
  TaskStatus,
  TicketStatus,
} from '../core/constants/statuses';
import {
  Activity,
  ActivityType,
  AppNotification,
  CrmTask,
  Customer,
  CustomerInquiry,
  Employee,
  Lead,
  Ticket,
  User,
} from '../core/models';
import { daysAgoIso, daysFromNowIso } from '../core/utils/date';

const AVATAR_COLORS = ['#3B6FFF', '#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B', '#F43F5E'];

const FIRST_NAMES = [
  'Aisha', 'Rohan', 'Maya', 'Kabir', 'Elena', 'Marcus', 'Priya', 'Arjun',
  'Sofia', 'Liam', 'Neha', 'Vikram', 'Zoya', 'Daniel', 'Ananya', 'Noah',
];

const LAST_NAMES = [
  'Khan', 'Mehta', 'Lin', 'Nair', 'Vance', 'Brooks', 'Sharma', 'Patel',
  'Alvarez', 'Chen', 'Kulkarni', 'Reddy', 'Kapoor', 'Wright', 'Deshmukh', 'Iyer',
];

const COMPANIES = [
  'Vortex Systems', 'Nebula Cloud', 'Orbit Freight', 'Pulse Health', 'Veritas AI',
  'Indus FinTech', 'Apex Logistics', 'Sahyadri Energy', 'Kinetix Robotics', 'Quantum Retail',
  'Helios Media', 'Aether Security', 'Cobalt Bio', 'Zenith Commerce', 'Stratos Aero',
];

const INDUSTRIES = [
  'SaaS & Cloud', 'FinTech', 'Logistics', 'Healthcare', 'Artificial Intelligence',
  'E-Commerce', 'Cybersecurity', 'Clean Energy', 'Manufacturing', 'Enterprise IT',
];

const REGIONS = ['North America', 'India (APAC)', 'Europe', 'Middle East', 'Southeast Asia'];

function pick<T>(arr: readonly T[], idx: number): T {
  return arr[Math.abs(idx) % arr.length];
}

export interface ConnectFlowSeedBundle {
  users: User[];
  employees: Employee[];
  customers: Customer[];
  leads: Lead[];
  tasks: CrmTask[];
  tickets: Ticket[];
  activities: Activity[];
  notifications: AppNotification[];
  inquiries: CustomerInquiry[];
}

export function generateConnectFlowSeed(): ConnectFlowSeedBundle {
  // 12 Employees + Demo Auth Users
  const employeeNames = [
    'Aisha Khan', 'Rohan Mehta', 'Elena Vance', 'Marcus Brooks',
    'Priya Sharma', 'Kabir Nair', 'Sofia Alvarez', 'Liam Chen',
    'Neha Kulkarni', 'Vikram Reddy', 'Zoya Kapoor', 'Daniel Wright',
  ];

  const departments: Employee['department'][] = ['Sales', 'Customer Success', 'Support', 'Operations'];

  const employees: Employee[] = employeeNames.map((name, i) => ({
    id: `EMP-${String(i + 1).padStart(4, '0')}`,
    userId: `USR-${String(i + 1).padStart(4, '0')}`,
    name,
    email: i === 0 ? 'admin@connectflow.demo' : i === 1 ? 'employee@connectflow.demo' : `${name.toLowerCase().replace(/\s+/g, '.')}@connectflow.demo`,
    phone: `+1 (555) 210-${String(1000 + i * 17)}`,
    department: pick(departments, i),
    designation:
      i === 0
        ? 'VP of Revenue Operations'
        : i === 1
          ? 'Senior Account Executive'
          : i % 3 === 0
            ? 'Support Engineer'
            : 'Account Manager',
    status: i === 10 ? 'On Leave' : 'Active',
    workloadPercent: 48 + ((i * 11) % 44),
    monthlyTarget: 80000 + i * 15000,
    monthlyAchieved: 54000 + ((i * 19000) % 95000),
    conversionRate: 18 + (i % 16),
    ticketsResolved: 24 + i * 5,
    avatarColor: pick(AVATAR_COLORS, i),
    joinedAt: daysAgoIso(90 + i * 35, 9),
    createdAt: daysAgoIso(90 + i * 35, 9),
    updatedAt: daysAgoIso(i % 6, 12),
  }));

  // DEMO ONLY - replace with backend JWT auth
  const users: User[] = [
    {
      id: 'USR-0001',
      name: 'Aisha Khan',
      email: 'admin@connectflow.demo',
      password: 'Demo@1234',
      role: 'admin',
      phone: '+1 (555) 210-1000',
      avatarColor: '#3B6FFF',
      department: 'Operations',
      designation: 'VP of Revenue Operations',
      employeeId: 'EMP-0001',
      active: true,
      lastLoginAt: daysAgoIso(0, 9),
      createdAt: daysAgoIso(400, 9),
      updatedAt: daysAgoIso(0, 9),
    },
    {
      id: 'USR-0002',
      name: 'Rohan Mehta',
      email: 'employee@connectflow.demo',
      password: 'Demo@1234',
      role: 'employee',
      phone: '+1 (555) 210-1017',
      avatarColor: '#0EA5E9',
      department: 'Sales',
      designation: 'Senior Account Executive',
      employeeId: 'EMP-0002',
      active: true,
      lastLoginAt: daysAgoIso(1, 11),
      createdAt: daysAgoIso(320, 9),
      updatedAt: daysAgoIso(1, 11),
    },
    {
      id: 'USR-0099',
      name: 'Maya Lin',
      email: 'customer@connectflow.demo',
      password: 'Demo@1234',
      role: 'customer',
      phone: '+1 (555) 440-8812',
      avatarColor: '#10B981',
      department: 'Client Portal',
      designation: 'Head of Procurement, Nebula Cloud',
      customerId: 'CUST-0001',
      active: true,
      lastLoginAt: daysAgoIso(2, 14),
      createdAt: daysAgoIso(220, 10),
      updatedAt: daysAgoIso(2, 14),
    },
  ];

  // 45 Customers
  const customerStatuses: Customer['status'][] = ['Active', 'Active', 'Active', 'Prospect', 'Inactive', 'Churned'];
  const customers: Customer[] = Array.from({ length: 45 }, (_, i) => {
    const name = i === 0 ? 'Maya Lin' : `${pick(FIRST_NAMES, i * 3)} ${pick(LAST_NAMES, i * 5)}`;
    const company = i === 0 ? 'Nebula Cloud' : pick(COMPANIES, i);
    const owner = pick(employees, i % 6);
    return {
      id: `CUST-${String(i + 1).padStart(4, '0')}`,
      name,
      email: i === 0 ? 'customer@connectflow.demo' : `${name.toLowerCase().replace(/\s+/g, '.')}${i}@${company.toLowerCase().replace(/\s+/g, '')}.com`,
      phone: `+1 (555) 3${String(10 + i).padStart(2, '0')}-${String(2000 + i * 31)}`,
      company,
      industry: pick(INDUSTRIES, i),
      region: pick(REGIONS, i),
      website: `https://www.${company.toLowerCase().replace(/\s+/g, '')}.com`,
      status: i === 0 ? 'Active' : pick(customerStatuses, i),
      annualRevenue: 24000 + ((i * 18500) % 240000),
      assignedToId: owner.id,
      assignedToName: owner.name,
      tags: [pick(INDUSTRIES, i), i % 2 === 0 ? 'Enterprise' : 'Growth'],
      notes: `Strategic account managed by ${owner.name}.`,
      lastContactedAt: daysAgoIso((i * 2) % 20, 14),
      createdAt: daysAgoIso(5 + i * 6, 10),
      updatedAt: daysAgoIso((i * 2) % 15, 16),
    };
  });

  // 65 Leads across 6 Kanban stages
  const stages: LeadStage[] = ['New', 'Contacted', 'Interested', 'Negotiation', 'Converted', 'Lost'];
  const sources: LeadSource[] = ['Website', 'Referral', 'LinkedIn', 'Inbound', 'Event', 'Partner'];
  const priorities: PriorityLevel[] = ['Low', 'Medium', 'High', 'Urgent'];

  const leads: Lead[] = Array.from({ length: 65 }, (_, i) => {
    const name = `${pick(FIRST_NAMES, i + 2)} ${pick(LAST_NAMES, i * 2 + 4)}`;
    const company = `${pick(COMPANIES, i + 3)} Labs`;
    const owner = pick(employees, i % 6);
    const stage = pick(stages, i);
    const followUp = i % 5 === 0 ? daysAgoIso(1 + (i % 4), 15) : daysFromNowIso(1 + (i % 14), 15);
    return {
      id: `LEAD-${String(i + 1).padStart(4, '0')}`,
      name,
      company,
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@prospect${i + 1}.io`,
      phone: `+1 (555) 7${String(10 + i).padStart(2, '0')}-${String(4100 + i * 19)}`,
      source: pick(sources, i),
      stage,
      priority: pick(priorities, i),
      expectedRevenue: 15000 + ((i * 14000) % 180000),
      followUpDate: followUp,
      assignedToId: owner.id,
      assignedToName: owner.name,
      notes: `Evaluating multi-seat ConnectFlow deployment for Q1 rollout.`,
      convertedCustomerId: stage === 'Converted' ? customers[i % customers.length].id : undefined,
      createdAt: daysAgoIso(2 + i * 4, 11),
      updatedAt: daysAgoIso(i % 7, 13),
    };
  });

  // 85 Tasks
  const taskStatuses: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
  const taskTitles = [
    'Prepare enterprise renewal proposal',
    'Follow up on security questionnaire',
    'Schedule product walkthrough demo',
    'Review SLA response metrics',
    'Send onboarding checklist',
    'Quarterly executive business review',
  ];

  const tasks: CrmTask[] = Array.from({ length: 85 }, (_, i) => {
    const owner = pick(employees, i);
    const customer = customers[i % customers.length];
    const status = pick(taskStatuses, i);
    const dueDate =
      status === 'Completed'
        ? daysAgoIso(1 + (i % 15), 17)
        : i % 4 === 0
          ? daysAgoIso(1 + (i % 5), 16)
          : daysFromNowIso(i % 18, 16);

    return {
      id: `TASK-${String(i + 1).padStart(4, '0')}`,
      title: `${pick(taskTitles, i)} — ${customer.company}`,
      description: `Assigned to ${owner.name} for ${customer.name}.`,
      status,
      priority: pick(priorities, i),
      dueDate,
      completedAt: status === 'Completed' ? daysAgoIso(i % 10, 18) : undefined,
      assignedToId: owner.id,
      assignedToName: owner.name,
      relatedType: 'customer',
      relatedId: customer.id,
      relatedName: customer.name,
      createdAt: daysAgoIso(4 + i * 2, 9),
      updatedAt: daysAgoIso(i % 5, 14),
    };
  });

  // 35 Tickets
  const ticketStatuses: TicketStatus[] = ['Open', 'In Progress', 'Resolved'];
  const ticketCategories: Ticket['category'][] = ['Billing', 'Technical', 'Onboarding', 'Account', 'Feature Request'];
  const ticketSubjects = [
    'SSO SAML assertion failure on workspace login',
    'CSV export truncating custom fields',
    'Seat upgrade billing inquiry for Q1',
    'Webhook signature verification mismatch',
    'Need custom role permissions for regional team',
  ];

  const tickets: Ticket[] = Array.from({ length: 35 }, (_, i) => {
    const customer = customers[i % customers.length];
    const agent = employees[i % 4];
    const status = pick(ticketStatuses, i);
    const createdAt = daysAgoIso(i % 25, 10);
    const id = `TKT-${String(i + 1).padStart(4, '0')}`;
    return {
      id,
      subject: pick(ticketSubjects, i),
      description: `Reported by ${customer.name} (${customer.company}).`,
      category: pick(ticketCategories, i),
      status,
      priority: pick(priorities, i),
      customerId: customer.id,
      customerName: customer.name,
      assignedToId: agent.id,
      assignedToName: agent.name,
      resolutionNotes: status === 'Resolved' ? 'Resolved configuration and verified with customer.' : undefined,
      slaTargetHours: i % 4 === 3 ? 4 : 24,
      messages: [
        {
          id: `MSG-${i + 1}-1`,
          senderId: customer.id,
          senderName: customer.name,
          senderRole: 'customer',
          body: `Hi team, we need help with "${pick(ticketSubjects, i)}".`,
          isInternalNote: false,
          createdAt,
        },
        {
          id: `MSG-${i + 1}-2`,
          senderId: agent.id,
          senderName: agent.name,
          senderRole: 'agent',
          body: `Thanks ${customer.name.split(' ')[0]}, I am inspecting your workspace telemetry now.`,
          isInternalNote: false,
          createdAt: daysAgoIso(Math.max(0, (i % 25) - 1), 11),
        },
      ],
      createdAt,
      updatedAt: daysAgoIso(i % 6, 15),
    };
  });

  // 110 Activities
  const actTypes: ActivityType[] = [
    'customer_created',
    'customer_updated',
    'lead_created',
    'lead_converted',
    'task_assigned',
    'task_completed',
    'ticket_created',
    'ticket_resolved',
  ];

  const activities: Activity[] = Array.from({ length: 110 }, (_, i) => {
    const actor = pick(employees, i);
    const customer = customers[i % customers.length];
    const type = pick(actTypes, i);
    const mod: Activity['module'] = type.startsWith('customer')
      ? 'Customers'
      : type.startsWith('lead')
        ? 'Leads'
        : type.startsWith('task')
          ? 'Tasks'
          : 'Tickets';
    return {
      id: `ACT-${String(i + 1).padStart(5, '0')}`,
      type,
      module: mod,
      actorId: actor.id,
      actorName: actor.name,
      targetId: customer.id,
      targetLabel: customer.company,
      description: `${actor.name} performed ${type.replace('_', ' ')} on ${customer.company}`,
      createdAt: daysAgoIso(i % 45, 9 + (i % 8)),
    };
  });

  // 18 Notifications
  const notifCats: NotificationCategory[] = ['Leads', 'Tasks', 'Tickets', 'System'];
  const notifications: AppNotification[] = Array.from({ length: 18 }, (_, i) => {
    const cat = pick(notifCats, i);
    const customer = customers[i % customers.length];
    return {
      id: `NTF-${String(i + 1).padStart(4, '0')}`,
      category: cat,
      title: `${cat}: ${customer.company}`,
      message:
        cat === 'Leads'
          ? `New qualified lead assigned for ${customer.company}.`
          : cat === 'Tasks'
            ? `Upcoming follow-up task due for ${customer.name}.`
            : cat === 'Tickets'
              ? `Customer reply posted on ${customer.company} ticket.`
              : `ConnectFlow workspace digest updated.`,
      read: i >= 6,
      route:
        cat === 'Leads'
          ? '/leads'
          : cat === 'Tasks'
            ? '/tasks'
            : cat === 'Tickets'
              ? '/tickets'
              : '/dashboard',
      createdAt: daysAgoIso(Math.floor(i / 2), 10 + (i % 6)),
    };
  });

  const inquiries: CustomerInquiry[] = [
    {
      id: 'INQ-0001',
      customerId: 'CUST-0001',
      customerName: 'Maya Lin',
      subject: 'Expand Enterprise Workspace by 25 Seats',
      category: 'Additional Seats',
      status: 'Proposal',
      estimatedSeats: 25,
      message: 'Looking to onboard our APAC customer success pods in Q1.',
      createdAt: daysAgoIso(6, 11),
      updatedAt: daysAgoIso(1, 15),
    },
    {
      id: 'INQ-0002',
      customerId: 'CUST-0001',
      customerName: 'Maya Lin',
      subject: 'Okta SAML & Webhook Audit Pack',
      category: 'Custom Integration',
      status: 'Active',
      estimatedSeats: 40,
      message: 'Provisioned enterprise SSO integration for Nebula Cloud.',
      createdAt: daysAgoIso(28, 10),
      updatedAt: daysAgoIso(14, 16),
    },
  ];

  return { users, employees, customers, leads, tasks, tickets, activities, notifications, inquiries };
}
