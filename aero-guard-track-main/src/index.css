@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 220 20% 97%;
    --foreground: 216 60% 10%;

    --card: 0 0% 100%;
    --card-foreground: 216 60% 10%;

    --popover: 0 0% 100%;
    --popover-foreground: 216 60% 10%;

    --primary: 216 60% 15%;
    --primary-foreground: 210 40% 98%;

    --secondary: 215 25% 92%;
    --secondary-foreground: 216 40% 20%;

    --muted: 220 15% 94%;
    --muted-foreground: 215 16% 47%;

    --accent: 25 95% 53%;
    --accent-foreground: 0 0% 100%;

    --destructive: 0 72% 51%;
    --destructive-foreground: 210 40% 98%;

    --border: 214 20% 88%;
    --input: 214 20% 88%;
    --ring: 25 95% 53%;

    --radius: 0.625rem;

    /* Custom SST360 tokens */
    --sst-navy: 216 60% 10%;
    --sst-navy-light: 216 50% 18%;
    --sst-navy-medium: 216 45% 25%;
    --sst-orange: 25 95% 53%;
    --sst-orange-light: 25 90% 60%;
    --sst-green: 152 60% 42%;
    --sst-green-light: 152 50% 50%;
    --sst-yellow: 45 93% 47%;
    --sst-red: 0 72% 51%;
    --sst-blue: 210 80% 55%;
    --sst-purple: 262 60% 55%;

    --sidebar-background: 216 60% 10%;
    --sidebar-foreground: 215 20% 75%;
    --sidebar-primary: 25 95% 53%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 216 50% 18%;
    --sidebar-accent-foreground: 210 40% 98%;
    --sidebar-border: 216 45% 20%;
    --sidebar-ring: 25 95% 53%;

    --chart-1: 25 95% 53%;
    --chart-2: 210 80% 55%;
    --chart-3: 152 60% 42%;
    --chart-4: 45 93% 47%;
    --chart-5: 262 60% 55%;
  }

  .dark {
    --background: 216 60% 7%;
    --foreground: 210 40% 95%;

    --card: 216 55% 11%;
    --card-foreground: 210 40% 95%;

    --popover: 216 55% 11%;
    --popover-foreground: 210 40% 95%;

    --primary: 25 95% 53%;
    --primary-foreground: 0 0% 100%;

    --secondary: 216 45% 18%;
    --secondary-foreground: 210 40% 90%;

    --muted: 216 40% 16%;
    --muted-foreground: 215 20% 60%;

    --accent: 25 95% 53%;
    --accent-foreground: 0 0% 100%;

    --destructive: 0 62% 30%;
    --destructive-foreground: 210 40% 98%;

    --border: 216 40% 20%;
    --input: 216 40% 20%;
    --ring: 25 95% 53%;

    --sidebar-background: 216 65% 6%;
    --sidebar-foreground: 215 20% 70%;
    --sidebar-primary: 25 95% 53%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 216 50% 14%;
    --sidebar-accent-foreground: 210 40% 95%;
    --sidebar-border: 216 45% 15%;
    --sidebar-ring: 25 95% 53%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground antialiased;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
}

@layer utilities {
  .glass-card {
    @apply bg-card/80 backdrop-blur-sm border border-border/60 shadow-sm;
  }
  .stat-card {
    @apply bg-card border border-border/60 rounded-xl p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-border;
  }
  .sidebar-link {
    @apply flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150;
  }
  .sidebar-link-active {
    @apply bg-sidebar-accent text-sidebar-primary;
  }
  .sidebar-link-inactive {
    @apply text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground;
  }
  .badge-status {
    @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium;
  }
  .table-header {
    @apply text-xs font-semibold uppercase tracking-wider text-muted-foreground;
  }
}
