/* ==========================================================================
   Site content. All text is copied from _source/content (see CLAUDE.md).
   UI labels requested by the owner (buttons, chips, scroll hint) are marked.
   ========================================================================== */

const SITE = {
  // Navbar: brand from page-1 "01. Navigation Bar"; link labels are the section names in CLAUDE.md
  nav: {
    brand: { name: "NABIL AHMED", role: "IT & Network Support", monogram: "NA" },
    links: [
      { label: "About", href: "#about" },
      { label: "Work", href: "#projects" },
      { label: "Experience", href: "#experience" },
      { label: "Stack", href: "#stack" },
      { label: "Contact", href: "#contact" },
    ],
    cta: { label: "Hire Me", href: "#contact" }, // requested by owner (Prompt 1)
    openLabel: "Open menu",
    closeLabel: "Close menu",
  },

  // Preloader boot sequence (requested by owner)
  preloader: ["> initializing network...", "> loading modules...", "> connection established ✓"],

  hero: {
    // page-1
    availability: "AVAILABLE FOR WORK IN DUBAI, UAE",
    specialties: ["NETWORK SUPPORT", "IT SUPPORT", "TROUBLESHOOTING"],
    name: ["Nabil", "Ahmed"],
    intro: [
      "I am Nabil Ahmed, an IT & Network Support Specialist with 2+ years of hands-on experience in network infrastructure, technical troubleshooting, Windows administration, and cybersecurity.",
      "I help businesses maintain secure, reliable, and efficient IT environments.",
    ],
    tagline: ["Connect", "Secure", "Support"],

    // UI labels requested by owner (not from page-1)
    actions: [
      { label: "View My Work", href: "#projects", variant: "primary", icon: "arrow-down-right" },
      { label: "Contact Me", href: "#contact", variant: "outline", icon: "message-circle" },
    ],
    chips: ["+ IT SUPPORT", "⚡ NETWORK READY"],
    scrollHint: "SCROLL TO EXPLORE",

    // Small network diagram over the terminal corner (UI text requested by owner)
    topology: {
      label: "network: online",
      ariaLabel: "Network diagram: a router connected to a switch, which connects a PC, a server and a CCTV camera",
    },

    // page-1 terminal, typed line by line
    terminal: {
      title: "nabil@network: ~",
      lines: [
        { prompt: "Switch>", cmd: "enable" },
        { prompt: "Switch#", cmd: "configure terminal" },
        { prompt: "Switch(config)#", cmd: "hostname Nabil-Ahmed" },
        { prompt: "Nabil-Ahmed(config)#", cmd: "vlan 10" },
        { prompt: "Nabil-Ahmed(config-vlan)#", cmd: "name Network-Support" },
        { prompt: "Nabil-Ahmed(config-vlan)#", cmd: "vlan 20" },
        { prompt: "Nabil-Ahmed(config-vlan)#", cmd: "name IT-Security" },
        { prompt: "Nabil-Ahmed(config-vlan)#", cmd: "end" },
        { prompt: "Nabil-Ahmed#", cmd: "write memory" },
      ],
      output: "[OK] Configuration Saved.",
      status: "SYSTEM ONLINE",
    },

    // page-1 "04. Bottom Bar"
    bottomBar: ["DUBAI, UAE", "2+ YEARS OF EXPERIENCE", "NETWORKING", "IT INFRASTRUCTURE"],
  },

  // page-2 (source label "02 — WHAT I DO" renumbered to 01 per CLAUDE.md)
  whatIDo: {
    label: { num: "01", text: "WHAT I DO" },
    lead: "I Can",
    words: ["Troubleshoot.", "Secure.", "Optimize."],
    text: "I troubleshoot technical issues, secure network infrastructure, and optimize IT systems to ensure reliable performance and seamless business operations.",
  },

  // page-3
  about: {
    label: { num: "02", text: "ABOUT ME" },
    heading: { lead: "I Keep IT Systems", outline: "Running." }, // "I Keep IT Systems Running."
    subline: "Secure. Reliable. Connected.",
    intro: "I am an IT & Network Support Specialist with over 2 years of hands-on experience in network infrastructure, system administration, technical troubleshooting, and cybersecurity. My focus is on minimizing downtime, resolving technical issues, and maintaining secure and reliable IT environments.",
    // Large portrait: 1000x1250 crop (mid-chest up) of _source/references/nabil-original.jpg
    portrait: {
      src: "assets/images/nabil-portrait.jpg",
      webp: "assets/images/nabil-portrait.webp",
      width: 1000,
      height: 1250,
      alt: "Nabil Ahmed",
    },
    // Quick facts requested by owner, built only from existing data (hero, experience, contact)
    facts: [
      { icon: "map-pin", text: "Dubai, UAE" },
      { icon: "briefcase", text: "2+ Years Experience" },
      { icon: "graduation-cap", text: "B.Sc. Computer Science & IT, Menoufia University (2024)" },
      { icon: "circle-check", text: "Open to opportunities", status: true },
    ],
    // UI labels requested by owner; "cv" resolves to SITE.links.cv
    actions: [
      { label: "Contact Me", href: "#contact", variant: "primary", icon: "message-circle" },
      { label: "View My CV", link: "cv", variant: "outline", icon: "file-text" },
    ],
    pillars: [
      {
        num: "01",
        icon: "network",
        title: "Network Infrastructure & Security",
        text: "Experienced in routing, switching, VLANs, TCP/IP, network troubleshooting, and security fundamentals.",
      },
      {
        num: "02",
        icon: "server",
        title: "IT Support & System Administration",
        text: "Hands-on experience in Windows administration, Active Directory, Microsoft 365, hardware and software troubleshooting, and end-user technical support.",
      },
      {
        num: "03",
        icon: "graduation-cap",
        title: "Technical Training & Problem-Solving",
        text: "My experience as an iSchool instructor enhanced my ability to analyze technical issues, simplify complex concepts, and communicate effective solutions.",
      },
    ],
  },

  // page-5 (source label "05 — SELECTED TECHNICAL WORK" renumbered to 03 per CLAUDE.md)
  work: {
    label: { num: "03", text: "SELECTED TECHNICAL WORK" },
    heading: { lead: "Selected Technical", outline: "Work." }, // "Selected Technical Work."
    // Counter: "16 Technical Projects · 5 Core Specializations" (source said 15; corrected).
    // The numbers are computed from projects.length / categories.length below.
    counter: { projects: "Technical Projects", categories: "Core Specializations" },
    allLabel: "All",
    // Photo viewer (UI labels, not page content)
    gallery: {
      open: "View photos",
      photos: "photos",
      beforeAfter: "Before / After",
      before: "Before",
      after: "After",
      compare: "Before and after comparison",
      close: "Close",
      prev: "Previous photo",
      next: "Next photo",
    },
  },

  // page-6 header (source "06 — EXPERIENCE / EDUCATION" renumbered to 04 per CLAUDE.md)
  experienceSection: {
    label: { num: "04", text: "EXPERIENCE / EDUCATION" },
    heading: { lead: "The Experience Behind the", outline: "Expertise." }, // "The Experience Behind the Expertise."
  },

  // page-6 entries. Corrections from CLAUDE.md applied:
  //  - Moharb dates are "May 2026 — December 2026" (he left; never "Present")
  //  - "PROFESSIONAL EXPERIENCEMAY" -> "PROFESSIONAL EXPERIENCE"
  //  - run-together side labels split ("ORGANIZATIONiSchool" -> "ORGANIZATION" + "iSchool", etc.)
  experience: [
    {
      kicker: "Most Recent Work",
      label: "PROFESSIONAL EXPERIENCE",
      date: "May 2026 — December 2026",
      role: "IT Support Specialist",
      org: "Moharb Company · Mansoura, Egypt",
      description: "Managed IT infrastructure, provided technical support, configured network devices, maintained CCTV systems, and resolved hardware and software issues to ensure smooth business operations.",
      tags: ["IT Support", "Networking", "Windows Server", "CCTV"],
      icon: "briefcase",
      side: {
        label: "COMPANY",
        title: "Moharb Company",
        text: "IT infrastructure management, network administration, and end-user technical support.",
      },
    },
    {
      kicker: "Teaching Experience",
      label: "TECHNICAL TRAINING",
      date: "APRIL 2026 — PART-TIME",
      role: "Cybersecurity Instructor",
      org: "iSchool · Remote",
      description: "Delivered cybersecurity training, simplified complex technical concepts, and helped students develop analytical thinking and practical problem-solving skills.",
      tags: ["Cybersecurity", "Technical Training", "Communication", "Problem-Solving"],
      icon: "presentation",
      side: {
        label: "ORGANIZATION",
        title: "iSchool",
        text: "Technical education, cybersecurity fundamentals, and practical learning.",
      },
    },
    {
      kicker: "Military Experience",
      label: "MILITARY SERVICE",
      date: "MARCH 2025 — MARCH 2026",
      role: "IT Support Technician",
      org: "Military Intelligence Authority · Cairo, Egypt",
      description: "Provided technical support and maintained IT systems within a disciplined and security-focused environment, strengthening my troubleshooting skills and professional responsibility.",
      tags: ["IT Support", "System Maintenance", "Troubleshooting", "Discipline"],
      icon: "shield",
      side: {
        label: "PROFESSIONAL DEVELOPMENT",
        title: "Military Experience",
        text: "Technical responsibility, operational discipline, and working under pressure.",
      },
    },
    {
      kicker: "Education",
      label: "EDUCATION",
      date: "OCTOBER 2020 — JUNE 2024",
      role: "Menoufia University",
      org: "Bachelor’s Degree in Computer Science and Information Technology",
      description: "Academic studies supported by practical experience in networking, cybersecurity, operating systems, and information technology, with a commitment to continuous professional development.",
      tags: ["Computer Science", "Networking", "Cybersecurity", "IT"],
      icon: "graduation-cap",
      side: {
        label: "ACADEMIC JOURNEY",
        title: "Class of 2024",
        text: "Combining academic knowledge with real-world technical experience.",
      },
    },
  ],

  // page-7 (source "07 / TECHNICAL STACK" renumbered to 05 per CLAUDE.md)
  stack: {
    label: { num: "05", text: "TECHNICAL STACK", sep: "/" },
    heading: { lead: "Tools I Actually", outline: "Work With." },
    text: "A practical technical stack built through 2+ years of hands-on experience in network infrastructure, IT support, system administration, and real-world troubleshooting.",
    tags: ["NETWORKING", "IT SUPPORT", "CYBERSECURITY", "SYSTEM ADMINISTRATION", "TROUBLESHOOTING"],
    orbit: 6, // how many tool icons orbit in the intro panel (first N of tools)
  },

  // Tool cards, copied from _source/references/skills-cards-1.jpeg (8) and skills-cards-2.jpeg (2).
  // Icons follow the screenshots; the two duplicates there (monitor, network) were given distinct icons.
  tools: [
    { category: "NETWORKING", name: "Cisco IOS", details: ["Routing", "Switching", "VLANs"], icon: "network" },
    { category: "CORE", name: "Windows Server", details: ["Backup", "Administration", "Services"], icon: "server" },
    { category: "ADMINISTRATION", name: "Active Directory", details: ["Users", "Groups", "GPO"], icon: "users" },
    { category: "CORE", name: "Microsoft 365", details: ["Outlook", "Teams", "User Support"], icon: "monitor" },
    { category: "SECURITY", name: "Fortinet", details: ["Firewall", "Network Security"], icon: "shield-check" },
    { category: "IT SUPPORT", name: "TeamViewer", details: ["Remote Access", "Troubleshooting"], icon: "headphones" },
    { category: "RECOVERY", name: "Hiren’s BootCD", details: ["Data Recovery", "System Rescue"], icon: "hard-drive" },
    { category: "SURVEILLANCE", name: "CCTV & NVR", details: ["IP Cameras", "Configuration"], icon: "cctv" },
    { category: "OS SUPPORT", name: "Windows & macOS", details: ["Configuration", "Deployment", "Troubleshooting"], icon: "laptop" },
    { category: "NETWORK DIAGNOSTICS", name: "Network Diagnostic Tools", details: ["Ping", "Traceroute", "Nslookup"], icon: "activity" },
  ],

  /* All outbound links in one place (page-9 + CLAUDE.md).
     A value of null renders as a placeholder: href="#" + data-todo + an HTML <!-- TODO --> comment. */
  links: {
    whatsapp: "https://wa.me/201015657521",
    tel: "tel:+201015657521",
    email: "nabilahmedahmedali@gmail.com",
    tryhackme: "https://tryhackme.com/p/nabilahmedahmedali",
    linkedin: "https://www.linkedin.com/in/nabil-ahmed-55b416234/" ,// TODO: LinkedIn URL pending from owner. While empty, the LinkedIn button, contact card and footer icon are not shown; set the URL here and they appear automatically.
    facebook: "https://www.facebook.com/share/1TpifK7XZJ/",
    instagram: "https://www.instagram.com/nabiiil.ahmed/",
    cv: "https://drive.google.com/file/d/1zCR68T8DGh7bMXKaINAhwv6HsQgKFnvi/view", // CV PDF on Google Drive
  },

  // page-9 (button labels as requested by owner)
  contact: {
    badge: "OPEN TO NEW OPPORTUNITIES",
    heading: ["Let’s Connect.", "Let’s Make IT Work."],
    text: "I'm open to new opportunities in IT Support, Network Engineering, and System Administration. Let's discuss how my technical skills and hands-on experience can contribute to your organization.",
    buttons: [
      { label: "Contact Me on WhatsApp", link: "whatsapp", variant: "primary", icon: "whatsapp" },
      { label: "View My CV", link: "cv", variant: "outline", icon: "file-text" },
      { label: "View My LinkedIn", link: "linkedin", variant: "outline", icon: "linkedin" },
    ],
    cards: [
      { label: "DIRECT CONTACT", value: "+20 101 565 7521", link: "tel", icon: "phone" },
      { label: "EMAIL", value: "nabilahmedahmedali@gmail.com", link: "email", icon: "mail", copy: true },
      { label: "LINKEDIN", value: "Nabil Ahmed", link: "linkedin", icon: "linkedin" },
      { label: "LOCATION", value: "Dubai, United Arab Emirates", icon: "map-pin" },
    ],
    copied: "Copied!",
    copyLabel: "Copy email address",
  },

  // page-9 footer (copyright + back-to-top labels as requested by owner)
  footer: {
    tagline: "CONNECT. SECURE. SUPPORT.",
    socials: [
      { name: "WhatsApp", link: "whatsapp", icon: "whatsapp" },
      { name: "Facebook", link: "facebook", icon: "facebook" },
      { name: "Instagram", link: "instagram", icon: "instagram" },
      { name: "LinkedIn", link: "linkedin", icon: "linkedin" },
      { name: "TryHackMe", link: "tryhackme", icon: "tryhackme" },
    ],
    copyright: "© 2026 Nabil Ahmed. All rights reserved.",
    backToTop: "Back to top",
  },

  // page-5 categories
  categories: [
    { id: "network", num: "01", name: "Network Infrastructure" },
    { id: "sysadmin", num: "02", name: "System Administration" },
    { id: "support", num: "03", name: "IT & Technical Support" },
    { id: "cctv", num: "04", name: "CCTV & Surveillance" },
    { id: "hardware", num: "05", name: "Hardware Maintenance" },
  ],

  /* page-5 projects (16).
     PHOTOS: images = [{ src, width, height, type, alt, caption }]
       - type: "photo" | "before" | "after". A before + after pair shows as a draggable comparison.
       - The card shows the "after" photo when there is a pair, otherwise the first photo.
       - Every .jpg has a .webp next to it (same name); the site serves the .webp when supported.
       - alt + caption describe only what is visible in the photo.
       - All photos are Nabil's own work (originals: _source/photos-original/).
     images: [] keeps the designed icon placeholder and the card is not clickable. */
  projects: [
    // 01 — Network Infrastructure
    {
      id: "cisco-switch-configuration",
      category: "network",
      title: "Cisco Switch Configuration",
      description: "Configuring Cisco switches to support reliable network connectivity and infrastructure management.",
      tags: ["Cisco IOS", "Switching", "CLI"],
      icon: "network",
      images: [
        { src: "assets/images/projects/cisco-switch-configuration-1-1200.jpg", width: 1200, height: 634, type: "photo",
          alt: "Cisco C3850 switch CLI showing the output of the show vlan command",
          caption: "show vlan output on a Cisco C3850 switch" },
        { src: "assets/images/projects/cisco-switch-configuration-2-1200.jpg", width: 1200, height: 626, type: "photo",
          alt: "Cisco switch CLI configuring speed and duplex on interface GigabitEthernet3/0/2",
          caption: "Setting speed and duplex on interface Gi3/0/2" },
      ],
    },
    {
      id: "ethernet-cable-termination",
      category: "network",
      title: "Ethernet Cable Termination",
      description: "Crimping and terminating RJ45 Ethernet cables to establish reliable network connections.",
      tags: ["RJ45", "Ethernet", "Cabling"],
      icon: "cable",
      images: [
        { src: "assets/images/projects/ethernet-cable-termination-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "Orange Ethernet cable with a crimped RJ45 connector, crimping tool on the desk behind it",
          caption: "RJ45 connector crimped onto an Ethernet cable" },
      ],
    },
    {
      id: "network-rack-organization",
      category: "network",
      title: "Network Rack Organization",
      description: "Organizing network equipment and distributing connections across the infrastructure rack.",
      tags: ["Network Rack", "Infrastructure", "Cabling"],
      icon: "server",
      images: [
        { src: "assets/images/projects/network-rack-organization-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "Network rack door with a printed patch panel port map for Rack Floor 2",
          caption: "Printed patch panel map on the rack door" },
      ],
    },
    {
      id: "network-cable-management",
      category: "network",
      title: "Network Cable Management",
      description: "Restructuring and reconnecting rack cabling to improve accessibility and simplify future maintenance.",
      tags: ["Patch Panel", "Cable Management"],
      icon: "plug",
      images: [
        { src: "assets/images/projects/network-cable-management-before-906.jpg", width: 906, height: 790, type: "before",
          alt: "Wall-mounted network rack with tangled orange Ethernet cables",
          caption: "Rack cabling before reorganizing" },
        { src: "assets/images/projects/network-cable-management-after-906.jpg", width: 906, height: 790, type: "after",
          alt: "The same network rack with Ethernet cables bundled along the shelf and two routers placed below",
          caption: "Rack cabling after reorganizing" },
      ],
    },

    // 02 — System Administration
    {
      id: "windows-server-backup",
      category: "sysadmin",
      title: "Windows Server Backup",
      description: "Performing Windows Server backups to protect business data and support disaster recovery.",
      tags: ["Windows Server", "Backup", "Data Protection"],
      icon: "database-backup",
      images: [
        { src: "assets/images/projects/windows-server-backup-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "Windows Server Backup wizard on a laptop screen with a backup in progress",
          caption: "Backup Once wizard in Windows Server Backup" },
      ],
    },
    {
      id: "windows-office-licensing",
      category: "sysadmin",
      title: "Windows & Office Licensing",
      description: "Managing Windows and Microsoft Office activation to maintain operational software environments.",
      tags: ["Windows", "Microsoft Office", "Licensing"],
      icon: "key-round",
      images: [], // TODO: photo pending from owner
    },
    {
      id: "operating-system-deployment",
      category: "sysadmin",
      title: "Operating System Deployment",
      description: "Installing Windows operating systems and preparing workstations for end-user operations.",
      tags: ["Windows", "OS Deployment", "Workstations"],
      icon: "monitor-down",
      images: [
        { src: "assets/images/projects/operating-system-deployment-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "Windows Setup language selection screen on a desktop monitor",
          caption: "Windows Setup on a workstation" },
      ],
    },
    {
      id: "bios-boot-configuration",
      category: "sysadmin",
      title: "BIOS & Boot Configuration",
      description: "Configuring BIOS and boot settings to prepare devices for operating system installation.",
      tags: ["BIOS", "UEFI", "Bootable USB"],
      icon: "cpu",
      images: [
        { src: "assets/images/projects/bios-boot-configuration-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "Boot device selection menu listing UEFI and legacy boot sources",
          caption: "Boot device selection menu" },
      ],
    },

    // 03 — IT & Technical Support
    {
      id: "remote-technical-support",
      category: "support",
      title: "Remote Technical Support",
      description: "Providing remote assistance through TeamViewer to diagnose and resolve end-user technical issues.",
      tags: ["TeamViewer", "Remote Support", "Troubleshooting"],
      icon: "screen-share",
      images: [
        { src: "assets/images/projects/remote-technical-support-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "TeamViewer Remote Control window on a laptop, with the ID and password blurred",
          caption: "TeamViewer Remote Control screen (ID and password blurred)" },
      ],
    },
    {
      id: "macos-wireless-device-support",
      category: "support",
      title: "macOS & Wireless Device Support",
      description: "Configuring Bluetooth connectivity and pairing wireless peripherals on macOS devices.",
      tags: ["macOS", "Bluetooth", "Peripherals"],
      icon: "bluetooth",
      images: [
        { src: "assets/images/projects/macos-wireless-device-support-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "macOS Bluetooth settings showing a Bluetooth mouse and a Surface keyboard connected",
          caption: "Bluetooth mouse and keyboard connected in macOS settings" },
      ],
    },
    {
      id: "data-recovery-system-rescue",
      category: "support",
      title: "Data Recovery & System Rescue",
      description: "Recovering important files from an unbootable Windows system using Hiren’s BootCD.",
      tags: ["Data Recovery", "Hiren’s BootCD", "Troubleshooting"],
      icon: "life-buoy",
      images: [
        { src: "assets/images/projects/data-recovery-system-rescue-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "Hiren's BootCD PE desktop with File Explorer copying files from drive C",
          caption: "Copying files from drive C in Hiren's BootCD PE" },
      ],
    },

    // 04 — CCTV & Surveillance
    {
      id: "cctv-system-installation",
      category: "cctv",
      title: "CCTV System Installation",
      description: "Connecting and setting up surveillance cameras to establish a functional monitoring system.",
      tags: ["CCTV", "NVR", "Installation"],
      icon: "cctv",
      images: [], // no matching photo yet: card keeps the icon placeholder
    },
    {
      id: "cctv-system-troubleshooting",
      category: "cctv",
      title: "CCTV System Troubleshooting",
      description: "Diagnosing surveillance system faults and resolving camera connectivity and operational issues.",
      tags: ["CCTV", "Diagnostics", "Troubleshooting"],
      icon: "wrench",
      images: [
        { src: "assets/images/projects/cctv-system-troubleshooting-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "Three NVR monitors showing camera grids, several channels reading No Signal; camera feeds blurred",
          caption: "NVR camera grid with No Signal channels (feeds blurred)" },
      ],
    },
    {
      id: "ip-camera-network-configuration",
      category: "cctv",
      title: "IP Camera Network Configuration",
      description: "Configuring IP addresses and network connectivity for surveillance cameras.",
      tags: ["IP Cameras", "TCP/IP", "Network Configuration"],
      icon: "camera",
      images: [
        { src: "assets/images/projects/ip-camera-network-configuration-1-1200.jpg", width: 1200, height: 1600, type: "photo",
          alt: "NVR network settings screen with IPv4 address, subnet mask, gateway and DNS fields, network rack above",
          caption: "NVR network settings: IPv4 address, gateway and DNS" },
      ],
    },

    // 05 — Hardware Maintenance
    {
      id: "preventive-hardware-maintenance",
      category: "hardware",
      title: "Preventive Hardware Maintenance",
      description: "Removing accumulated dust from internal computer components to improve airflow and hardware reliability.",
      tags: ["Hardware", "PC Maintenance", "Preventive Maintenance"],
      icon: "fan",
      images: [
        { src: "assets/images/projects/preventive-hardware-maintenance-before-900.jpg", width: 900, height: 685, type: "before",
          alt: "Dust-covered hard drive being removed from a workstation",
          caption: "Hard drive and case interior before cleaning" },
        { src: "assets/images/projects/preventive-hardware-maintenance-after-900.jpg", width: 900, height: 685, type: "after",
          alt: "Clean hard drive being placed back into the workstation",
          caption: "Hard drive and case interior after cleaning" },
      ],
    },
    {
      id: "cpu-cooling-thermal-maintenance",
      category: "hardware",
      title: "CPU Cooling & Thermal Maintenance",
      description: "Cleaning the processor and replacing thermal paste to improve heat dissipation and system stability.",
      tags: ["CPU", "Thermal Paste", "Cooling"],
      icon: "thermometer",
      images: [
        { src: "assets/images/projects/cpu-cooling-thermal-maintenance-before-900.jpg", width: 900, height: 740, type: "before",
          alt: "CPU heatsink fins and fan covered in dust",
          caption: "Heatsink and fan before cleaning" },
        { src: "assets/images/projects/cpu-cooling-thermal-maintenance-after-900.jpg", width: 900, height: 740, type: "after",
          alt: "The same CPU heatsink and fan after the dust was removed",
          caption: "Heatsink and fan after cleaning" },
      ],
    },
  ],
};
