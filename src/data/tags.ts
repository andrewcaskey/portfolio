// The site's tag vocabulary. A post may only use tags listed here — a tag that
// isn't in this list fails the build, so typos never create stray tag pages.
// To add a tag, add a line. It appears on /tags/ once a post uses it.
export const TAGS = [
  "Engineering",
  "Kubernetes",
  "GitOps",
  "SRE",
  "Operations",
  "Security",
  "Reliability",
  "Observability",
  "AWS",
  "AI",
  "Architecture",
  "Infrastructure",
  "Terraform",
  "Docker",
  "Containers",
  "Linux",
  "OpenTelemetry",
  "Golang",
  "CI/CD",
  "Automation",
  "Incident Management",
  "Supply Chain",
] as const;

export type Tag = (typeof TAGS)[number];
