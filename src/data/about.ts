export const skills = [
  {
    title: "Cloud & Infrastructure as Code",
    points: [
      "Terraform and Ansible for infrastructure provisioning, drift detection, and configuration management",
      "AWS Certified — hands-on EC2, EKS, S3, CloudWatch, Lambda, and RDS experience",
      "Multi-cloud deployments across AWS, Azure, GCP, and Hetzner; DNS and edge via Cloudflare",
    ],
    tools: ["Terraform", "AWS", "Azure", "GCP", "Cloudflare", "Ansible"],
  },
  {
    title: "Observability & Monitoring",
    points: [
      "Administered Dynatrace at enterprise scale across 2000+ Linux/Windows hosts",
      "Built ingestion pipelines using Dynatrace OpenPipeline and OpenTelemetry for real-time log and trace collection",
      "Designed alerting policies, SLO frameworks, and DORA metric dashboards",
      "Experienced with Grafana, Datadog, New Relic, Prometheus, CloudWatch, and PagerDuty",
    ],
    tools: ["Dynatrace", "OpenTelemetry", "Grafana", "Prometheus", "Datadog", "New Relic"],
  },
  {
    title: "DevOps & Orchestration",
    points: [
      "Managed Kubernetes infrastructure across 10 clusters and 81 nodes in production",
      "Implemented CI/CD pipelines via Azure Pipelines and GitHub Actions",
      "Container orchestration with Docker and EKS; CI tooling including Jenkins and Harness",
    ],
    tools: ["Kubernetes", "Docker", "GitHub Actions", "Jenkins", "Linux"],
  },
  {
    title: "Programming & Scripting",
    points: [
      "Scripting automation solutions in Python and Bash for monitoring and infrastructure tasks",
      "Built an MCP server and dtctl CLI in Go for AI-native Dynatrace interactions",
      "TypeScript/Next.js for client web development; PowerShell for Windows Server automation",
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
      "Administered Dynatrace across 2000+ Linux/Windows hosts. Designed log ingestion pipelines using Dynatrace OpenPipeline and Splunk. Built CI/CD pipelines via Azure Pipelines and GitHub Actions. Engineered configuration drift detection with Monaco and Terraform. Managed Kubernetes across 10 clusters and 81 nodes. Pioneered AI-native observability tooling via MCP server and dtctl CLI.",
  },
  {
    title: "Founder & DevOps Engineer",
    company: "ACE Media Solutions LLC",
    url: "",
    duration: "May 2021 – Present",
    location: "Remote",
    description:
      "Assist SMBs with web development, SEO, CRM, and automation. Built scalable DevOps pipelines on AWS, GCP, and Vercel. Implemented Grafana and Datadog monitoring with automated alerting — reducing incident detection time by 80%. Developed client sites using TypeScript and Next.js with Make workflow automation.",
  },
  {
    title: "Observability Intern",
    company: "HealthEquity",
    url: "https://www.healthequity.com/",
    duration: "May 2023 – Jan 2024",
    location: "Remote",
    description:
      "Performed gap analysis identifying monitoring blind spots; implemented 15+ new Splunk and Dynatrace dashboards. Automated Dynatrace Davis AI alert routing to stakeholders via Power Apps. Supported Tanium-based server provisioning with zero critical failures across 500+ deployments.",
  },
  {
    title: "IT Support Specialist",
    company: "Mizzou DoIT",
    url: "https://doit.missouri.edu/",
    duration: "Apr 2022 – May 2023",
    location: "Columbia, MO",
    description:
      "Provided enterprise IT support following ITIL incident management processes, maintaining 98% satisfaction across 2000+ tickets for 10,000+ users. Managed hardware lifecycle for 500+ devices; supported Windows Server and Office 365 with 99.5% service availability.",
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
