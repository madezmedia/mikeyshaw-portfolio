export interface ProjectStatistic {
    label: string;
    value: string | number;
    icon: string;
    color: string;
}

export interface ProjectTechnology {
    name: string;
    icon: string;
}

export interface ProjectLink {
    type: 'github' | 'live' | 'demo';
    url: string;
}

export interface Project {
    id: string;
    name: string;
    shortDescription: string;
    fullDescription: string;
    category: string[];
    coverImage: string;
    technologies: ProjectTechnology[];
    statistics: ProjectStatistic[];
    links: ProjectLink[];
    featured?: boolean;
}

export const PROJECTS: Project[] = [
    {
        id: 'folanas-journal',
        name: 'Folana Lanez Journal',
        shortDescription: 'Cyber-Realistic Interactive Journal & Player Interface for Virtual Music Influencer',
        fullDescription: 'Production-ready cyber-realistic journal and showcase platform for virtual music influencer Folana Lanez. Built with Next.js 15, custom media player elements, neon branding guidelines, and automated scheduling via Postiz.',
        category: ['Web Design', 'Music AI', 'Cyber Branding'],
        coverImage: '/images/systems/folanas-journal.webp',
        technologies: [
            { name: 'Next.js', icon: '/icons/nextjs.svg' },
            { name: 'React', icon: '/icons/react.svg' },
            { name: 'Supabase', icon: '/icons/supabase.svg' },
            { name: 'Mux', icon: '/icons/mux.svg' },
            { name: 'ElevenLabs', icon: '/icons/elevenlabs.svg' }
        ],
        statistics: [
            { label: 'Commits', value: '4', icon: '📝', color: 'var(--ms-accent-text)' },          // Cyan
            { label: 'Assets', value: 'Postiz', icon: '🔄', color: 'var(--ms-accent-text)' },       // Yellow
            { label: 'Status', value: 'Active', icon: '🚀', color: 'var(--ms-accent-text)' }        // Pink
        ],
        links: [
            { type: 'github', url: 'https://github.com/madezmedia/folanas-journal' }
        ],
        featured: true
    },
    {
        id: 'acmi-memory-interface',
        name: 'LogMem',
        shortDescription: 'Open-Source Persistent Memory & State Protocol for Autonomous AI Agents',
        fullDescription: 'The open-source state protocol (MIT) giving AI agents persistent Who, Now, and Log memory slots. Features a TypeScript SDK, CLI commands, and a model context protocol (acmi-mcp) server for cross-agent coordination.',
        category: ['Protocol', 'AI Memory', 'TypeScript SDK'],
        coverImage: '/images/systems/logmem-protocol.webp',
        technologies: [
            { name: 'TypeScript', icon: '/icons/typescript.svg' },
            { name: 'Node.js', icon: '/icons/nodejs.svg' },
            { name: 'Redis', icon: '/icons/openclaw.svg' },
            { name: 'Vercel', icon: '/icons/vercel.svg' }
        ],
        statistics: [
            { label: 'Spec Version', value: 'v1.4.0', icon: '📄', color: 'var(--ms-accent-text)' }, // Yellow
            { label: 'SDK', value: 'TS/Node', icon: '📦', color: 'var(--ms-accent-text)' },        // Cyan
            { label: 'License', value: 'MIT', icon: '🔐', color: 'var(--ms-inverse-fg)' }         // White
        ],
        links: [
            { type: 'github', url: 'https://github.com/madezmedia/acmi' }
        ],
        featured: true
    },
    {
        id: 'ez-influencer-360',
        name: 'EZ Influencer 360',
        shortDescription: 'Autonomous AI Creator & Music Influencer Showcase Platform',
        fullDescription: 'Production creator platform hosting automated video generation pipelines, Fanvue subscription automation, content dispatchers, and multi-agent coordination hooks powered by LogMem shared memory.',
        category: ['SaaS', 'AI Video', 'Influencer Tech'],
        coverImage: '/images/systems/agent-fleet.webp',
        technologies: [
            { name: 'Next.js', icon: '/icons/nextjs.svg' },
            { name: 'React', icon: '/icons/react.svg' },
            { name: 'RunPod', icon: '/icons/runpod.svg' },
            { name: 'Mux', icon: '/icons/mux.svg' },
            { name: 'Supabase', icon: '/icons/supabase.svg' }
        ],
        statistics: [
            { label: 'Commits', value: '421', icon: '💻', color: 'var(--ms-accent-text)' },        // Pink
            { label: 'Integrations', value: 'Fanvue', icon: '🔌', color: 'var(--ms-accent-text)' }, // Cyan
            { label: 'Owner Agent', value: 'Claude', icon: '🤖', color: 'var(--ms-accent-text)' }  // Yellow
        ],
        links: [
            { type: 'github', url: 'https://github.com/madezmedia/ez-influencer-360' }
        ],
        featured: true
    },
    {
        id: 'mad-ez-media',
        name: 'Mad EZ Media Solutions',
        shortDescription: 'Enterprise Voice AI Answering Systems & Multi-Agent Restaurant Tech',
        fullDescription: 'Production deployments of conversational voice AI bots and autonomous multi-agent content generators for local businesses and restaurant networks. Features OpenClaw + VAPI integrations and custom Clerk authentication.',
        category: ['Voice AI', 'Business Tech', 'Agency Work'],
        coverImage: '/images/systems/mad-ez-voice-ai.webp',
        technologies: [
            { name: 'VAPI', icon: '/icons/vapi.svg' },
            { name: 'OpenClaw', icon: '/icons/openclaw.svg' },
            { name: 'Supabase', icon: '/icons/supabase.svg' },
            { name: 'Stripe', icon: '/icons/stripe.svg' },
            { name: 'Next.js', icon: '/icons/nextjs.svg' }
        ],
        statistics: [
            { label: 'Apps Live', value: '6', icon: '📱', color: 'var(--ms-accent-text)' },         // Yellow
            { label: 'Revenue/Client', value: '$497/mo', icon: '💰', color: 'var(--ms-accent-text)' },// Cyan
            { label: 'Cost Cut', value: '90%', icon: '📉', color: 'var(--ms-accent-text)' }         // Pink
        ],
        links: [
            { type: 'live', url: 'https://openclaw-restaurants-1dh0a6pgt-mad-ez-media.vercel.app' }
        ],
        featured: true
    }
];
