export const skills = [
  {
    title: "Cloud & Infrastructure as Code",
    points: [
      "Terraform and Ansible for infrastructure provisioning, drift detection, and configuration management",
      "AWS Certified, with production monitoring of S3, Lambda and Amazon Connect",
      "Azure as the primary cloud (AKS, Azure Monitor, RBAC), with monitoring as code for ~50 teams",
    ],
    tools: ["Terraform", "Azure", "AWS", "Ansible", "Monaco", "Vault"],
  },
  {
    title: "Observability & Monitoring",
    points: [
      "Administered Dynatrace at enterprise scale across 2000+ Linux/Windows hosts",
      "Built ingestion pipelines using Dynatrace OpenPipeline and OpenTelemetry for real-time log and trace collection",
      "Designed alerting policies, SLO frameworks, and DORA metric dashboards",
      "Experienced with Splunk, Grafana, New Relic, Prometheus, CloudWatch, and PagerDuty",
    ],
    tools: ["Dynatrace", "OpenTelemetry", "Splunk", "Grafana", "Prometheus", "PagerDuty"],
  },
  {
    title: "DevOps & Orchestration",
    points: [
      "Run observability for 10 Kubernetes (AKS) clusters, partnering with SRE and Platform Engineering on deployments",
      "Implemented CI/CD pipelines via Azure Pipelines and GitHub Actions",
      "Containers with Docker and Helm; CI tooling including Azure DevOps and Jenkins",
    ],
    tools: ["Kubernetes", "Docker", "GitHub Actions", "Jenkins", "Linux"],
  },
  {
    title: "Programming & Scripting",
    points: [
      "Scripting automation solutions in Python and Bash for monitoring and infrastructure tasks",
      "Use Dynatrace's MCP server and dtctl CLI in AI-assisted observability workflows",
      "TypeScript/Next.js for web development; PowerShell for Windows Server automation",
    ],
    tools: ["Python", "Go", "TypeScript", "PowerShell", "Bash"],
  },
];

export const experience = [
  {
    title: "Observability Engineer",
    company: "HealthEquity",
    url: "https://www.healthequity.com/",
    duration: "Jan 2024 – Present",
    location: "Remote",
    description:
      "Took a HIPAA-regulated estate of 2000+ hosts and 10 Kubernetes (AKS) clusters from near-zero visibility to full metrics, logs and traces with Dynatrace. Manage monitoring as code for ~50 teams in Terraform and Monaco, with drift checks, validation before production and rollback. Built availability SLOs on synthetic monitors across the member journey. Carry PagerDuty on-call, and partner with SRE and Platform Engineering on deployments.",
  },
  {
    title: "Observability Intern",
    company: "HealthEquity",
    url: "https://www.healthequity.com/",
    duration: "May 2023 – Jan 2024",
    location: "Remote",
    description:
      "Ran a monitoring gap analysis and shipped 15+ Splunk and Dynatrace dashboards, reducing mean time to detect. Helped migrate monitoring from New Relic to Dynatrace across 2000+ hosts, keeping coverage through cutover.",
  },
  {
    title: "IT Support Specialist",
    company: "Mizzou DoIT",
    url: "https://doit.missouri.edu/",
    duration: "Apr 2022 – May 2023",
    location: "Columbia, MO",
    description:
      "Provided ITIL-based IT support for 10,000+ users, with 98% satisfaction across 2000+ tickets and 99.5% availability for 500+ devices. Managed Active Directory accounts and Group Policy, supported Windows Server and Microsoft 365, and troubleshot DNS, DHCP and network connectivity.",
  },
];

export const education = {
  school: "University of Missouri – Columbia",
  url: "https://missouri.edu",
  degree: "B.S. in Information Technology, Minor in Mathematics",
  duration: "2020 – 2024",
  description:
    "Coursework in systems administration, networking, database management, and software development.",
};

export const certifications = [
  "AWS Certified Developer – Associate (DVA-C02)",
  "AWS Cloud Practitioner – Foundational (CLF-C01)",
  "Dynatrace Certified Associate",
  "ServiceNow Event Management Fundamentals",
];
